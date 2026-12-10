import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Laptop,
  MonitorPlay,
  Play,
  RefreshCw,
  Stethoscope,
  UserCheck,
  Users,
} from 'lucide-react';
import { COURSES, HERO_IMAGE } from '../data/courses';
import { PATTERNS } from '../lib/validation';
import { CourseId, StaffCountBand } from '../types/training';
import { CreateEnquiryInput } from '../hooks/useTrainingStore';
import { ResilientImage } from './ResilientImage';

interface OverviewSectionProps {
  user: User | null;
  onSignIn: () => void;
  onBookCourse: (courseId: CourseId) => void;
  onOpenModules: (courseId: CourseId) => void;
  onOpenCertifications: () => void;
  onSubmitEnquiry: (input: CreateEnquiryInput) => Promise<string>;
}

interface CareSectorProfile {
  id: string;
  index: string;
  label: string;
  shortLabel: string;
  headline: string;
  roles: string;
  summary: string;
  practicalFocus: string;
  recommendedCourseIds: CourseId[];
  typicalCadence: string;
  icon: React.ComponentType<{ className?: string }>;
}

const CARE_SECTORS: CareSectorProfile[] = [
  {
    id: 'care-homes',
    index: '01',
    label: 'Residential & Nursing Homes',
    shortLabel: 'Care Homes',
    headline: 'Confident clinical teams for 24-hour residential & nursing settings',
    roles: 'Care Assistants · Senior Carers · RGNs · RMNs · Night Shift Leads',
    summary:
      'Support residents with complex mobility, dementia, and clinical needs through hands-on hoist transfers, resuscitation drills, and zero-error MAR chart rounds.',
    practicalFocus:
      'Shift-friendly cohorts delivered on-site or blended so day and night rotas stay safely staffed.',
    recommendedCourseIds: [
      'manual-handling',
      'first-aid-bls',
      'medication-administration',
      'safeguarding',
      'infection-control',
    ],
    typicalCadence: 'Annual refresher cycle across all 5 core courses',
    icon: Building2,
  },
  {
    id: 'managers',
    index: '02',
    label: 'Care Managers & Team Leads',
    shortLabel: 'Care Managers',
    headline: 'Clinical governance & oversight training for UK care leaders',
    roles: 'Registered Managers · Deputy Managers · Clinical Leads · Training Coordinators',
    summary:
      'Equip care managers and senior leads to audit MAR charts accurately, oversee safeguarding enquiries, manage safe moving and handling risk plans, and keep entire teams inspection-ready.',
    practicalFocus:
      'Centralised team booking with automatic 10% group savings (5+ delegates) and live renewal tracking.',
    recommendedCourseIds: [
      'safeguarding',
      'medication-administration',
      'manual-handling',
      'infection-control',
      'first-aid-bls',
    ],
    typicalCadence: 'Annual governance & statutory oversight cycle across all 5 courses',
    icon: Briefcase,
  },
  {
    id: 'nhs-clinics',
    index: '03',
    label: 'NHS Trusts & Private Clinics',
    shortLabel: 'NHS & Clinics',
    headline: 'CSTF-mapped statutory updates for acute and outpatient clinicians',
    roles: 'Bank Nurses · Healthcare Assistants · Outpatient Teams · Allied Health',
    summary:
      'Fast-track mandatory alignment covering Resuscitation Council UK Basic Life Support, aseptic hand hygiene, clinical waste segregation, and intercollegiate safeguarding.',
    practicalFocus:
      'Instant verified certificates formatted cleanly for hospital compliance and onboarding portals.',
    recommendedCourseIds: [
      'first-aid-bls',
      'infection-control',
      'safeguarding',
      'manual-handling',
    ],
    typicalCadence: '1-day intensive practical update or online refresher',
    icon: Stethoscope,
  },
  {
    id: 'refreshers',
    index: '04',
    label: 'Employees Needing Refreshers',
    shortLabel: 'Staff Refreshers',
    headline: 'Fast-track annual refreshers to keep your compliance in date',
    roles: 'Experienced Carers · Returning Nurses · Annual Renewal Staff · Existing Teams',
    summary:
      'Hold previous care training approaching its 12-month renewal date? Complete focused statutory updates covering the latest Resuscitation Council UK, Care Act, and NICE medication standards without repeating basic inductions.',
    practicalFocus:
      'Streamlined on-demand video modules with competency checks or concise half-day practical refreshers around existing shifts.',
    recommendedCourseIds: [
      'manual-handling',
      'first-aid-bls',
      'infection-control',
      'safeguarding',
      'medication-administration',
    ],
    typicalCadence: '60-day pre-expiry renewal with instant digital certificate reissue',
    icon: RefreshCw,
  },
  {
    id: 'agency-locums',
    index: '05',
    label: 'Agency Staff & Independent Carers',
    shortLabel: 'Agency & Locums',
    headline: 'Rapid individual certification so you stay shift-ready all year',
    roles: 'Agency Nurses · Locum HCAs · Personal Assistants · Private Carers',
    summary:
      'Book individual places immediately without waiting for an employer cohort. Complete video modules on your schedule and keep every certificate organised in one renewal tracker.',
    practicalFocus:
      'Same-day digital certificates with verified UK reference numbers ready to share with agencies.',
    recommendedCourseIds: [
      'manual-handling',
      'first-aid-bls',
      'infection-control',
      'safeguarding',
      'medication-administration',
    ],
    typicalCadence: 'Pay-as-you-go single bookings & automated 60-day renewal alerts',
    icon: UserCheck,
  },
];

interface TrainingModeItem {
  index: string;
  id: 'practical' | 'live-online' | 'video-self-paced' | 'blended-onsite';
  title: string;
  tagline: string;
  duration: string;
  assessment: string;
  bestFor: string;
  description: string;
  highlights: string[];
  actionLabel: string;
  actionTarget: 'booking' | 'modules';
  icon: React.ComponentType<{ className?: string }>;
}

const TRAINING_MODES: TrainingModeItem[] = [
  {
    index: '01',
    id: 'practical',
    title: 'Practical Hands-On Workshops',
    tagline: 'Direct equipment simulation with UK nurse & paramedic faculty',
    duration: 'Half-day to Full-day',
    assessment: 'Observed practical competency sign-off',
    bestFor: 'Manual Handling & First Aid / Basic Life Support',
    description:
      'Physical practice with profiling beds, hoists, slide sheets, adult and paediatric CPR manikins, and AED trainer units guided by experienced UK clinicians.',
    highlights: [
      'Small cohorts (max 12 delegates) for direct trainer coaching',
      'Hands-on hoist, sling, and 30:2 chest compression drills',
      'Immediate practical competency sign-off on completion',
    ],
    actionLabel: 'Book Practical Workshop',
    actionTarget: 'booking',
    icon: Users,
  },
  {
    index: '02',
    id: 'live-online',
    title: 'Live Virtual Classrooms',
    tagline: 'Interactive trainer-led sessions joined from anywhere in the UK',
    duration: '2.5 – 3.5 hours live',
    assessment: 'Facilitated case reviews & live Q&A',
    bestFor: 'Safeguarding, Infection Control & Medication Awareness',
    description:
      'Connect live with a UK clinical educator from home or your care office. Work through Care Act case studies, MAR chart error audits, and outbreak protocols together.',
    highlights: [
      'Zero travel time for dispersed domiciliary care teams',
      'Live Q&A with practising pharmacists & safeguarding leads',
      'Same-day verified digital certificate issued to your tracker',
    ],
    actionLabel: 'Schedule Live Session',
    actionTarget: 'booking',
    icon: Laptop,
  },
  {
    index: '03',
    id: 'video-self-paced',
    title: 'On-Demand Video Modules',
    tagline: '24/7 clinical learning studio built around shift patterns',
    duration: '45 – 90 mins per course',
    assessment: 'Clinical competency quiz (80% pass mark)',
    bestFor: 'Annual refreshers, inductions & shift-based staff',
    description:
      'Pause and resume structured clinical video chapters anytime between shifts. Pass the built-in UK knowledge check to automatically record compliance and mint your certificate.',
    highlights: [
      'Chaptered clinical demonstrations with key protocol captions',
      'Progress saved automatically across desktop and mobile',
      'Instant certificate generation upon completing module checks',
    ],
    actionLabel: 'Open Video Studio',
    actionTarget: 'modules',
    icon: MonitorPlay,
  },
  {
    index: '04',
    id: 'blended-onsite',
    title: 'Blended & On-Site Team Delivery',
    tagline: 'Online theory pre-work paired with workplace practical sign-off',
    duration: 'Online theory + 2 hr practical',
    assessment: 'Online quiz + workplace equipment sign-off',
    bestFor: 'Care homes & agencies training 5–25+ staff together',
    description:
      'Staff complete statutory theory online ahead of time, then our educator visits your care setting with portable training equipment—cutting rota disruption in half.',
    highlights: [
      'Tailored directly to your facility’s hoists and MAR system',
      'Automatic 10% group rate reduction for 5–25 delegates',
      'Unified expiry dashboard for every member of staff',
    ],
    actionLabel: 'Book Blended Cohort',
    actionTarget: 'booking',
    icon: BookOpen,
  },
];

export function OverviewSection({
  user,
  onSignIn,
  onBookCourse,
  onOpenModules,
  onOpenCertifications,
  onSubmitEnquiry,
}: OverviewSectionProps) {
  const [curriculumView, setCurriculumView] = useState<'editorial' | 'compare'>('editorial');
  const [expandedCourseId, setExpandedCourseId] = useState<CourseId | null>(null);
  const [activeSectorId, setActiveSectorId] = useState<string>(CARE_SECTORS[0].id);
  const [activeModeId, setActiveModeId] = useState<TrainingModeItem['id']>('practical');

  // Corporate enquiry form state
  const [contactName, setContactName] = useState(user?.displayName || '');
  const [organisationName, setOrganisationName] = useState('');
  const [workEmail, setWorkEmail] = useState(user?.email || '');
  const [staffCountBand, setStaffCountBand] = useState<StaffCountBand>('11-50');
  const [selectedCourses, setSelectedCourses] = useState<string[]>([
    'Manual Handling',
    'First Aid and Basic Life Support',
  ]);
  const [message, setMessage] = useState('');
  const [enquirySubmitting, setEnquirySubmitting] = useState(false);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);
  const [enquiryRef, setEnquiryRef] = useState<string | null>(null);

  const activeSector =
    CARE_SECTORS.find((s) => s.id === activeSectorId) || CARE_SECTORS[0];
  const activeMode =
    TRAINING_MODES.find((m) => m.id === activeModeId) || TRAINING_MODES[0];

  const toggleCourseSelection = (title: string) => {
    setSelectedCourses((prev) =>
      prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title],
    );
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnquiryError(null);

    if (!user) {
      onSignIn();
      return;
    }
    if (contactName.trim().length < 2) {
      setEnquiryError('Please enter your full name.');
      return;
    }
    if (organisationName.trim().length < 2) {
      setEnquiryError('Please enter your care home, agency, or NHS Trust name.');
      return;
    }
    if (!PATTERNS.EMAIL.test(workEmail.trim())) {
      setEnquiryError('Please provide a valid UK work email address.');
      return;
    }
    if (selectedCourses.length === 0) {
      setEnquiryError('Select at least one mandatory training course.');
      return;
    }
    if (message.trim().length < 5) {
      setEnquiryError('Please include brief details about preferred dates or staff requirements.');
      return;
    }

    setEnquirySubmitting(true);
    try {
      const refId = await onSubmitEnquiry({
        contactName,
        organisationName,
        workEmail,
        staffCountBand,
        coursesInterested: selectedCourses,
        message,
      });
      setEnquiryRef(refId);
      setMessage('');
    } catch (err) {
      setEnquiryError(
        err instanceof Error ? err.message : 'Unable to submit enquiry at this time.',
      );
    } finally {
      setEnquirySubmitting(false);
    }
  };

  return (
    <div className="bg-white text-[#171514]">
      {/* HERO SECTION: Editorial British Academy Spread with Layered Photo Composition */}
      <section className="relative overflow-hidden peak-ivory-surface border-b border-[#e8e3dc]">
        {/* Subtle decorative architectural arcs echoing the rising book emblem */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 600"
          className="pointer-events-none hidden lg:block absolute -right-24 -top-20 w-[560px] h-[560px] text-[#b84316]/[0.06]"
          fill="none"
        >
          <path
            d="M60 520 C 180 280, 340 160, 560 80"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M110 560 C 230 330, 380 210, 590 140"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="480" cy="120" r="95" stroke="currentColor" strokeWidth="1" />
        </svg>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Editorial Typography & Actions */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-between py-2"
            >
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <span className="w-8 h-[1.5px] bg-[#b84316]" aria-hidden="true" />
                  <p className="text-xs font-medium text-[#b84316] tracking-wide">
                    UK Practical &amp; Online Care Training Academy
                  </p>
                </div>

                <h1
                  className="font-display font-semibold text-[#171514] tracking-tight leading-[1.06] max-w-xl"
                  style={{
                    fontSize: 'clamp(2.5rem, 4.5vw, 4.1rem)',
                    textWrap: 'balance',
                  }}
                >
                  Elevating UK care staff to{' '}
                  <em className="italic font-normal text-[#b84316]">peak clinical</em>{' '}
                  confidence.
                </h1>

                <p className="mt-6 text-base text-[#55504b] leading-relaxed max-w-lg">
                  Peak Learning Hub delivers nurse-led practical workshops, live virtual
                  classrooms, assessed video modules, and automated certification tracking across
                  the United Kingdom.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    onClick={() => onBookCourse('manual-handling')}
                    className="px-6 py-3.5 bg-[#b84316] hover:bg-[#9a3510] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b84316] focus-visible:ring-offset-2"
                  >
                    Book a Training Course
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenModules('first-aid-bls')}
                    className="inline-flex items-center gap-2 px-5 py-3.5 bg-white border border-[#dad3ca] hover:border-[#171514] text-sm font-medium text-[#171514] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Play className="w-3.5 h-3.5 text-[#b84316]" />
                    Explore Video Modules
                  </button>
                </div>
              </div>

              {/* Clean Editorial Key Figures below Hero CTA */}
              <div className="mt-10 pt-6 border-t border-[#e5dfd7] grid grid-cols-3 gap-6">
                <div>
                  <p className="font-mono text-2xl font-semibold text-[#171514] tabular-nums">
                    05
                  </p>
                  <p className="text-xs text-[#6b6661] mt-1">Mandatory UK Courses</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold text-[#b84316] tabular-nums">
                    98.4%
                  </p>
                  <p className="text-xs text-[#6b6661] mt-1">First-Attempt Pass Rate</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold text-[#171514] tabular-nums">
                    4 Modes
                  </p>
                  <p className="text-xs text-[#6b6661] mt-1">Practical, Live &amp; Video</p>
                </div>
              </div>
            </motion.div>

            {/* Right Creative Layered Editorial Visual Composition */}
            <motion.div
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative flex flex-col justify-between"
            >
              <div className="relative rounded-2xl overflow-hidden bg-[#171514] h-full min-h-[380px] lg:min-h-[490px]">
                <ResilientImage
                  src={HERO_IMAGE.url}
                  alt={HERO_IMAGE.alt}
                  fallbackTitle="Peak Learning Hub Clinical Skills"
                  className="w-full h-full lg:h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#171514]/88 via-[#171514]/25 to-transparent" />

                {/* Bottom Editorial Vignette Bar inside Hero Frame */}
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="max-w-sm">
                    <p className="font-mono text-[11px] text-[#f3b699] tracking-wide">
                      Empowering by Elevating and Excelling
                    </p>
                    <p className="font-display text-lg sm:text-xl text-white mt-1 leading-snug">
                      Practical skill mastery backed by instant digital certification.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenCertifications}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-white/95 hover:bg-white text-[#171514] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-end"
                  >
                    Track Certificates
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#b84316]" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 01: STAGGERED EDITORIAL CURRICULUM GALLERY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="font-mono text-xs text-[#b84316] mb-2">01 · Accredited Curriculum</p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold text-[#171514] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Five mandatory UK courses,{' '}
              <em className="italic font-normal text-[#b84316]">built for real wards</em>.
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#f4f1ec] rounded-lg self-start md:self-auto">
            <button
              type="button"
              onClick={() => setCurriculumView('editorial')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                curriculumView === 'editorial'
                  ? 'bg-white text-[#171514] shadow-xs'
                  : 'text-[#6b6661] hover:text-[#171514]'
              }`}
            >
              Visual Showcase
            </button>
            <button
              type="button"
              onClick={() => setCurriculumView('compare')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                curriculumView === 'compare'
                  ? 'bg-white text-[#171514] shadow-xs'
                  : 'text-[#6b6661] hover:text-[#171514]'
              }`}
            >
              Compare Fees &amp; CPD
            </button>
          </div>
        </div>

        {curriculumView === 'compare' ? (
          <div className="border border-[#e6e0d8] rounded-2xl overflow-hidden bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e6e0d8] bg-[#faf8f5] text-xs font-medium text-[#6b6661]">
                    <th className="py-3.5 px-5">Course</th>
                    <th className="py-3.5 px-5">UK Standard Alignment</th>
                    <th className="py-3.5 px-5 text-right">CPD</th>
                    <th className="py-3.5 px-5 text-right">Online</th>
                    <th className="py-3.5 px-5 text-right">Practical</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eee9e2] text-sm">
                  {COURSES.map((course, idx) => (
                    <tr
                      key={course.id}
                      className="hover:bg-[#faf8f5]/80 transition-colors"
                    >
                      <td className="py-4 px-5">
                        <p className="font-mono text-[11px] text-[#b84316]">
                          0{idx + 1} · {course.code}
                        </p>
                        <p className="font-display text-base font-semibold text-[#171514] mt-0.5">
                          {course.title}
                        </p>
                      </td>
                      <td className="py-4 px-5">
                        <p className="text-xs font-medium text-[#171514]">
                          {course.accreditation}
                        </p>
                        <p className="text-xs text-[#6b6661] mt-0.5">
                          {course.frameworkRef}
                        </p>
                      </td>
                      <td className="py-4 px-5 text-right font-mono text-xs text-[#171514] tabular-nums whitespace-nowrap">
                        {course.cpdHours} hrs
                      </td>
                      <td className="py-4 px-5 text-right font-mono text-sm font-medium text-[#b84316] tabular-nums whitespace-nowrap">
                        £{course.onlineFeeGbp}
                      </td>
                      <td className="py-4 px-5 text-right font-mono text-sm font-semibold text-[#171514] tabular-nums whitespace-nowrap">
                        £{course.feeGbp}
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-3 text-xs">
                          <button
                            type="button"
                            onClick={() => onOpenModules(course.id)}
                            className="text-[#6b6661] hover:text-[#171514] font-medium"
                          >
                            Video
                          </button>
                          <button
                            type="button"
                            onClick={() => onBookCourse(course.id)}
                            className="px-3 py-1.5 bg-[#171514] hover:bg-[#b84316] text-white font-medium rounded-md transition-colors"
                          >
                            Book
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {COURSES.map((course, idx) => {
              const isExpanded = expandedCourseId === course.id;
              return (
                <article
                  key={course.id}
                  className="border border-[#e6e0d8] rounded-2xl overflow-hidden bg-white flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-[#171514] overflow-hidden">
                      <ResilientImage
                        src={course.imageUrl}
                        alt={course.imageAlt}
                        fallbackTitle={course.title}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#171514]/88 via-[#171514]/40 to-transparent p-5 pt-16">
                        <p className="font-mono text-xs text-[#f3b699]">
                          0{idx + 1} · {course.code} · {course.cpdHours} CPD Hours
                        </p>
                        <h3 className="font-display text-2xl font-semibold text-white mt-1 leading-snug">
                          {course.title}
                        </h3>
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6b6661]">
                        <span className="font-medium text-[#b84316]">{course.accreditation}</span>
                        <span className="font-mono text-[#171514] font-semibold tabular-nums">
                          £{course.onlineFeeGbp} online / £{course.feeGbp} practical
                        </span>
                      </div>
                      <p className="text-sm text-[#55504b] leading-relaxed mt-3">
                        {course.summary}
                      </p>

                      {isExpanded && (
                        <ul className="mt-4 pt-4 border-t border-[#eee9e2] space-y-2">
                          {course.outcomes.map((o) => (
                            <li
                              key={o}
                              className="text-xs text-[#3f3b37] flex items-start gap-2 leading-relaxed"
                            >
                              <span className="text-[#b84316] font-bold">—</span>
                              <span>{o}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="px-6 py-4 bg-[#faf8f5] border-t border-[#eee9e2] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onBookCourse(course.id)}
                        className="px-4 py-2 bg-[#171514] hover:bg-[#b84316] text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        Book Session
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenModules(course.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#b84316] hover:text-[#8f320d] transition-colors whitespace-nowrap shrink-0"
                      >
                        <Play className="w-3.5 h-3.5" />
                        Video Modules ({course.modules.length})
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpandedCourseId(isExpanded ? null : course.id)}
                      className="inline-flex items-center gap-1 text-xs text-[#6b6661] hover:text-[#171514]"
                    >
                      {isExpanded ? 'Hide syllabus' : 'Key outcomes'}
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 02: WHO WE PROVIDE TRAINING FOR (Horizontal Numbered Tabs + Sweeping Editorial Spread) */}
      <section className="bg-[#faf8f5] border-y border-[#e8e3dc] py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="font-mono text-xs text-[#b84316] mb-2">02 · Who We Train</p>
              <h2
                className="font-display text-3xl sm:text-4xl font-semibold text-[#171514] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Tailored pathways for every{' '}
                <em className="italic font-normal text-[#b84316]">UK care setting</em>.
              </h2>
            </div>
            <p className="text-sm text-[#55504b] max-w-md leading-relaxed">
              Select your healthcare environment to inspect the mandatory training pathway,
              typical renewal cadence, and recommended delivery format we provide.
            </p>
          </div>

          {/* Sleek Horizontal Numbered Care Sector Bar */}
          <div
            role="tablist"
            aria-label="Select UK care setting"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 mb-8"
          >
            {CARE_SECTORS.map((sector) => {
              const Icon = sector.icon;
              const active = sector.id === activeSector.id;
              return (
                <button
                  key={sector.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveSectorId(sector.id)}
                  className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between gap-3 ${
                    active
                      ? 'bg-[#171514] border-[#171514] text-white shadow-sm'
                      : 'bg-white border-[#e6e0d8] text-[#171514] hover:border-[#b84316]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        active ? 'text-[#f3b699]' : 'text-[#b84316]'
                      }`}
                    >
                      {sector.index}
                    </span>
                    <Icon
                      className={`w-4 h-4 ${
                        active ? 'text-[#f3b699]' : 'text-[#8c867f]'
                      }`}
                    />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold leading-snug">
                    {sector.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Sweeping 12-Col Pathway Detail Spread */}
          <motion.div
            key={activeSector.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white border border-[#e6e0d8] rounded-2xl p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
          >
            <div className="lg:col-span-6 flex flex-col justify-between h-full">
              <div>
                <p className="text-xs font-medium text-[#b84316]">{activeSector.roles}</p>
                <h3
                  className="font-display text-2xl sm:text-3xl font-semibold text-[#171514] mt-3 tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {activeSector.headline}
                </h3>
                <p className="text-sm sm:text-base text-[#55504b] leading-relaxed mt-4">
                  {activeSector.summary}
                </p>

                <dl className="mt-7 pt-6 border-t border-[#eee9e2] grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
                  <div>
                    <dt className="font-semibold text-[#171514]">Rota-Friendly Approach</dt>
                    <dd className="text-[#55504b] leading-relaxed mt-1.5">
                      {activeSector.practicalFocus}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#171514]">Recommended Cadence</dt>
                    <dd className="text-[#55504b] leading-relaxed mt-1.5">
                      {activeSector.typicalCadence}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8 pt-6 border-t border-[#eee9e2] flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onBookCourse(activeSector.recommendedCourseIds[0])}
                  className="px-5 py-2.5 bg-[#b84316] hover:bg-[#9a3510] text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Book for {activeSector.label}
                </button>
                <button
                  type="button"
                  onClick={onOpenCertifications}
                  className="text-xs font-medium text-[#171514] hover:text-[#b84316] transition-colors"
                >
                  Open Compliance Tracker →
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-[#171514]">
                  Recommended Course Pathway
                </p>
                <span className="font-mono text-xs text-[#6b6661] tabular-nums">
                  {activeSector.recommendedCourseIds.length} courses
                </span>
              </div>
              <div className="divide-y divide-[#eee9e2] border border-[#e6e0d8] rounded-xl overflow-hidden">
                {activeSector.recommendedCourseIds.map((cid, i) => {
                  const c = COURSES.find((item) => item.id === cid)!;
                  return (
                    <div
                      key={c.id}
                      className="px-4 py-3.5 bg-[#faf8f5]/50 hover:bg-[#faf8f5] flex flex-wrap items-center justify-between gap-3 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <span className="font-mono text-xs text-[#b84316] mt-0.5 tabular-nums">
                          0{i + 1}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-[#171514]">{c.title}</p>
                          <p className="text-xs text-[#6b6661] tabular-nums mt-0.5">
                            {c.cpdHours} CPD hrs · £{c.onlineFeeGbp} online / £{c.feeGbp} practical
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() => onOpenModules(c.id)}
                          className="text-[#6b6661] hover:text-[#171514] font-medium"
                        >
                          Video
                        </button>
                        <button
                          type="button"
                          onClick={() => onBookCourse(c.id)}
                          className="text-[#b84316] hover:text-[#8f320d] font-semibold"
                        >
                          Book →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 03: MODES AVAILABLE FOR TRAINING — DEEP CHARCOAL & BURNT COPPER BAND */}
      <section className="peak-charcoal-grid text-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-white/12">
            <div>
              <p className="font-mono text-xs text-[#f3b699] tracking-wide mb-2">
                03 · Modes of Training Available
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-semibold text-white tracking-tight max-w-2xl"
                style={{ textWrap: 'balance' }}
              >
                Four ways to learn, built for{' '}
                <em className="italic font-normal text-[#f3b699]">modern care schedules</em>.
              </h2>
            </div>
            <p className="text-sm text-[#c8c2bc] max-w-md leading-relaxed">
              Choose practical hands-on workshops, live virtual classrooms, 24/7 video modules, or
              blended on-site delivery—every mode records directly into your compliance register.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 4 Mode Selector Stack */}
            <div className="lg:col-span-5 space-y-2.5">
              {TRAINING_MODES.map((mode) => {
                const Icon = mode.icon;
                const isSelected = mode.id === activeMode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setActiveModeId(mode.id)}
                    className={`w-full p-5 rounded-xl border text-left transition-all flex items-start justify-between gap-4 ${
                      isSelected
                        ? 'bg-[#b84316] border-[#b84316] text-white shadow-lg'
                        : 'bg-white/[0.035] border-white/12 text-white hover:bg-white/[0.07]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            isSelected ? 'text-[#fde2d6]' : 'text-[#f3b699]'
                          }`}
                        >
                          {mode.index}
                        </span>
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            isSelected ? 'text-white/80' : 'text-[#a39d96]'
                          }`}
                        >
                          · {mode.duration}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-semibold text-white mt-1.5 leading-snug">
                        {mode.title}
                      </h3>
                      <p
                        className={`text-xs mt-1 leading-relaxed ${
                          isSelected ? 'text-white/85' : 'text-[#b5afa8]'
                        }`}
                      >
                        {mode.tagline}
                      </p>
                    </div>
                    <Icon
                      className={`w-5 h-5 shrink-0 mt-1 ${
                        isSelected ? 'text-white' : 'text-[#f3b699]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Right Expanded Editorial Mode Canvas */}
            <motion.div
              key={activeMode.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 rounded-2xl bg-[#221f1d] border border-white/12 p-7 sm:p-10 flex flex-col justify-between"
            >
              <div>
                <p className="font-mono text-xs text-[#f3b699]">
                  Delivery Mode {activeMode.index} · {activeMode.duration}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white mt-2.5">
                  {activeMode.title}
                </h3>
                <p className="text-sm sm:text-base text-[#dcd7d2] leading-relaxed mt-4">
                  {activeMode.description}
                </p>

                <dl className="mt-7 pt-6 border-t border-white/12 grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
                  <div>
                    <dt className="text-[#a39d96]">Ideal Courses</dt>
                    <dd className="text-white font-medium mt-1 leading-relaxed">
                      {activeMode.bestFor}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#a39d96]">Competency Assessment</dt>
                    <dd className="text-white font-medium mt-1 leading-relaxed">
                      {activeMode.assessment}
                    </dd>
                  </div>
                </dl>

                <ul className="mt-7 pt-6 border-t border-white/12 space-y-3">
                  {activeMode.highlights.map((item) => (
                    <li
                      key={item}
                      className="text-sm text-[#ece8e4] flex items-start gap-2.5 leading-snug"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#f3b699] mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-white/12 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() =>
                    activeMode.actionTarget === 'modules'
                      ? onOpenModules('infection-control')
                      : onBookCourse('manual-handling')
                  }
                  className="inline-flex items-center gap-2 px-5 py-3 bg-white hover:bg-[#f3e6df] text-[#171514] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {activeMode.actionLabel}
                  <ArrowRight className="w-4 h-4 text-[#b84316]" />
                </button>
                <span className="text-xs text-[#a39d96]">
                  All completions sync to your UK Certificate Tracker
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 04: GROUP & ORGANISATION TRAINING ENQUIRY */}
      <section className="bg-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs text-[#b84316] mb-2">
                04 · Team &amp; Group Scheduling
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-semibold text-[#171514] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Tailor a training plan for{' '}
                <em className="italic font-normal text-[#b84316]">your care team</em>.
              </h2>
              <p className="text-sm sm:text-base text-[#55504b] leading-relaxed mt-4">
                Booking for 5 or more healthcare professionals? Share your care setting, preferred
                training mode, and target dates—our UK nurse faculty will respond within one
                working day with a bespoke schedule and group quote.
              </p>

              <dl className="mt-8 pt-6 border-t border-[#e8e3dc] space-y-4 text-sm">
                <div>
                  <dt className="text-[#6b6661] text-xs">UK Bookings Desk (Mon–Fri, 08:00–18:00)</dt>
                  <dd className="font-mono text-[#171514] font-medium mt-0.5">
                    020 7946 0842 · bookings@peaklearninghub.co.uk
                  </dd>
                </div>
                <div>
                  <dt className="text-[#6b6661] text-xs">Group Cohort Savings</dt>
                  <dd className="text-[#55504b] mt-0.5">
                    Automatic 10% reduction for 5–25 delegates across practical, live virtual, and
                    blended cohorts.
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7 bg-[#faf8f5] border border-[#e6e0d8] rounded-2xl p-6 sm:p-8">
              {enquiryRef ? (
                <div className="py-6">
                  <div className="flex items-center gap-3 text-[#b84316] mb-3">
                    <CheckCircle2 className="w-6 h-6" />
                    <h3 className="font-display text-2xl font-semibold text-[#171514]">
                      Group Training Enquiry Received
                    </h3>
                  </div>
                  <p className="text-sm text-[#55504b] leading-relaxed">
                    Peak Learning Hub has logged your request under reference{' '}
                    <span className="font-mono font-semibold text-[#171514]">{enquiryRef}</span>.
                    Expect a tailored training matrix and group rate card within one working day.
                  </p>
                  <button
                    type="button"
                    onClick={() => setEnquiryRef(null)}
                    className="mt-6 px-4 py-2 text-sm font-medium text-[#171514] bg-white border border-[#d6cfc7] rounded-lg hover:bg-[#faf8f5] transition-colors"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleEnquirySubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="enq-name" className="block text-xs font-medium text-[#3f3b37] mb-1.5">
                        Your Name
                      </label>
                      <input
                        id="enq-name"
                        type="text"
                        required
                        maxLength={100}
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="e.g. Helen Carter"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#d8d1c8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b84316] focus:border-[#b84316]"
                      />
                    </div>
                    <div>
                      <label htmlFor="enq-org" className="block text-xs font-medium text-[#3f3b37] mb-1.5">
                        Care Organisation / NHS Trust
                      </label>
                      <input
                        id="enq-org"
                        type="text"
                        required
                        maxLength={120}
                        value={organisationName}
                        onChange={(e) => setOrganisationName(e.target.value)}
                        placeholder="e.g. Meadowview Care Homes Ltd"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#d8d1c8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b84316] focus:border-[#b84316]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="enq-email" className="block text-xs font-medium text-[#3f3b37] mb-1.5">
                        Work Email
                      </label>
                      <input
                        id="enq-email"
                        type="email"
                        required
                        maxLength={120}
                        value={workEmail}
                        onChange={(e) => setWorkEmail(e.target.value)}
                        placeholder="helen@meadowviewcare.co.uk"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#d8d1c8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b84316] focus:border-[#b84316]"
                      />
                    </div>
                    <div>
                      <label htmlFor="enq-band" className="block text-xs font-medium text-[#3f3b37] mb-1.5">
                        Approximate Staff Headcount
                      </label>
                      <select
                        id="enq-band"
                        value={staffCountBand}
                        onChange={(e) => setStaffCountBand(e.target.value as StaffCountBand)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#d8d1c8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b84316] focus:border-[#b84316]"
                      >
                        <option value="1-10">1–10 Staff</option>
                        <option value="11-50">11–50 Staff</option>
                        <option value="51-200">51–200 Staff</option>
                        <option value="200+">200+ Staff</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-[#3f3b37] mb-2">
                      Courses Required
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {COURSES.map((course) => {
                        const checked = selectedCourses.includes(course.title);
                        return (
                          <label
                            key={course.id}
                            className={`flex items-center gap-2.5 px-3 py-2 border rounded-lg text-xs cursor-pointer transition-colors ${
                              checked
                                ? 'border-[#b84316] bg-[#fdf4f0] text-[#7c290c] font-medium'
                                : 'border-[#e2dcd4] bg-white text-[#3f3b37] hover:bg-[#faf8f5]'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleCourseSelection(course.title)}
                              className="accent-[#b84316] rounded"
                            />
                            <span className="truncate">{course.title}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="enq-msg" className="block text-xs font-medium text-[#3f3b37] mb-1.5">
                      Preferred Delivery Mode &amp; Training Requirements
                    </label>
                    <textarea
                      id="enq-msg"
                      rows={3}
                      required
                      maxLength={800}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us whether you need practical workshops, live virtual classrooms, or blended online team licences..."
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#d8d1c8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#b84316] focus:border-[#b84316]"
                    />
                  </div>

                  {enquiryError && (
                    <p role="alert" className="text-xs font-medium text-red-700">
                      {enquiryError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <p className="text-xs text-[#6b6661]">
                      {user
                        ? 'Enquiry is saved directly to your Peak Learning Hub account.'
                        : 'Sign in with Google to save and submit your enquiry.'}
                    </p>
                    <button
                      type="submit"
                      disabled={enquirySubmitting}
                      className="px-5 py-2.5 bg-[#b84316] hover:bg-[#9a3510] disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      {enquirySubmitting
                        ? 'Submitting...'
                        : user
                          ? 'Request Group Quote'
                          : 'Sign In & Submit'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
