import { ArrowRight } from 'lucide-react';
import { ClinicImage } from '../components/ClinicImage';
import { GoogleReviewsSection } from '../components/GoogleReviewsSection';
import { CLINIC_IMAGES, CLINIC_INFO } from '../data/clinicData';
import type { PageRoute } from '../types';

interface HomePageProps {
  onNavigate: (route: PageRoute) => void;
  appointmentCount: number;
  reportCount: number;
}

const GATEWAY_PAGES: {
  title: string;
  eyebrow: string;
  description: string;
  action: string;
  route: PageRoute;
  image: string;
  alt: string;
  cropFix?: boolean;
}[] = [
  {
    title: 'Hospital & Facilities',
    eyebrow: 'Tour the clinic',
    description:
      'Walk through our reception hall, consultation room, sterile operation theatre, labor suite, neonatal warmer, and recovery wards.',
    action: 'Explore Hospital',
    route: '/hospital',
    image: CLINIC_IMAGES.reception,
    alt: 'Gynae Care reception and waiting lobby',
  },
  {
    title: 'Gynecology & Maternity Services',
    eyebrow: 'Clinical care',
    description:
      'Antenatal checkups, normal delivery, cesarean surgery, PCOS management, infertility counseling, and in-office ultrasound scans.',
    action: 'View Services',
    route: '/services',
    image: CLINIC_IMAGES.consult,
    alt: 'Dr. Amna Zaigham consultation desk and ultrasound equipment',
  },
  {
    title: 'Online Video Consultation',
    eyebrow: 'Remote care',
    description:
      'Check your camera and microphone, prepare your symptoms and uploaded reports, and connect smoothly with Dr. Amna Zaigham from home.',
    action: 'Open Video Room',
    route: '/consultation',
    image: CLINIC_IMAGES.privateSuite,
    alt: 'Calm maternity recovery suite at Gynae Care',
  },
  {
    title: 'Medical Reports Vault',
    eyebrow: 'Digital records',
    description:
      'Upload ultrasound images, blood tests, hormone panels, and prescriptions before your visit so everything is ready in one place.',
    action: 'Manage Reports',
    route: '/reports',
    image: CLINIC_IMAGES.deliveryRoom,
    alt: 'Clean examination and delivery room',
  },
];

export function HomePage({ onNavigate, appointmentCount, reportCount }: HomePageProps) {
  return (
    <div className="page-transition">
      {/* Hero Section with attached doctor photo spanning behind the headline & buttons */}
      <section className="relative w-full overflow-hidden border-b border-neutral-200/80 bg-[#F4F8FC]">
        <img
          src={CLINIC_IMAGES.doctorLabBanner}
          alt="Doctor conducting clinical diagnostics at Gynae Care"
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-[76%_20%] md:object-[72%_18%]"
        />
        {/* Soft left scrim ensuring high text legibility while keeping the doctor & microscope crystal clear */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-white/10 lg:from-white/90 lg:via-white/55 lg:to-transparent"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-5 md:px-8 py-14 md:py-20 lg:py-24">
          <div className="max-w-xl lg:max-w-[580px]">
            <p className="text-sm text-neutral-600 mb-4 font-medium">
              {CLINIC_INFO.addressLine1} · Faisalabad
            </p>
            <h1 className="font-display font-semibold text-neutral-900 tracking-tight leading-[1.08] text-[clamp(2.25rem,4.4vw,3.75rem)] [text-wrap:balance]">
              Compassionate women’s healthcare with{' '}
              <span className="text-rose-900">Dr. Amna Zaigham</span>
            </h1>
            <p className="mt-6 text-base md:text-lg text-neutral-700 leading-relaxed max-w-xl">
              Complete gynecology, maternity care, safe deliveries, and private online video consultations under one roof—built around calm listening and medical clarity.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/appointments')}
                className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-900/50 focus-visible:ring-offset-2"
              >
                Book Appointment
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/consultation')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-neutral-800 hover:text-rose-900 border border-neutral-300 hover:border-rose-900/40 bg-white/95 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                Start Video Consult
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {(appointmentCount > 0 || reportCount > 0) && (
              <div className="mt-7 pt-5 border-t border-neutral-300/70 flex flex-wrap items-center gap-6 text-sm text-neutral-700">
                {appointmentCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onNavigate('/appointments')}
                    className="hover:text-rose-900 transition-colors cursor-pointer tabular-nums"
                  >
                    <span className="font-semibold text-neutral-900">{appointmentCount}</span> saved{' '}
                    {appointmentCount === 1 ? 'appointment' : 'appointments'}
                  </button>
                )}
                {reportCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onNavigate('/reports')}
                    className="hover:text-rose-900 transition-colors cursor-pointer tabular-nums"
                  >
                    <span className="font-semibold text-neutral-900">{reportCount}</span> uploaded{' '}
                    {reportCount === 1 ? 'report' : 'reports'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Full-width 4-column clinic strip + Inside Gynae Care Hospital gallery row */}
      <section className="max-w-6xl mx-auto px-5 md:px-8 pt-10 md:pt-12 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="text-xs font-medium text-neutral-500">Morning Clinic</p>
            <p className="mt-1 text-base font-semibold text-neutral-900 tabular-nums">{CLINIC_INFO.morningHours}</p>
            <p className="mt-0.5 text-xs text-neutral-500">{CLINIC_INFO.days}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-neutral-500">Evening Clinic</p>
            <p className="mt-1 text-base font-semibold text-neutral-900 tabular-nums">{CLINIC_INFO.eveningHours}</p>
            <p className="mt-0.5 text-xs text-neutral-500">{CLINIC_INFO.days}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-neutral-500">Direct Clinic Line</p>
            <a
              href={`tel:${CLINIC_INFO.phoneIntl}`}
              className="mt-1 block text-base font-semibold text-rose-900 hover:underline tabular-nums"
            >
              {CLINIC_INFO.phoneDisplay}
            </a>
            <a
              href={`${CLINIC_INFO.whatsappBase}?text=${encodeURIComponent('Assalam-o-Alaikum, I would like to book an appointment with Dr. Amna Zaigham.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-0.5 inline-block text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              Chat on WhatsApp →
            </a>
          </div>
          <div>
            <p className="text-xs font-medium text-neutral-500">Maternity Emergency</p>
            <p className="mt-1 text-base font-semibold text-neutral-900">24 Hours Open</p>
            <p className="mt-0.5 text-xs text-neutral-500">Labor, delivery &amp; inpatient care</p>
          </div>
        </div>

        {/* Inside Gynae Care Hospital 4-photo preview strip including building exterior */}
        <div className="mt-10 pt-8 border-t border-neutral-200/80">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-medium text-neutral-700">
              Inside Gynae Care Hospital
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/hospital')}
              className="inline-flex items-center gap-1 text-xs font-medium text-rose-900 hover:underline cursor-pointer"
            >
              View all 10 photos
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                src: CLINIC_IMAGES.exterior,
                alt: 'Gynae Care by Dr. Amna Zaigham hospital building',
                label: 'Hospital Building',
                cls: 'object-top',
              },
              {
                src: CLINIC_IMAGES.reception,
                alt: 'Gynae Care reception lobby',
                label: 'Reception Hall',
              },
              {
                src: CLINIC_IMAGES.operationTheatre,
                alt: 'Gynae Care operation theatre',
                label: 'Operation Theatre',
              },
              {
                src: CLINIC_IMAGES.consult,
                alt: 'Dr. Amna Zaigham consultation room',
                label: 'Consultation Room',
              },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate('/hospital')}
                className="group text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-900/40 rounded-lg"
              >
                <ClinicImage
                  src={item.src}
                  alt={item.alt}
                  containerClassName="rounded-lg border border-neutral-200/80 aspect-[4/3] w-full"
                  className={`group-hover:scale-[1.04] ${item.cls ?? ''}`}
                />
                <span className="mt-1.5 block text-xs font-medium text-neutral-700 group-hover:text-rose-900 truncate transition-colors">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Dedicated Pages Navigation Cards */}
      <section className="max-w-6xl mx-auto px-5 md:px-8 py-12 md:py-16 border-t border-neutral-200/80">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-sm text-neutral-500">Explore every department</p>
            <h2 className="mt-1 font-display text-3xl md:text-4xl font-semibold tracking-tight text-neutral-900 [text-wrap:balance]">
              Focused pages for every patient need
            </h2>
          </div>
          <p className="text-sm text-neutral-600 max-w-sm">
            Open any section directly for full details, room photography, scheduling, or digital report uploads.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {GATEWAY_PAGES.map((card) => (
            <button
              key={card.route}
              type="button"
              onClick={() => onNavigate(card.route)}
              className="group text-left bg-white border border-neutral-200/90 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:border-neutral-300 hover:shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-900/40"
            >
              <ClinicImage
                src={card.image}
                alt={card.alt}
                cropFix={card.cropFix}
                containerClassName="aspect-[16/10] w-full"
                className="group-hover:scale-[1.03]"
              />
              <div className="p-6 md:p-7 flex flex-col flex-1">
                <p className="text-xs text-neutral-500">{card.eyebrow}</p>
                <h3 className="mt-1.5 font-display text-xl md:text-2xl font-semibold text-neutral-900 tracking-tight">
                  {card.title}
                </h3>
                <p className="mt-2.5 text-sm text-neutral-600 leading-relaxed flex-1">
                  {card.description}
                </p>
                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-rose-900">
                  <span>{card.action}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* About Hospital & Doctor */}
      <section className="max-w-6xl mx-auto px-5 md:px-8 py-12 md:py-16 border-t border-neutral-200/80">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6">
            <ClinicImage
              src={CLINIC_IMAGES.inpatientWard}
              alt="Clean inpatient care ward at Gynae Care hospital"
              cropFix
              containerClassName="rounded-xl border border-neutral-200/80 aspect-[4/3] lg:aspect-auto lg:h-full w-full"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5 lg:pl-4">
            <p className="text-sm text-neutral-500">Main Bazar, Abdullahpur · Faisalabad</p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-neutral-900 [text-wrap:balance]">
              Modern inpatient care designed around privacy and calm recovery
            </h2>
            <p className="text-base text-neutral-600 leading-relaxed">
              From your first prenatal consultation to safe delivery and postnatal recovery, Gynae Care combines personal attention from {CLINIC_INFO.doctorName} with clean surgical facilities, neonatal warming support, and quiet recovery rooms for mothers and families.
            </p>
            <div className="pt-2 grid grid-cols-2 gap-6 border-t border-neutral-200/80">
              <div>
                <p className="font-display text-2xl font-semibold text-neutral-900 tabular-nums">10 Rooms</p>
                <p className="text-xs text-neutral-500 mt-0.5">Documented clinic &amp; hospital spaces</p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-neutral-900">In-Clinic + Online</p>
                <p className="text-xs text-neutral-500 mt-0.5">Flexible consultations &amp; report reviews</p>
              </div>
            </div>
            <div className="pt-2 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/hospital')}
                className="inline-flex items-center gap-2 text-sm font-medium text-rose-900 hover:underline cursor-pointer"
              >
                Take the hospital photo tour
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-flex items-center gap-2 text-sm font-medium text-neutral-700 hover:text-neutral-950 cursor-pointer"
              >
                Get clinic directions
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Google Patient Reviews & Clinic Location Map */}
      <section
        id="reviews-section"
        className="scroll-mt-20 max-w-6xl mx-auto px-5 md:px-8 py-10 md:py-14 border-t border-neutral-200/80"
      >
        <GoogleReviewsSection includeMap />
      </section>
    </div>
  );
}
