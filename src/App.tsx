import { useState } from 'react';
import { AppSection, CourseId } from './types/training';
import { useTrainingStore } from './hooks/useTrainingStore';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TopBar } from './components/TopBar';
import { OverviewSection } from './components/OverviewSection';
import { BookingPortal } from './components/BookingPortal';
import { VideoModulesStudio } from './components/VideoModulesStudio';
import { CertificationTracker } from './components/CertificationTracker';
import { ProfileModal } from './components/ProfileModal';

function AlbionCareApp() {
  const store = useTrainingStore();
  const [activeSection, setActiveSection] = useState<AppSection>('overview');
  const [selectedCourseId, setSelectedCourseId] = useState<CourseId>('manual-handling');
  const [profileOpen, setProfileOpen] = useState(false);

  const navigateTo = (section: AppSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookCourse = (courseId: CourseId) => {
    setSelectedCourseId(courseId);
    navigateTo('booking');
  };

  const handleOpenModules = (courseId: CourseId) => {
    setSelectedCourseId(courseId);
    navigateTo('modules');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <TopBar
        activeSection={activeSection}
        onNavigate={navigateTo}
        user={store.user}
        authLoading={store.authLoading}
        onSignIn={store.signIn}
        onSignOut={store.signOut}
        onOpenProfile={() => setProfileOpen(true)}
      />

      {store.authError && (
        <div
          role="alert"
          className="bg-red-50 border-b border-red-200 px-4 py-2.5 text-center text-xs font-medium text-red-800"
        >
          {store.authError}
        </div>
      )}

      <main className="flex-1">
        {activeSection === 'overview' && (
          <OverviewSection
            user={store.user}
            onSignIn={store.signIn}
            onBookCourse={handleBookCourse}
            onOpenModules={handleOpenModules}
            onOpenCertifications={() => navigateTo('certifications')}
            onSubmitEnquiry={store.submitCorporateEnquiry}
          />
        )}

        {activeSection === 'booking' && (
          <BookingPortal
            user={store.user}
            profile={store.profile}
            initialCourseId={selectedCourseId}
            bookings={store.bookings}
            loading={store.dataLoading}
            onSignIn={store.signIn}
            onCreateBooking={store.createBooking}
            onRescheduleBooking={store.rescheduleBooking}
            onUpdateBookingStatus={store.updateBookingStatus}
            onIssueCertificate={store.issueCertificate}
            onOpenCertifications={() => navigateTo('certifications')}
          />
        )}

        {activeSection === 'modules' && (
          <VideoModulesStudio
            user={store.user}
            profile={store.profile}
            initialCourseId={selectedCourseId}
            progressMap={store.progressMap}
            certifications={store.certifications}
            onSignIn={store.signIn}
            onSaveProgress={store.saveModuleProgress}
            onIssueCertificate={store.issueCertificate}
            onOpenCertifications={() => navigateTo('certifications')}
            onBookCourse={handleBookCourse}
          />
        )}

        {activeSection === 'certifications' && (
          <CertificationTracker
            user={store.user}
            profile={store.profile}
            certifications={store.certifications}
            loading={store.dataLoading}
            onSignIn={store.signIn}
            onIssueCertificate={store.issueCertificate}
            onRenewCertificate={store.renewCertificate}
            onArchiveCertificate={store.archiveCertificate}
            onSeedSamplePortfolio={store.seedSamplePortfolio}
            onBookCourse={handleBookCourse}
            onOpenModules={handleOpenModules}
            onOpenProfile={() => setProfileOpen(true)}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#e6e0d8] bg-[#faf8f5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <img
              src="/assets/aistudio/image_3ac74c9c.png"
              alt="Peak Learning Hub"
              className="h-11 w-auto object-contain mix-blend-multiply self-start"
            />
            <div className="sm:border-l sm:border-[#ded7ce] sm:pl-4">
              <p className="text-xs font-medium text-[#171514]">
                Empowering by Elevating and Excelling
              </p>
              <p className="text-xs text-[#6b6661] mt-0.5">
                UK Practical, Live Virtual &amp; Online Healthcare Training
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#55504b]">
            <button
              type="button"
              onClick={() => navigateTo('overview')}
              className="hover:text-[#171514] transition-colors"
            >
              Courses
            </button>
            <button
              type="button"
              onClick={() => navigateTo('booking')}
              className="hover:text-[#171514] transition-colors"
            >
              Book Training
            </button>
            <button
              type="button"
              onClick={() => navigateTo('modules')}
              className="hover:text-[#171514] transition-colors"
            >
              Video Modules
            </button>
            <button
              type="button"
              onClick={() => navigateTo('certifications')}
              className="hover:text-[#171514] transition-colors"
            >
              Certifications
            </button>
            <span className="text-[#8c867f]">
              © {new Date().getFullYear()} Peak Learning Hub
            </span>
          </div>
        </div>
      </footer>

      <ProfileModal
        open={profileOpen}
        user={store.user}
        profile={store.profile}
        onClose={() => setProfileOpen(false)}
        onSave={store.saveProfile}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AlbionCareApp />
    </ErrorBoundary>
  );
}
