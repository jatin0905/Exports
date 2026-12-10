import React, { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  FileText,
  Plus,
  Printer,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { COURSES, getCourseById } from '../data/courses';
import {
  addMonthsToIsoDate,
  formatIsoDate,
  formatUkDate,
  getComplianceHealth,
} from '../lib/validation';
import {
  CertDeliveryMethod,
  CertificationRecord,
  CourseId,
  UserProfile,
} from '../types/training';
import { LogCertificateInput } from '../hooks/useTrainingStore';

interface CertificationTrackerProps {
  user: User | null;
  profile: UserProfile | null;
  certifications: CertificationRecord[];
  loading: boolean;
  onSignIn: () => void;
  onIssueCertificate: (input: LogCertificateInput) => Promise<CertificationRecord>;
  onRenewCertificate: (cert: CertificationRecord) => Promise<void>;
  onArchiveCertificate: (certId: string) => Promise<void>;
  onSeedSamplePortfolio: () => Promise<void>;
  onBookCourse: (courseId: CourseId) => void;
  onOpenModules: (courseId: CourseId) => void;
  onOpenProfile: () => void;
}

type StatusFilter = 'all' | 'Valid' | 'Expiring Soon' | 'Expired';

export function CertificationTracker({
  user,
  profile,
  certifications,
  loading,
  onSignIn,
  onIssueCertificate,
  onRenewCertificate,
  onArchiveCertificate,
  onSeedSamplePortfolio,
  onBookCourse,
  onOpenModules,
  onOpenProfile,
}: CertificationTrackerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [previewCert, setPreviewCert] = useState<CertificationRecord | null>(null);
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [busyCertId, setBusyCertId] = useState<string | null>(null);

  const [logCourseId, setLogCourseId] = useState<CourseId>('manual-handling');
  const [logHolderName, setLogHolderName] = useState(
    profile?.fullName || user?.displayName || '',
  );
  const [logDelivery, setLogDelivery] = useState<CertDeliveryMethod>('Practical Centre');
  const [logIssuedDate, setLogIssuedDate] = useState(formatIsoDate(new Date()));
  const [logSubmitting, setLogSubmitting] = useState(false);

  const activeCerts = useMemo(
    () => certifications.filter((c) => c.status !== 'revoked'),
    [certifications],
  );

  const statutoryMatrix = useMemo(() => {
    return COURSES.map((course) => {
      const matches = activeCerts
        .filter((c) => c.courseId === course.id)
        .sort((a, b) => b.expiryDate.localeCompare(a.expiryDate));
      const latest = matches[0] || null;
      const health = latest
        ? getComplianceHealth(latest.expiryDate, latest.status)
        : null;
      return { course, latest, health };
    });
  }, [activeCerts]);

  const metrics = useMemo(() => {
    let validCount = 0;
    let expiringCount = 0;
    let expiredOrMissing = 0;

    statutoryMatrix.forEach(({ health }) => {
      if (!health || health.label === 'Expired') {
        expiredOrMissing += 1;
      } else if (health.label === 'Expiring Soon') {
        expiringCount += 1;
      } else {
        validCount += 1;
      }
    });

    const compliantTotal = validCount + expiringCount;
    const compliancePct = Math.round((compliantTotal / COURSES.length) * 100);
    return { validCount, expiringCount, expiredOrMissing, compliancePct };
  }, [statutoryMatrix]);

  const filteredCerts = useMemo(() => {
    return activeCerts.filter((cert) => {
      const health = getComplianceHealth(cert.expiryDate, cert.status);
      if (statusFilter !== 'all' && health.label !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          cert.courseTitle.toLowerCase().includes(q) ||
          cert.certificateNumber.toLowerCase().includes(q) ||
          cert.holderName.toLowerCase().includes(q) ||
          cert.accreditationBody.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activeCerts, statusFilter, searchQuery]);

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onSignIn();
      return;
    }
    setLogSubmitting(true);
    try {
      const course = getCourseById(logCourseId);
      const expiryDate = addMonthsToIsoDate(logIssuedDate, course.validityMonths);
      await onIssueCertificate({
        courseId: logCourseId,
        holderName:
          logHolderName || profile?.fullName || user.displayName || 'Healthcare Professional',
        deliveryMethod: logDelivery,
        issuedDate: logIssuedDate,
        expiryDate,
      });
      setLogModalOpen(false);
    } finally {
      setLogSubmitting(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await onSeedSamplePortfolio();
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#e6e0d8] pb-6 mb-8">
        <div>
          <p className="font-mono text-xs text-[#b84316]">
            Peak Learning Hub Register · Live Expiry Monitoring
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#171514] tracking-tight mt-1.5">
            Certification &amp; Renewal Tracker
          </h1>
          <p className="text-sm text-[#55504b] mt-1.5">
            {profile
              ? `${profile.fullName} · ${profile.roleTitle}${profile.nmcPinOrStaffId ? ` · ID ${profile.nmcPinOrStaffId}` : ''}${profile.organisation ? ` · ${profile.organisation}` : ''}`
              : 'Monitor mandatory UK care qualifications, print verified certificates, and renew before expiry.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {user && (
            <button
              type="button"
              onClick={onOpenProfile}
              className="px-3.5 py-2 text-xs font-medium text-[#3f3b37] border border-[#d8d1c8] rounded-lg hover:bg-[#faf8f5] transition-colors whitespace-nowrap shrink-0"
            >
              Edit Profile
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (!user) {
                onSignIn();
                return;
              }
              setLogHolderName(profile?.fullName || user.displayName || '');
              setLogModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#b84316] hover:bg-[#9a3510] text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Log Certificate
          </button>
        </div>
      </div>

      {!user ? (
        <div className="border border-[#e6e0d8] rounded-2xl p-10 text-center bg-[#faf8f5]">
          <Award className="w-10 h-10 text-[#b84316] mx-auto mb-3" />
          <h2 className="font-display text-2xl font-semibold text-[#171514]">
            Sign in to access your UK Certification Register
          </h2>
          <p className="text-sm text-[#55504b] mt-2 max-w-lg mx-auto">
            Track expiry windows across all five mandatory care courses, download official Peak
            Learning Hub certificates, and automatically log completions from bookings and video
            modules.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="mt-6 px-5 py-2.5 bg-[#b84316] hover:bg-[#9a3510] text-white text-sm font-medium rounded-lg transition-colors"
          >
            Sign In with Google
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {/* 4-Column Tabular Compliance Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#e6e0d8] rounded-2xl bg-white divide-y lg:divide-y-0 lg:divide-x divide-[#e6e0d8]">
            <div className="p-5">
              <p className="text-xs text-[#6b6661]">Mandatory Compliance</p>
              <p className="font-mono text-2xl font-bold text-[#171514] mt-1 tabular-nums">
                {metrics.compliancePct}%
              </p>
              <p className="text-xs text-[#6b6661] mt-1 tabular-nums">
                {metrics.validCount + metrics.expiringCount} of {COURSES.length} core courses active
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-[#6b6661]">Valid (&gt;60 Days)</p>
              <p className="font-mono text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
                {metrics.validCount}
              </p>
              <p className="text-xs text-emerald-700 mt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                In Date
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-[#6b6661]">Expiring Within 60 Days</p>
              <p className="font-mono text-2xl font-bold text-amber-600 mt-1 tabular-nums">
                {metrics.expiringCount}
              </p>
              <p className="text-xs text-amber-700 mt-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Renewal Recommended
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-[#6b6661]">Expired or Missing</p>
              <p className="font-mono text-2xl font-bold text-red-600 mt-1 tabular-nums">
                {metrics.expiredOrMissing}
              </p>
              <p className="text-xs text-red-700 mt-1 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                Action Required
              </p>
            </div>
          </div>

          {/* 5 Mandatory Statutory Courses Matrix */}
          <section>
            <div className="flex items-center justify-between gap-4 mb-3">
              <h2 className="font-display text-lg font-semibold text-[#171514]">
                Mandatory UK Care Compliance Matrix
              </h2>
              <span className="text-xs text-[#6b6661]">CSTF Annual Renewal Standard</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-5 border border-[#e6e0d8] rounded-2xl bg-white divide-y md:divide-y-0 md:divide-x divide-[#e6e0d8]">
              {statutoryMatrix.map(({ course, latest, health }) => {
                const statusLabel = health ? health.label : 'Missing';
                const statusClass =
                  health?.tone === 'emerald'
                    ? 'text-emerald-700'
                    : health?.tone === 'amber'
                      ? 'text-amber-700'
                      : 'text-red-700';

                return (
                  <div key={course.id} className="p-4 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#171514] leading-snug">
                        {course.shortTitle}
                      </p>
                      <p
                        className={`text-xs font-medium mt-1.5 flex items-center gap-1 ${statusClass}`}
                      >
                        {health?.tone === 'emerald' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        ) : health?.tone === 'amber' ? (
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{statusLabel}</span>
                      </p>
                      <p className="text-[11px] font-mono text-[#6b6661] mt-1 tabular-nums">
                        {latest
                          ? `Exp: ${formatUkDate(latest.expiryDate)}`
                          : 'No certificate on file'}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 pt-2 border-t border-[#eee9e2] text-xs">
                      {latest ? (
                        <button
                          type="button"
                          onClick={() => setPreviewCert(latest)}
                          className="font-medium text-[#b84316] hover:underline"
                        >
                          View Cert
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onOpenModules(course.id)}
                          className="font-medium text-[#b84316] hover:underline"
                        >
                          Take Online
                        </button>
                      )}
                      {(!health || health.tone !== 'emerald') && (
                        <button
                          type="button"
                          onClick={() => onBookCourse(course.id)}
                          className="text-[#55504b] hover:text-[#171514]"
                        >
                          Book
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Certificate Register Table */}
          <section className="border border-[#e6e0d8] rounded-2xl bg-white overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[#e6e0d8] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#8c867f] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search certificate number, course, or holder..."
                  className="w-full pl-9 pr-3.5 py-2 text-sm border border-[#d8d1c8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b84316]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div
                  role="tablist"
                  aria-label="Filter certificates by compliance status"
                  className="inline-flex items-center gap-1 p-1 bg-[#f4f1ec] rounded-lg"
                >
                  {(['all', 'Valid', 'Expiring Soon', 'Expired'] as StatusFilter[]).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        role="tab"
                        aria-selected={statusFilter === st}
                        onClick={() => setStatusFilter(st)}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                          statusFilter === st
                            ? 'bg-white text-[#171514] shadow-xs'
                            : 'text-[#6b6661] hover:text-[#171514]'
                        }`}
                      >
                        {st === 'all' ? 'All' : st}
                      </button>
                    ),
                  )}
                </div>

                {activeCerts.length === 0 && (
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={handleSeed}
                    className="px-3.5 py-1.5 text-xs font-medium text-[#b84316] border border-[#b84316] rounded-lg hover:bg-[#fdf4f0] transition-colors whitespace-nowrap shrink-0"
                  >
                    {seeding ? 'Loading Samples...' : 'Load Sample Portfolio'}
                  </button>
                )}
              </div>
            </div>

            {loading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-11 bg-[#f4f1ec] rounded animate-pulse" />
                ))}
              </div>
            ) : filteredCerts.length === 0 ? (
              <div className="p-12 text-center">
                <FileText className="w-8 h-8 text-[#c8bfb4] mx-auto mb-3" />
                <p className="text-sm font-medium text-[#171514]">
                  {activeCerts.length === 0
                    ? 'No training certificates recorded yet'
                    : 'No certificates match your current filter'}
                </p>
                <p className="text-xs text-[#6b6661] mt-1 max-w-md mx-auto">
                  {activeCerts.length === 0
                    ? 'Complete a Video Module assessment, attend a booked course, log an existing UK certificate, or load a sample portfolio to test expiry alerts.'
                    : 'Clear your search or switch the status tab to view all certificates.'}
                </p>
                {activeCerts.length === 0 && (
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={handleSeed}
                      className="px-4 py-2 bg-[#b84316] text-white text-xs font-medium rounded-lg hover:bg-[#9a3510]"
                    >
                      {seeding ? 'Loading...' : 'Load Sample UK Portfolio'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogModalOpen(true)}
                      className="px-4 py-2 border border-[#d8d1c8] text-[#3f3b37] text-xs font-medium rounded-lg hover:bg-[#faf8f5]"
                    >
                      Log Existing Certificate
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#e6e0d8] bg-[#faf8f5] text-xs font-medium text-[#6b6661]">
                      <th className="py-3 px-4">Certificate No.</th>
                      <th className="py-3 px-4">Course Title</th>
                      <th className="py-3 px-4">Delivery</th>
                      <th className="py-3 px-4 text-right">CPD</th>
                      <th className="py-3 px-4">Issued</th>
                      <th className="py-3 px-4">Expiry</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eee9e2] text-sm">
                    {filteredCerts.map((cert) => {
                      const health = getComplianceHealth(cert.expiryDate, cert.status);
                      const statusStyle =
                        health.tone === 'emerald'
                          ? 'text-emerald-700'
                          : health.tone === 'amber'
                            ? 'text-amber-700'
                            : 'text-red-700';

                      return (
                        <tr
                          key={cert.id}
                          className="hover:bg-[#faf8f5]/80 transition-colors"
                        >
                          <td className="py-3 px-4 font-mono text-xs text-[#3f3b37] whitespace-nowrap">
                            {cert.certificateNumber}
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-medium text-[#171514]">{cert.courseTitle}</p>
                            <p className="text-xs text-[#6b6661]">{cert.holderName}</p>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#55504b] whitespace-nowrap">
                            {cert.deliveryMethod}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs text-[#3f3b37] tabular-nums whitespace-nowrap">
                            {cert.cpdHours} hrs
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-[#55504b] tabular-nums whitespace-nowrap">
                            {formatUkDate(cert.issuedDate)}
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-[#171514] tabular-nums whitespace-nowrap">
                            {formatUkDate(cert.expiryDate)}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs font-medium ${statusStyle}`}
                            >
                              {health.tone === 'emerald' ? (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              ) : health.tone === 'amber' ? (
                                <Clock className="w-3.5 h-3.5" />
                              ) : (
                                <AlertTriangle className="w-3.5 h-3.5" />
                              )}
                              {health.label}
                              {health.tone === 'amber' && (
                                <span className="font-mono tabular-nums">
                                  ({health.daysRemaining}d)
                                </span>
                              )}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-3 text-xs">
                              <button
                                type="button"
                                onClick={() => setPreviewCert(cert)}
                                className="font-medium text-[#b84316] hover:underline"
                              >
                                View
                              </button>
                              <button
                                type="button"
                                disabled={busyCertId === cert.id}
                                onClick={async () => {
                                  setBusyCertId(cert.id);
                                  try {
                                    await onRenewCertificate(cert);
                                  } finally {
                                    setBusyCertId(null);
                                  }
                                }}
                                className="inline-flex items-center gap-1 text-[#3f3b37] hover:text-[#171514]"
                              >
                                <RefreshCw className="w-3 h-3" />
                                Renew
                              </button>
                              <button
                                type="button"
                                disabled={busyCertId === cert.id}
                                onClick={async () => {
                                  setBusyCertId(cert.id);
                                  try {
                                    await onArchiveCertificate(cert.id);
                                  } finally {
                                    setBusyCertId(null);
                                  }
                                }}
                                className="text-[#8c867f] hover:text-red-700"
                              >
                                Archive
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* OFFICIAL PRINTABLE PEAK LEARNING HUB CERTIFICATE MODAL */}
      {previewCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Official Training Certificate"
          className="fixed inset-0 z-50 bg-[#171514]/70 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#e6e0d8]">
              <span className="font-mono text-xs text-[#6b6661]">
                {previewCert.certificateNumber}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#b84316] text-white text-xs font-medium rounded-lg hover:bg-[#9a3510]"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  aria-label="Close certificate preview"
                  onClick={() => setPreviewCert(null)}
                  className="p-1 text-[#6b6661] hover:text-[#171514]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div id="printable-certificate" className="p-8 sm:p-10 bg-white">
              <div className="border-2 border-[#171514] p-8 sm:p-10 relative">
                <div className="flex items-center justify-between gap-4 pb-6 border-b border-[#e6e0d8]">
                  <img
                    src="/assets/aistudio/image_3ac74c9c.png"
                    alt="Peak Learning Hub"
                    className="h-16 w-auto object-contain mix-blend-multiply"
                  />
                  <Award className="w-9 h-9 text-[#b84316] shrink-0" />
                </div>

                <div className="py-8">
                  <p className="text-xs font-medium text-[#b84316] tracking-wide">
                    Certificate of Accredited UK Care Training
                  </p>
                  <p className="text-xs text-[#6b6661] mt-4">This is to certify that</p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171514] mt-1">
                    {previewCert.holderName}
                  </h2>
                  {profile?.nmcPinOrStaffId && (
                    <p className="font-mono text-xs text-[#55504b] mt-1">
                      Registration / Staff ID: {profile.nmcPinOrStaffId}
                    </p>
                  )}

                  <p className="text-xs text-[#6b6661] mt-6">
                    has successfully completed the UK accredited training course in
                  </p>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#b84316] mt-1">
                    {previewCert.courseTitle}
                  </h3>
                  <p className="text-xs text-[#55504b] mt-2">
                    {previewCert.accreditationBody} · {previewCert.deliveryMethod} ·{' '}
                    <span className="font-mono tabular-nums">{previewCert.cpdHours} CPD Hours</span>
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#e6e0d8] text-xs">
                  <div>
                    <p className="text-[#6b6661]">Certificate No.</p>
                    <p className="font-mono font-semibold text-[#171514] mt-0.5">
                      {previewCert.certificateNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#6b6661]">Date of Issue</p>
                    <p className="font-mono font-semibold text-[#171514] mt-0.5 tabular-nums">
                      {formatUkDate(previewCert.issuedDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#6b6661]">Valid Until</p>
                    <p className="font-mono font-semibold text-[#171514] mt-0.5 tabular-nums">
                      {formatUkDate(previewCert.expiryDate)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LOG EXTERNAL CERTIFICATE MODAL */}
      {logModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Log External Certificate"
          className="fixed inset-0 z-50 bg-[#171514]/70 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#e6e0d8]">
              <h2 className="font-display text-xl font-semibold text-[#171514]">
                Log Care Training Certificate
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setLogModalOpen(false)}
                className="p-1 text-[#6b6661] hover:text-[#171514]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLogSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="log-course" className="block text-xs font-medium text-[#3f3b37] mb-1.5">
                  Mandatory Course
                </label>
                <select
                  id="log-course"
                  value={logCourseId}
                  onChange={(e) => setLogCourseId(e.target.value as CourseId)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#d8d1c8] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#b84316]"
                >
                  {COURSES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="log-holder" className="block text-xs font-medium text-[#3f3b37] mb-1.5">
                  Certificate Holder Name
                </label>
                <input
                  id="log-holder"
                  type="text"
                  required
                  maxLength={100}
                  value={logHolderName}
                  onChange={(e) => setLogHolderName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#d8d1c8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b84316]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="log-delivery" className="block text-xs font-medium text-[#3f3b37] mb-1.5">
                    Delivery Method
                  </label>
                  <select
                    id="log-delivery"
                    value={logDelivery}
                    onChange={(e) => setLogDelivery(e.target.value as CertDeliveryMethod)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#d8d1c8] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#b84316]"
                  >
                    <option value="Practical Centre">Practical Workshop</option>
                    <option value="Practical & Online">Practical &amp; Online</option>
                    <option value="Online Assessed">Online Assessed</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="log-issued" className="block text-xs font-medium text-[#3f3b37] mb-1.5">
                    Issue Date
                  </label>
                  <input
                    id="log-issued"
                    type="date"
                    required
                    value={logIssuedDate}
                    onChange={(e) => setLogIssuedDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-[#d8d1c8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b84316]"
                  />
                </div>
              </div>

              <p className="text-xs text-[#6b6661]">
                Expiry date is calculated automatically at 12 months per UK CSTF renewal rules.
              </p>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#eee9e2]">
                <button
                  type="button"
                  onClick={() => setLogModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-[#6b6661] hover:text-[#171514]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={logSubmitting}
                  className="px-4 py-2 bg-[#b84316] hover:bg-[#9a3510] disabled:opacity-60 text-white text-xs font-medium rounded-lg transition-colors"
                >
                  {logSubmitting ? 'Saving...' : 'Save Certificate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
