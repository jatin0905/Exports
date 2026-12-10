import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { Award, Calendar, CheckCircle2, MapPin, XCircle } from 'lucide-react';
import { COURSES, getCourseById, UK_CENTRES } from '../data/courses';
import { formatIsoDate, formatUkDate, PATTERNS } from '../lib/validation';
import {
  CourseBooking,
  CourseId,
  DeliveryFormat,
  UkCentre,
  UserProfile,
} from '../types/training';
import { CreateBookingInput, LogCertificateInput } from '../hooks/useTrainingStore';

interface BookingPortalProps {
  user: User | null;
  profile: UserProfile | null;
  initialCourseId: CourseId;
  bookings: CourseBooking[];
  loading: boolean;
  onSignIn: () => void;
  onCreateBooking: (input: CreateBookingInput) => Promise<CourseBooking>;
  onRescheduleBooking: (
    bookingId: string,
    updates: { sessionDate: string; ukCentre: UkCentre; deliveryFormat: DeliveryFormat },
  ) => Promise<void>;
  onUpdateBookingStatus: (
    bookingId: string,
    status: 'completed' | 'cancelled',
  ) => Promise<void>;
  onIssueCertificate: (input: LogCertificateInput) => Promise<unknown>;
  onOpenCertifications: () => void;
}

export function BookingPortal({
  user,
  profile,
  initialCourseId,
  bookings,
  loading,
  onSignIn,
  onCreateBooking,
  onRescheduleBooking,
  onUpdateBookingStatus,
  onIssueCertificate,
  onOpenCertifications,
}: BookingPortalProps) {
  const [courseId, setCourseId] = useState<CourseId>(initialCourseId);
  const selectedCourse = getCourseById(courseId);

  const [deliveryFormat, setDeliveryFormat] = useState<DeliveryFormat>('Practical Centre');
  const [ukCentre, setUkCentre] = useState<UkCentre>('London (Stratford)');
  const [sessionDate, setSessionDate] = useState(selectedCourse.upcomingDates[0]);
  const [delegateName, setDelegateName] = useState(
    profile?.fullName || user?.displayName || '',
  );
  const [delegateEmail, setDelegateEmail] = useState(user?.email || '');
  const [organisation, setOrganisation] = useState(profile?.organisation || '');
  const [delegateCount, setDelegateCount] = useState(1);
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [latestBooking, setLatestBooking] = useState<CourseBooking | null>(null);

  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleCentre, setRescheduleCentre] = useState<UkCentre>('London (Stratford)');
  const [busyBookingId, setBusyBookingId] = useState<string | null>(null);

  useEffect(() => {
    setCourseId(initialCourseId);
    const nextCourse = getCourseById(initialCourseId);
    setSessionDate(nextCourse.upcomingDates[0]);
  }, [initialCourseId]);

  useEffect(() => {
    if (profile?.fullName && !delegateName) setDelegateName(profile.fullName);
    if (user?.displayName && !delegateName) setDelegateName(user.displayName);
    if (user?.email && !delegateEmail) setDelegateEmail(user.email);
    if (profile?.organisation && !organisation) setOrganisation(profile.organisation);
  }, [profile, user, delegateName, delegateEmail, organisation]);

  const unitFee =
    deliveryFormat === 'Online Live' ? selectedCourse.onlineFeeGbp : selectedCourse.feeGbp;
  const rawTotal = unitFee * delegateCount;
  const hasGroupDiscount = delegateCount >= 5;
  const finalTotal = hasGroupDiscount ? Math.round(rawTotal * 0.9) : rawTotal;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!user) {
      onSignIn();
      return;
    }
    if (delegateName.trim().length < 2) {
      setFormError('Please enter the lead delegate’s full name.');
      return;
    }
    if (!PATTERNS.EMAIL.test(delegateEmail.trim())) {
      setFormError('Please enter a valid work email address.');
      return;
    }
    if (organisation.trim().length < 2) {
      setFormError('Please enter your UK care home, agency, or NHS Trust.');
      return;
    }
    if (!PATTERNS.ISO_DATE.test(sessionDate)) {
      setFormError('Please select a valid training date.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await onCreateBooking({
        courseId,
        deliveryFormat,
        ukCentre:
          deliveryFormat === 'Online Live' ? 'Online Virtual Classroom' : ukCentre,
        sessionDate,
        delegateName,
        delegateEmail,
        organisation,
        delegateCount,
        notes,
      });
      setLatestBooking(created);
      setNotes('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteAndCertify = async (booking: CourseBooking) => {
    setBusyBookingId(booking.id);
    try {
      await onUpdateBookingStatus(booking.id, 'completed');
      const deliveryMethod =
        booking.deliveryFormat === 'Online Live'
          ? 'Online Assessed'
          : booking.deliveryFormat === 'Blended'
            ? 'Practical & Online'
            : 'Practical Centre';
      await onIssueCertificate({
        courseId: booking.courseId,
        holderName: booking.delegateName,
        deliveryMethod,
        issuedDate: formatIsoDate(new Date()),
      });
    } finally {
      setBusyBookingId(null);
    }
  };

  const handleSaveReschedule = async (booking: CourseBooking) => {
    if (!PATTERNS.ISO_DATE.test(rescheduleDate)) return;
    setBusyBookingId(booking.id);
    try {
      await onRescheduleBooking(booking.id, {
        sessionDate: rescheduleDate,
        ukCentre: rescheduleCentre,
        deliveryFormat: booking.deliveryFormat,
      });
      setRescheduleId(null);
    } finally {
      setBusyBookingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="border-b border-[#e6e0d8] pb-6 mb-8">
        <p className="font-mono text-xs text-[#b84316]">
          Course Booking Portal · Instant Confirmation &amp; Group Savings
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#171514] tracking-tight mt-1.5">
          Book Practical, Blended, or Live Online Training
        </h1>
        <p className="text-sm text-[#55504b] mt-2 max-w-2xl">
          Schedule individual seats or team cohorts across all five mandatory UK care courses with
          automatic 10% group savings for 5 or more delegates.
        </p>
      </div>

      {latestBooking && (
        <div className="mb-8 p-5 bg-[#fdf4f0] border border-[#efc9b7] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#b84316] mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-[#171514]">
                Booking Confirmed · Ref{' '}
                <span className="font-mono">{latestBooking.bookingRef}</span>
              </p>
              <p className="text-xs text-[#55504b] mt-0.5">
                {latestBooking.courseTitle} ({latestBooking.deliveryFormat}) —{' '}
                {latestBooking.ukCentre} on {formatUkDate(latestBooking.sessionDate)} for{' '}
                {latestBooking.delegateCount} delegate
                {latestBooking.delegateCount > 1 ? 's' : ''} — £
                <span className="font-mono tabular-nums">{latestBooking.totalFeeGbp}</span>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLatestBooking(null)}
            className="text-xs font-medium text-[#b84316] hover:underline self-start sm:self-center whitespace-nowrap shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 border border-[#e6e0d8] rounded-2xl bg-white p-6 sm:p-8 space-y-6"
        >
          <div>
            <label className="block text-xs font-semibold text-[#171514] mb-2.5">
              1. Select Mandatory Course
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {COURSES.map((course) => {
                const selected = course.id === courseId;
                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => {
                      setCourseId(course.id);
                      setSessionDate(course.upcomingDates[0]);
                    }}
                    className={`p-3.5 text-left border rounded-xl transition-colors ${
                      selected
                        ? 'border-[#b84316] bg-[#fdf4f0]'
                        : 'border-[#e6e0d8] hover:border-[#c8bfb4] bg-white'
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#171514] leading-snug">
                      {course.title}
                    </p>
                    <p className="text-xs text-[#6b6661] mt-1 tabular-nums">
                      {course.cpdHours} CPD hrs · £{course.onlineFeeGbp} online / £{course.feeGbp}{' '}
                      practical
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#eee9e2]">
            <div>
              <label className="block text-xs font-semibold text-[#171514] mb-2">
                2. Delivery Mode
              </label>
              <div className="flex flex-col gap-2">
                {(['Practical Centre', 'Blended', 'Online Live'] as DeliveryFormat[]).map(
                  (fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => {
                        setDeliveryFormat(fmt);
                        if (fmt === 'Online Live') {
                          setUkCentre('Online Virtual Classroom');
                        } else if (ukCentre === 'Online Virtual Classroom') {
                          setUkCentre('London (Stratford)');
                        }
                      }}
                      className={`px-3.5 py-2.5 text-left text-xs font-medium border rounded-lg transition-colors flex items-center justify-between ${
                        deliveryFormat === fmt
                          ? 'border-[#b84316] bg-[#fdf4f0] text-[#7c290c]'
                          : 'border-[#e6e0d8] text-[#3f3b37] hover:bg-[#faf8f5]'
                      }`}
                    >
                      <span>{fmt === 'Practical Centre' ? 'Practical Workshop' : fmt}</span>
                      <span className="font-mono tabular-nums">
                        £{fmt === 'Online Live' ? selectedCourse.onlineFeeGbp : selectedCourse.feeGbp}
                      </span>
                    </button>
                  ),
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="bk-centre" className="block text-xs font-semibold text-[#171514] mb-2">
                  3. Preferred UK Region / Classroom
                </label>
                <select
                  id="bk-centre"
                  disabled={deliveryFormat === 'Online Live'}
                  value={
                    deliveryFormat === 'Online Live' ? 'Online Virtual Classroom' : ukCentre
                  }
                  onChange={(e) => setUkCentre(e.target.value as UkCentre)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#d8d1c8] rounded-lg bg-white disabled:bg-[#f4f1ec] disabled:text-[#6b6661] focus:outline-none focus:ring-2 focus:ring-[#b84316]"
                >
                  {UK_CENTRES.filter((c) =>
                    deliveryFormat === 'Online Live'
                      ? c === 'Online Virtual Classroom'
                      : c !== 'Online Virtual Classroom',
                  ).map((centre) => (
                    <option key={centre} value={centre}>
                      {centre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="bk-date" className="block text-xs font-semibold text-[#171514] mb-2">
                  4. Session Date
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {selectedCourse.upcomingDates.slice(0, 3).map((dt) => (
                    <button
                      key={dt}
                      type="button"
                      onClick={() => setSessionDate(dt)}
                      className={`px-2.5 py-1 text-xs font-mono tabular-nums rounded-md border transition-colors ${
                        sessionDate === dt
                          ? 'border-[#171514] bg-[#171514] text-white'
                          : 'border-[#e6e0d8] text-[#3f3b37] hover:bg-[#faf8f5]'
                      }`}
                    >
                      {formatUkDate(dt)}
                    </button>
                  ))}
                </div>
                <input
                  id="bk-date"
                  type="date"
                  required
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-[#d8d1c8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b84316]"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#eee9e2] space-y-4">
            <p className="text-xs font-semibold text-[#171514]">
              5. Delegate &amp; Organisation Details
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="bk-name" className="block text-xs font-medium text-[#3f3b37] mb-1.5">
                  Lead Delegate Name
                </label>
                <input
                  id="bk-name"
                  type="text"
                  required
                  maxLength={100}
                  value={delegateName}
                  onChange={(e) => setDelegateName(e.target.value)}
                  placeholder="e.g. Sarah Jenkins, RGN"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#d8d1c8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b84316]"
                />
              </div>
              <div>
                <label htmlFor="bk-email" className="block text-xs font-medium text-[#3f3b37] mb-1.5">
                  Confirmation Email
                </label>
                <input
                  id="bk-email"
                  type="email"
                  required
                  maxLength={120}
                  value={delegateEmail}
                  onChange={(e) => setDelegateEmail(e.target.value)}
                  placeholder="sarah.jenkins@nhs.net"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#d8d1c8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b84316]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="bk-org" className="block text-xs font-medium text-[#3f3b37] mb-1.5">
                  Care Home / Agency / NHS Trust
                </label>
                <input
                  id="bk-org"
                  type="text"
                  required
                  maxLength={120}
                  value={organisation}
                  onChange={(e) => setOrganisation(e.target.value)}
                  placeholder="e.g. St Mary’s Nursing Home, Coventry"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#d8d1c8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b84316]"
                />
              </div>
              <div>
                <label htmlFor="bk-count" className="block text-xs font-medium text-[#3f3b37] mb-1.5">
                  Delegates (1–25)
                </label>
                <input
                  id="bk-count"
                  type="number"
                  min={1}
                  max={25}
                  required
                  value={delegateCount}
                  onChange={(e) =>
                    setDelegateCount(Math.max(1, Math.min(25, Number(e.target.value) || 1)))
                  }
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#d8d1c8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b84316]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="bk-notes" className="block text-xs font-medium text-[#3f3b37] mb-1.5">
                Accessibility or Clinical Notes (Optional)
              </label>
              <input
                id="bk-notes"
                type="text"
                maxLength={400}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Specific hoist brand used at your facility or learning support"
                className="w-full px-3.5 py-2.5 text-sm border border-[#d8d1c8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b84316]"
              />
            </div>
          </div>

          <div className="pt-5 border-t border-[#e6e0d8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#6b6661]">
                Total Training Fee (VAT Exempt Accredited Care Training)
              </p>
              <div className="flex items-baseline gap-2.5 mt-0.5">
                <span className="font-mono text-2xl font-bold text-[#171514] tabular-nums">
                  £{finalTotal}
                </span>
                <span className="text-xs text-[#6b6661] tabular-nums">
                  ({delegateCount} × £{unitFee}
                  {hasGroupDiscount ? ' less 10% group discount' : ''})
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 bg-[#b84316] hover:bg-[#9a3510] disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {submitting
                ? 'Confirming...'
                : user
                  ? 'Confirm Course Booking'
                  : 'Sign In to Book'}
            </button>
          </div>

          {formError && (
            <p role="alert" className="text-xs font-medium text-red-700">
              {formError}
            </p>
          )}
        </form>

        <aside className="lg:col-span-5 border border-[#e6e0d8] rounded-2xl bg-[#faf8f5] p-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#e6e0d8]">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#171514]">
                Your Scheduled Sessions
              </h2>
              <p className="text-xs text-[#6b6661] mt-0.5">
                Manage dates, attendance, or instant certificate issuance.
              </p>
            </div>
            <span className="font-mono text-xs text-[#6b6661] tabular-nums">
              {bookings.length} total
            </span>
          </div>

          {!user ? (
            <div className="py-10 text-center">
              <Calendar className="w-8 h-8 text-[#a39d96] mx-auto mb-3" />
              <p className="text-sm font-medium text-[#171514]">
                Sign in to view and manage your bookings
              </p>
              <p className="text-xs text-[#6b6661] mt-1 max-w-xs mx-auto">
                Bookings sync automatically across devices and feed directly into your
                certification register upon completion.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="mt-4 px-4 py-2 bg-[#171514] text-white text-xs font-medium rounded-lg hover:bg-[#b84316] transition-colors"
              >
                Learner Sign In
              </button>
            </div>
          ) : loading ? (
            <div className="py-6 space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-24 bg-[#ece7df] rounded-lg animate-pulse" />
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-[#171514]">No sessions booked yet</p>
              <p className="text-xs text-[#6b6661] mt-1">
                Complete the form on the left to reserve your first practical or online session.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#e6e0d8]">
              {bookings.map((bk) => {
                const isConfirmed = bk.status === 'confirmed';
                const isCompleted = bk.status === 'completed';
                const isEditing = rescheduleId === bk.id;

                return (
                  <div key={bk.id} className="py-4 first:pt-1 last:pb-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs text-[#6b6661]">{bk.bookingRef}</p>
                        <h3 className="text-sm font-semibold text-[#171514] mt-0.5">
                          {bk.courseTitle}
                        </h3>
                      </div>
                      <span
                        className={`text-xs font-medium whitespace-nowrap ${
                          isCompleted
                            ? 'text-emerald-700'
                            : isConfirmed
                              ? 'text-[#b84316]'
                              : 'text-[#8c867f] line-through'
                        }`}
                      >
                        {isCompleted
                          ? 'Completed'
                          : isConfirmed
                            ? 'Confirmed'
                            : 'Cancelled'}
                      </span>
                    </div>

                    <div className="mt-2 space-y-1 text-xs text-[#55504b]">
                      <p className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#8c867f] shrink-0" />
                        <span className="font-mono tabular-nums">
                          {formatUkDate(bk.sessionDate)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{bk.deliveryFormat}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#8c867f] shrink-0" />
                        <span>{bk.ukCentre}</span>
                      </p>
                      <p className="text-[#6b6661] tabular-nums">
                        {bk.delegateName} ({bk.delegateCount} delegate
                        {bk.delegateCount > 1 ? 's' : ''}) · £{bk.totalFeeGbp}
                      </p>
                    </div>

                    {isEditing && isConfirmed && (
                      <div className="mt-3 p-3 bg-white border border-[#e6e0d8] rounded-lg space-y-2.5">
                        <input
                          type="date"
                          value={rescheduleDate}
                          onChange={(e) => setRescheduleDate(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs font-mono border border-[#d8d1c8] rounded"
                        />
                        {bk.deliveryFormat !== 'Online Live' && (
                          <select
                            value={rescheduleCentre}
                            onChange={(e) => setRescheduleCentre(e.target.value as UkCentre)}
                            className="w-full px-2.5 py-1.5 text-xs border border-[#d8d1c8] rounded bg-white"
                          >
                            {UK_CENTRES.filter((c) => c !== 'Online Virtual Classroom').map(
                              (c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ),
                            )}
                          </select>
                        )}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busyBookingId === bk.id}
                            onClick={() => handleSaveReschedule(bk)}
                            className="px-3 py-1.5 bg-[#b84316] text-white text-xs font-medium rounded hover:bg-[#9a3510]"
                          >
                            Save Date
                          </button>
                          <button
                            type="button"
                            onClick={() => setRescheduleId(null)}
                            className="px-3 py-1.5 text-xs text-[#6b6661] hover:text-[#171514]"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    {isConfirmed && !isEditing && (
                      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                        <button
                          type="button"
                          disabled={busyBookingId === bk.id}
                          onClick={() => handleCompleteAndCertify(bk)}
                          className="inline-flex items-center gap-1 font-medium text-[#b84316] hover:text-[#8f320d]"
                        >
                          <Award className="w-3.5 h-3.5" />
                          Mark Attended &amp; Issue Cert
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRescheduleId(bk.id);
                            setRescheduleDate(bk.sessionDate);
                            setRescheduleCentre(bk.ukCentre);
                          }}
                          className="text-[#55504b] hover:text-[#171514]"
                        >
                          Reschedule
                        </button>
                        <button
                          type="button"
                          disabled={busyBookingId === bk.id}
                          onClick={() => onUpdateBookingStatus(bk.id, 'cancelled')}
                          className="inline-flex items-center gap-1 text-red-700 hover:text-red-900"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Cancel
                        </button>
                      </div>
                    )}

                    {isCompleted && (
                      <div className="mt-2.5">
                        <button
                          type="button"
                          onClick={onOpenCertifications}
                          className="text-xs font-medium text-[#b84316] hover:underline"
                        >
                          View Issued Certificate →
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
