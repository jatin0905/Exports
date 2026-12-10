import { useEffect, useMemo, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Award,
  CheckCircle2,
  Circle,
  Pause,
  Play,
  RotateCcw,
  Subtitles,
} from 'lucide-react';
import { COURSES, getCourseById } from '../data/courses';
import { formatIsoDate } from '../lib/validation';
import {
  CertificationRecord,
  CourseId,
  ModuleProgress,
  UserProfile,
} from '../types/training';
import { LogCertificateInput } from '../hooks/useTrainingStore';
import { ResilientImage } from './ResilientImage';

interface VideoModulesStudioProps {
  user: User | null;
  profile: UserProfile | null;
  initialCourseId: CourseId;
  progressMap: Record<string, ModuleProgress>;
  certifications: CertificationRecord[];
  onSignIn: () => void;
  onSaveProgress: (input: {
    courseId: CourseId;
    moduleId: string;
    watchedSeconds: number;
    durationSeconds: number;
    quizPassed: boolean;
    quizScore: number;
    completed: boolean;
  }) => Promise<void>;
  onIssueCertificate: (input: LogCertificateInput) => Promise<CertificationRecord>;
  onOpenCertifications: () => void;
  onBookCourse: (courseId: CourseId) => void;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function VideoModulesStudio({
  user,
  profile,
  initialCourseId,
  progressMap,
  certifications,
  onSignIn,
  onSaveProgress,
  onIssueCertificate,
  onOpenCertifications,
  onBookCourse,
}: VideoModulesStudioProps) {
  const [selectedCourseId, setSelectedCourseId] = useState<CourseId>(initialCourseId);
  const course = getCourseById(selectedCourseId);
  const [selectedModuleId, setSelectedModuleId] = useState<string>(course.modules[0].id);

  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 1.5 | 2>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [showCaptions, setShowCaptions] = useState(true);

  const [guestProgress, setGuestProgress] = useState<
    Record<
      string,
      { watchedSeconds: number; quizPassed: boolean; quizScore: number; completed: boolean }
    >
  >({});

  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [savingQuiz, setSavingQuiz] = useState(false);
  const [issuingCert, setIssuingCert] = useState(false);
  const [issuedCertBanner, setIssuedCertBanner] = useState<CertificationRecord | null>(null);

  const currentModule =
    course.modules.find((m) => m.id === selectedModuleId) || course.modules[0];

  const currentTimeRef = useRef(currentTime);
  currentTimeRef.current = currentTime;

  useEffect(() => {
    setSelectedCourseId(initialCourseId);
    const nextCourse = getCourseById(initialCourseId);
    setSelectedModuleId(nextCourse.modules[0].id);
    setIsPlaying(false);
    setCurrentTime(0);
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setIssuedCertBanner(null);
  }, [initialCourseId]);

  useEffect(() => {
    const saved = user ? progressMap[currentModule.id] : guestProgress[currentModule.id];
    setIsPlaying(false);
    setCurrentTime(
      saved && saved.watchedSeconds < currentModule.durationSeconds
        ? saved.watchedSeconds
        : 0,
    );
    setSelectedAnswers({});
    setQuizSubmitted(false);
  }, [currentModule.id, currentModule.durationSeconds, user]);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + playbackSpeed;
        if (next >= currentModule.durationSeconds) {
          setIsPlaying(false);
          return currentModule.durationSeconds;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, playbackSpeed, currentModule.durationSeconds]);

  const getModuleStatus = (moduleId: string) => {
    if (user && progressMap[moduleId]) return progressMap[moduleId];
    if (guestProgress[moduleId]) return guestProgress[moduleId];
    return {
      watchedSeconds: 0,
      quizPassed: false,
      quizScore: 0,
      completed: false,
    };
  };

  const persistWatchPosition = async (seconds: number) => {
    const prev = getModuleStatus(currentModule.id);
    const clamped = Math.min(
      currentModule.durationSeconds,
      Math.max(prev.watchedSeconds, Math.round(seconds)),
    );
    if (clamped <= prev.watchedSeconds) return;

    if (user) {
      await onSaveProgress({
        courseId: course.id,
        moduleId: currentModule.id,
        watchedSeconds: clamped,
        durationSeconds: currentModule.durationSeconds,
        quizPassed: prev.quizPassed,
        quizScore: prev.quizScore,
        completed: prev.completed,
      });
    } else {
      setGuestProgress((gp) => ({
        ...gp,
        [currentModule.id]: {
          ...prev,
          watchedSeconds: clamped,
        },
      }));
    }
  };

  useEffect(() => {
    if (currentTime >= currentModule.durationSeconds && currentModule.durationSeconds > 0) {
      void persistWatchPosition(currentModule.durationSeconds);
    }
  }, [currentTime, currentModule.durationSeconds]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      void persistWatchPosition(currentTimeRef.current);
    } else {
      if (currentTime >= currentModule.durationSeconds) {
        setCurrentTime(0);
      }
      setIsPlaying(true);
    }
  };

  const activeScene = useMemo(() => {
    let chosen = currentModule.scenes[0];
    for (const scene of currentModule.scenes) {
      if (currentTime >= scene.timestampSec) {
        chosen = scene;
      }
    }
    return chosen;
  }, [currentModule.scenes, currentTime]);

  const handleSubmitQuiz = async () => {
    const total = currentModule.quiz.length;
    if (Object.keys(selectedAnswers).length < total) return;

    let correct = 0;
    currentModule.quiz.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) correct += 1;
    });
    const score = Math.round((correct / total) * 100);
    const passed = score >= 80;
    const prev = getModuleStatus(currentModule.id);
    const watched = Math.max(
      prev.watchedSeconds,
      Math.round(currentTime),
      Math.round(currentModule.durationSeconds * 0.5),
    );

    setQuizSubmitted(true);
    setSavingQuiz(true);
    try {
      if (user) {
        await onSaveProgress({
          courseId: course.id,
          moduleId: currentModule.id,
          watchedSeconds: passed ? currentModule.durationSeconds : watched,
          durationSeconds: currentModule.durationSeconds,
          quizPassed: passed,
          quizScore: score,
          completed: passed,
        });
      } else {
        setGuestProgress((gp) => ({
          ...gp,
          [currentModule.id]: {
            watchedSeconds: passed ? currentModule.durationSeconds : watched,
            quizPassed: passed,
            quizScore: score,
            completed: passed,
          },
        }));
      }
    } finally {
      setSavingQuiz(false);
    }
  };

  const completedInCourse = course.modules.filter((m) => getModuleStatus(m.id).completed).length;
  const allModulesDone = completedInCourse === course.modules.length;
  const alreadyCertified = certifications.some(
    (c) => c.courseId === course.id && c.status !== 'revoked',
  );

  const handleIssueCourseCert = async () => {
    if (!user) {
      onSignIn();
      return;
    }
    setIssuingCert(true);
    try {
      const record = await onIssueCertificate({
        courseId: course.id,
        holderName: profile?.fullName || user.displayName || 'Healthcare Professional',
        deliveryMethod: 'Online Assessed',
        issuedDate: formatIsoDate(new Date()),
      });
      setIssuedCertBanner(record);
    } finally {
      setIssuingCert(false);
    }
  };

  const currentModStatus = getModuleStatus(currentModule.id);
  const progressPct = Math.round((currentTime / currentModule.durationSeconds) * 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#e6e0d8] pb-6 mb-8">
        <div>
          <p className="font-mono text-xs text-[#b84316]">
            Peak Learning Hub Studio · Assessed UK Clinical Video Modules
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#171514] tracking-tight mt-1.5">
            Interactive Video Modules &amp; Competency Checks
          </h1>
        </div>
        {!user && (
          <button
            type="button"
            onClick={onSignIn}
            className="px-4 py-2 bg-[#171514] hover:bg-[#b84316] text-white text-xs font-medium rounded-lg transition-colors self-start md:self-auto whitespace-nowrap shrink-0"
          >
            Sign In to Sync Progress
          </button>
        )}
      </div>

      {/* Course Selector Tabs */}
      <div
        role="tablist"
        aria-label="Select training course"
        className="flex items-center gap-2 overflow-x-auto pb-2 mb-6"
      >
        {COURSES.map((c) => {
          const isSelected = c.id === course.id;
          const doneCount = c.modules.filter((m) => getModuleStatus(m.id).completed).length;
          return (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setSelectedCourseId(c.id);
                setSelectedModuleId(c.modules[0].id);
                setIssuedCertBanner(null);
              }}
              className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
                isSelected
                  ? 'border-[#171514] bg-[#171514] text-white'
                  : 'border-[#e6e0d8] bg-white text-[#3f3b37] hover:bg-[#faf8f5]'
              }`}
            >
              <span>{c.shortTitle}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  isSelected ? 'text-[#f3b699]' : 'text-[#8c867f]'
                }`}
              >
                {doneCount}/{c.modules.length}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT RAIL: Module Syllabus */}
        <aside className="lg:col-span-4 border border-[#e6e0d8] rounded-2xl bg-[#faf8f5] p-5 space-y-5">
          <div>
            <p className="font-mono text-xs text-[#b84316]">{course.code}</p>
            <h2 className="font-display text-xl font-semibold text-[#171514] mt-0.5">
              {course.title}
            </h2>
            <p className="text-xs text-[#6b6661] mt-1">{course.frameworkRef}</p>

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-[#55504b] mb-1.5">
                <span>Course Completion</span>
                <span className="font-mono font-medium text-[#171514] tabular-nums">
                  {completedInCourse}/{course.modules.length} modules
                </span>
              </div>
              <div className="h-2 bg-[#e6e0d8] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#b84316] transition-all duration-200"
                  style={{
                    width: `${Math.round((completedInCourse / course.modules.length) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="divide-y divide-[#e6e0d8] border-t border-[#e6e0d8]">
            {course.modules.map((mod) => {
              const status = getModuleStatus(mod.id);
              const isSelected = mod.id === currentModule.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setSelectedModuleId(mod.id)}
                  className={`w-full py-3.5 px-2.5 text-left transition-colors flex items-start gap-3 ${
                    isSelected ? 'bg-white rounded-lg my-1 shadow-xs' : 'hover:bg-white/60'
                  }`}
                >
                  {status.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-[#a39d96] mt-0.5 shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium leading-snug ${
                        isSelected ? 'text-[#b84316]' : 'text-[#171514]'
                      }`}
                    >
                      {mod.order}. {mod.title}
                    </p>
                    <p className="text-xs text-[#6b6661] mt-1 tabular-nums">
                      {formatClock(mod.durationSeconds)} ·{' '}
                      {status.completed
                        ? `Passed (${status.quizScore}%)`
                        : status.watchedSeconds > 0
                          ? `Watched ${Math.round((status.watchedSeconds / mod.durationSeconds) * 100)}%`
                          : 'Not started'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#e6e0d8]">
            {issuedCertBanner ? (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  Certificate Issued ({issuedCertBanner.certificateNumber})
                </p>
                <button
                  type="button"
                  onClick={onOpenCertifications}
                  className="w-full px-4 py-2 bg-[#171514] text-white text-xs font-medium rounded-lg hover:bg-[#b84316] transition-colors"
                >
                  Open in Certification Tracker
                </button>
              </div>
            ) : allModulesDone ? (
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-emerald-800">
                  All video assessments completed for {course.shortTitle}.
                </p>
                <button
                  type="button"
                  disabled={issuingCert}
                  onClick={handleIssueCourseCert}
                  className="w-full px-4 py-2.5 bg-[#b84316] hover:bg-[#9a3510] text-white text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Award className="w-4 h-4" />
                  {issuingCert
                    ? 'Issuing Certificate...'
                    : user
                      ? alreadyCertified
                        ? 'Issue Updated Certificate'
                        : 'Issue Course Certificate'
                      : 'Sign In to Claim Certificate'}
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 text-xs text-[#55504b]">
                <span>Need hands-on practical assessment?</span>
                <button
                  type="button"
                  onClick={() => onBookCourse(course.id)}
                  className="font-semibold text-[#b84316] hover:underline whitespace-nowrap shrink-0"
                >
                  Book Practical →
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* MAIN STAGE: Video Player + Quiz */}
        <div className="lg:col-span-8 space-y-8">
          <div className="border border-[#e6e0d8] rounded-2xl overflow-hidden bg-[#171514]">
            <div className="relative aspect-video bg-[#171514] overflow-hidden">
              <ResilientImage
                src={course.imageUrl}
                alt={course.imageAlt}
                fallbackTitle={currentModule.title}
                className={`w-full h-full object-cover transition-transform duration-700 ${
                  isPlaying ? 'scale-105' : 'scale-100'
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#171514]/92 via-[#171514]/35 to-[#171514]/25 flex flex-col justify-between p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="text-white">
                    <p className="font-mono text-xs text-[#f3b699]">
                      Module 0{currentModule.order} · {course.code}
                    </p>
                    <h3 className="font-display text-base sm:text-xl font-semibold text-white mt-0.5">
                      {activeScene.heading}
                    </h3>
                  </div>
                  <span className="font-mono text-xs text-[#e5dfd7] tabular-nums shrink-0">
                    {formatClock(currentTime)} / {formatClock(currentModule.durationSeconds)}
                  </span>
                </div>

                {!isPlaying && (
                  <button
                    type="button"
                    aria-label="Play clinical video module"
                    onClick={handleTogglePlay}
                    className="self-center w-16 h-16 rounded-full bg-[#b84316]/95 hover:bg-[#9a3510] text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <Play className="w-7 h-7 ml-0.5" />
                  </button>
                )}

                {showCaptions && (
                  <div className="space-y-1.5 max-w-2xl">
                    <p className="text-sm sm:text-base text-white font-medium leading-snug">
                      {activeScene.caption}
                    </p>
                    <p className="text-xs text-[#f3b699]">
                      Clinical standard: {activeScene.clinicalCheck}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="px-4 sm:px-5 py-3.5 bg-[#171514] text-white space-y-3">
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  aria-label="Video module timeline"
                  min={0}
                  max={currentModule.durationSeconds}
                  value={Math.min(currentTime, currentModule.durationSeconds)}
                  onChange={(e) => setCurrentTime(Number(e.target.value))}
                  onMouseUp={() => void persistWatchPosition(currentTimeRef.current)}
                  onTouchEnd={() => void persistWatchPosition(currentTimeRef.current)}
                  className="w-full accent-[#b84316] cursor-pointer h-1.5"
                />
                <span className="font-mono text-xs text-[#a39d96] tabular-nums w-10 text-right">
                  {progressPct}%
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#b84316] hover:bg-[#9a3510] text-white text-xs font-medium rounded-md transition-colors"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentTime(0);
                    }}
                    aria-label="Restart video module"
                    className="p-1.5 text-[#c8c2bc] hover:text-white rounded-md hover:bg-white/10 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPlaybackSpeed((s) => (s === 1 ? 1.5 : s === 1.5 ? 2 : 1))
                    }
                    className="px-2.5 py-1.5 text-xs font-mono text-[#e5dfd7] hover:bg-white/10 rounded-md tabular-nums"
                  >
                    {playbackSpeed}x
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCaptions((prev) => !prev)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-md transition-colors ${
                      showCaptions
                        ? 'bg-white/12 text-[#f3b699]'
                        : 'text-[#a39d96] hover:text-white'
                    }`}
                  >
                    <Subtitles className="w-3.5 h-3.5" />
                    Captions
                  </button>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {currentModule.scenes.map((scene, idx) => (
                    <button
                      key={scene.heading}
                      type="button"
                      onClick={() => {
                        setCurrentTime(scene.timestampSec);
                        void persistWatchPosition(scene.timestampSec);
                      }}
                      className={`px-2.5 py-1 text-[11px] font-mono rounded transition-colors whitespace-nowrap ${
                        activeScene.heading === scene.heading
                          ? 'bg-white/20 text-white'
                          : 'text-[#a39d96] hover:text-white hover:bg-white/10'
                      }`}
                    >
                      Ch {idx + 1} · {formatClock(scene.timestampSec)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="border border-[#e6e0d8] rounded-2xl p-6 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#eee9e2]">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#171514]">
                  {currentModule.title}
                </h2>
                <p className="text-xs text-[#6b6661] mt-1">
                  Lead Educator:{' '}
                  <span className="text-[#171514] font-medium">{currentModule.instructor}</span> ·{' '}
                  {currentModule.instructorCredentials}
                </p>
              </div>
              {currentModStatus.completed && (
                <span className="text-xs font-medium text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  Module Completed
                </span>
              )}
            </div>

            <p className="text-sm text-[#55504b] leading-relaxed mt-4">
              {currentModule.summary}
            </p>

            <h3 className="text-xs font-semibold text-[#171514] mt-5 mb-2.5">
              Key UK Clinical Practice Points
            </h3>
            <ul className="space-y-2">
              {currentModule.learningPoints.map((pt) => (
                <li key={pt} className="text-sm text-[#3f3b37] flex items-start gap-2.5">
                  <span className="text-[#b84316] font-semibold">—</span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-[#e6e0d8] rounded-2xl p-6 bg-white">
            <div className="pb-4 border-b border-[#eee9e2]">
              <h3 className="font-display text-xl font-semibold text-[#171514]">
                Clinical Competency Check
              </h3>
              <p className="text-xs text-[#55504b] mt-0.5">
                Score 80% or higher to mark this module complete and unlock your course certificate.
              </p>
            </div>

            <div className="mt-5 space-y-6">
              {currentModule.quiz.map((q, qIdx) => {
                const chosen = selectedAnswers[q.id];
                return (
                  <div key={q.id} className="space-y-2.5">
                    <p className="text-sm font-medium text-[#171514]">
                      {qIdx + 1}. {q.prompt}
                    </p>
                    <div className="space-y-2">
                      {q.options.map((opt, oIdx) => {
                        const isPicked = chosen === oIdx;
                        const isCorrect = oIdx === q.correctIndex;
                        let borderClass = 'border-[#e6e0d8] hover:bg-[#faf8f5] text-[#3f3b37]';
                        if (quizSubmitted) {
                          if (isCorrect) {
                            borderClass =
                              'border-emerald-600 bg-emerald-50/70 text-emerald-950 font-medium';
                          } else if (isPicked && !isCorrect) {
                            borderClass = 'border-red-500 bg-red-50/70 text-red-900';
                          }
                        } else if (isPicked) {
                          borderClass = 'border-[#b84316] bg-[#fdf4f0] text-[#7c290c] font-medium';
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setQuizSubmitted(false);
                              setSelectedAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                            }}
                            className={`w-full text-left px-4 py-2.5 text-sm border rounded-lg transition-colors ${borderClass}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && (
                      <p className="text-xs text-[#55504b] bg-[#faf8f5] border border-[#e6e0d8] rounded-lg px-3.5 py-2">
                        {q.rationale}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 pt-5 border-t border-[#eee9e2] flex flex-wrap items-center justify-between gap-4">
              {quizSubmitted ? (
                <div className="text-sm">
                  {currentModStatus.completed ? (
                    <span className="font-semibold text-emerald-700">
                      Passed ({currentModStatus.quizScore}%) — Module completion recorded.
                    </span>
                  ) : (
                    <span className="font-semibold text-amber-700">
                      Review the clinical rationales above and retry to reach 80%.
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-xs text-[#6b6661]">
                  Answered {Object.keys(selectedAnswers).length} of {currentModule.quiz.length}{' '}
                  questions
                </span>
              )}

              <button
                type="button"
                disabled={
                  savingQuiz ||
                  Object.keys(selectedAnswers).length < currentModule.quiz.length
                }
                onClick={handleSubmitQuiz}
                className="px-5 py-2.5 bg-[#b84316] hover:bg-[#9a3510] disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {savingQuiz ? 'Recording Score...' : 'Submit Competency Check'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
