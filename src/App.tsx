import { useCallback, useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import { ClinicPlaceProvider } from './context/ClinicPlaceContext';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { HospitalPage } from './pages/HospitalPage';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { ConsultationPage } from './pages/ConsultationPage';
import { ReportsPage } from './pages/ReportsPage';
import { ContactPage } from './pages/ContactPage';
import type {
  Appointment,
  ConsultationNote,
  ContactInquiry,
  MedicalReport,
  PageRoute,
  VisitType,
} from './types';
import {
  loadAppointments,
  loadConsultations,
  loadInquiries,
  loadReports,
  saveAppointments,
  saveConsultations,
  saveInquiries,
  saveReports,
} from './utils/storage';

const VALID_ROUTES: PageRoute[] = [
  '/',
  '/services',
  '/hospital',
  '/appointments',
  '/consultation',
  '/reports',
  '/contact',
];

function getRouteFromHash(): PageRoute {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  if (VALID_ROUTES.includes(raw as PageRoute)) {
    return raw as PageRoute;
  }
  return '/';
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(getRouteFromHash);
  const [appointments, setAppointments] = useState<Appointment[]>(() => loadAppointments());
  const [reports, setReports] = useState<MedicalReport[]>(() => loadReports());
  const [consultations, setConsultations] = useState<ConsultationNote[]>(() => loadConsultations());
  const [inquiries, setInquiries] = useState<ContactInquiry[]>(() => loadInquiries());

  const [preselectedServiceId, setPreselectedServiceId] = useState<string | undefined>(undefined);
  const [preselectedVisitType, setPreselectedVisitType] = useState<VisitType | undefined>(undefined);
  const [activeVideoAppointment, setActiveVideoAppointment] = useState<Appointment | null>(null);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(getRouteFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextRoute: PageRoute) => {
    if (window.location.hash !== `#${nextRoute}`) {
      window.location.hash = nextRoute;
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleOpenReviews = useCallback(() => {
    const scrollToReviews = () => {
      const el = document.getElementById('reviews-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    if (route === '/') {
      scrollToReviews();
    } else {
      if (window.location.hash !== '#/') {
        window.location.hash = '/';
      }
      setRoute('/');
      window.setTimeout(scrollToReviews, 80);
    }
  }, [route]);

  const handleBookService = useCallback(
    (serviceId: string, visitType: VisitType = 'clinic') => {
      setPreselectedServiceId(serviceId);
      setPreselectedVisitType(visitType);
      navigate('/appointments');
    },
    [navigate]
  );

  const handleAddAppointment = useCallback(
    (apt: Appointment) => {
      const next = [apt, ...appointments];
      const res = saveAppointments(next);
      if (res.ok) setAppointments(next);
      return res;
    },
    [appointments]
  );

  const handleUpdateAppointmentStatus = useCallback(
    (id: string, status: Appointment['status']) => {
      const next = appointments.map((a) => (a.id === id ? { ...a, status } : a));
      saveAppointments(next);
      setAppointments(next);
    },
    [appointments]
  );

  const handleDeleteAppointment = useCallback(
    (id: string) => {
      const next = appointments.filter((a) => a.id !== id);
      saveAppointments(next);
      setAppointments(next);
      if (activeVideoAppointment?.id === id) setActiveVideoAppointment(null);
    },
    [appointments, activeVideoAppointment]
  );

  const handleAddReport = useCallback(
    (rep: MedicalReport) => {
      const next = [rep, ...reports];
      const res = saveReports(next);
      if (res.ok) setReports(next);
      return res;
    },
    [reports]
  );

  const handleDeleteReport = useCallback(
    (id: string) => {
      const next = reports.filter((r) => r.id !== id);
      saveReports(next);
      setReports(next);
    },
    [reports]
  );

  const handleSaveConsultation = useCallback(
    (note: ConsultationNote) => {
      const next = [note, ...consultations];
      saveConsultations(next);
      setConsultations(next);
    },
    [consultations]
  );

  const handleAddInquiry = useCallback(
    (inq: ContactInquiry) => {
      const next = [inq, ...inquiries];
      saveInquiries(next);
      setInquiries(next);
    },
    [inquiries]
  );

  const handleJoinVideo = useCallback(
    (apt: Appointment) => {
      setActiveVideoAppointment(apt);
      navigate('/consultation');
    },
    [navigate]
  );

  return (
    <ClinicPlaceProvider>
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <Layout activeRoute={route} onNavigate={navigate} onOpenReviews={handleOpenReviews}>
        {route === '/' && (
          <HomePage
            onNavigate={navigate}
            appointmentCount={appointments.length}
            reportCount={reports.length}
          />
        )}
        {route === '/services' && <ServicesPage onBookService={handleBookService} />}
        {route === '/hospital' && <HospitalPage onNavigate={navigate} />}
        {route === '/appointments' && (
          <AppointmentsPage
            appointments={appointments}
            reports={reports}
            preselectedServiceId={preselectedServiceId}
            preselectedVisitType={preselectedVisitType}
            onAddAppointment={handleAddAppointment}
            onUpdateStatus={handleUpdateAppointmentStatus}
            onDeleteAppointment={handleDeleteAppointment}
            onNavigate={navigate}
            onJoinVideo={handleJoinVideo}
          />
        )}
        {route === '/consultation' && (
          <ConsultationPage
            appointments={appointments}
            reports={reports}
            consultations={consultations}
            activeAppointment={activeVideoAppointment}
            onSelectAppointment={setActiveVideoAppointment}
            onSaveConsultation={handleSaveConsultation}
            onNavigate={navigate}
          />
        )}
        {route === '/reports' && (
          <ReportsPage
            reports={reports}
            onAddReport={handleAddReport}
            onDeleteReport={handleDeleteReport}
            onNavigate={navigate}
          />
        )}
        {route === '/contact' && (
          <ContactPage onAddInquiry={handleAddInquiry} onNavigate={navigate} />
        )}
      </Layout>
    </ClinicPlaceProvider>
  );
}
