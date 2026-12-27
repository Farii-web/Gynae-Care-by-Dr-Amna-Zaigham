import { useState, type ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import { CLINIC_IMAGES, CLINIC_INFO } from '../data/clinicData';
import type { PageRoute } from '../types';

interface LayoutProps {
  activeRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  onOpenReviews?: () => void;
  children: ReactNode;
}

const NAV_ITEMS: { label: string; route: PageRoute }[] = [
  { label: 'Home', route: '/' },
  { label: 'Services', route: '/services' },
  { label: 'Hospital', route: '/hospital' },
  { label: 'Video Consult', route: '/consultation' },
  { label: 'Reports', route: '/reports' },
  { label: 'Contact', route: '/contact' },
];

const WHATSAPP_URL = `${CLINIC_INFO.whatsappBase}?text=${encodeURIComponent(
  'Assalam-o-Alaikum, I would like to book an appointment or ask a question at Gynae Care by Dr. Amna Zaigham.'
)}`;

function WhatsAppIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.82 14.01c-.24.68-1.42 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.2-1.18-1.57-1.18-2.99 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.2-.15.31-.29.48-.15.17-.31.38-.44.51-.14.15-.3.31-.13.6.17.29.75 1.24 1.62 2.01 1.11.99 2.05 1.3 2.34 1.44.29.15.46.12.63-.07.17-.19.73-.85.92-1.14.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.08.12.08.7-.16 1.38z" />
    </svg>
  );
}

export function Layout({ activeRoute, onNavigate, onOpenReviews, children }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLink = (route: PageRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  const handleReviewsClick = () => {
    setMobileMenuOpen(false);
    if (onOpenReviews) {
      onOpenReviews();
    } else {
      onNavigate('/');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFB] text-neutral-900">
      {/* Top Bar Contract: exactly 3 zones separated by gap-8 with soft rose tint & medical motifs */}
      <header className="sticky top-0 z-40 overflow-hidden bg-gradient-to-r from-[#F6D9E0] via-[#FCEEF2] to-[#F3CFD9] border-b border-rose-900/15 shadow-xs">
        {/* Visible subtle medical line-art accents behind the navbar */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 64"
          preserveAspectRatio="none"
          fill="none"
          className="absolute inset-0 w-full h-full text-rose-900/15 pointer-events-none select-none"
        >
          {/* Delicate ECG heartbeat line */}
          <path
            d="M0 54H310L322 54L330 42L339 60L349 34L358 58L366 54H710L722 54L730 42L739 60L749 34L758 58L766 54H1110L1122 54L1130 42L1139 60L1149 34L1158 58L1166 54H1440"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {/* Subtle medical cross & stethoscope accents on header edges */}
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          fill="none"
          className="hidden md:block absolute right-3 top-1 w-14 h-14 text-rose-900/[0.12] pointer-events-none select-none"
        >
          <path d="M24 10H40V24H54V40H40V54H24V40H10V24H24V10Z" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round" />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          fill="none"
          className="hidden lg:block absolute left-3 top-1.5 w-12 h-12 text-rose-900/[0.12] pointer-events-none select-none"
        >
          <path d="M20 8V26C20 34 26 40 34 40C42 40 48 34 48 26V8" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M34 40V47C34 53 39 57 45 57C50 57 54 53 54 48V38" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="54" cy="33" r="4.5" stroke="currentColor" strokeWidth="2.5" />
        </svg>

        <div className="relative z-10 max-w-6xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Designer Gynae Care Brand Mark with open stethoscope + heartbeat */}
          <button
            type="button"
            onClick={() => handleLink('/')}
            className="group inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-900/40 rounded-md py-1"
          >
            <img
              src={CLINIC_IMAGES.logoEmblem}
              alt="Stethoscope with heartbeat pulse"
              referrerPolicy="no-referrer"
              className="w-11 h-11 md:w-12 md:h-12 object-contain mix-blend-multiply shrink-0 transition-transform duration-200 group-hover:scale-105"
            />
            <span className="flex flex-col items-start">
              <span className="font-display text-[23px] md:text-[26px] font-semibold tracking-[-0.025em] leading-none flex items-baseline gap-1.5">
                <span className="text-neutral-900">Gynae</span>
                <span className="italic font-semibold bg-gradient-to-r from-rose-900 via-rose-800 to-amber-700 bg-clip-text text-transparent pr-0.5">
                  Care
                </span>
              </span>
              <svg
                viewBox="0 0 132 8"
                fill="none"
                aria-hidden="true"
                className="w-[118px] md:w-[130px] h-2 mt-0.5 text-rose-900/70"
              >
                <path
                  d="M1 4H56M76 4H131"
                  stroke="currentColor"
                  strokeWidth="0.9"
                  strokeLinecap="round"
                  strokeOpacity="0.65"
                />
                <path
                  d="M66 1L69.2 4L66 7L62.8 4L66 1Z"
                  fill="#B45309"
                  fillOpacity="0.75"
                />
              </svg>
            </span>
          </button>

          {/* Zone 2: Clean single-line text nav links including Home & Reviews */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-5 text-sm font-medium text-neutral-600"
          >
            {NAV_ITEMS.slice(0, 5).map((item) => {
              const isActive = activeRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleLink(item.route)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-900/40 rounded-sm ${
                    isActive
                      ? 'text-rose-900'
                      : 'text-neutral-600 hover:text-neutral-950'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[2px] h-[1.5px] bg-rose-900"
                    />
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleReviewsClick}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer text-neutral-600 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-900/40 rounded-sm"
            >
              Reviews
            </button>
            <button
              type="button"
              onClick={() => handleLink('/contact')}
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-900/40 rounded-sm ${
                activeRoute === '/contact'
                  ? 'text-rose-900'
                  : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              Contact
              {activeRoute === '/contact' && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[2px] h-[1.5px] bg-rose-900"
                />
              )}
            </button>
          </nav>

          {/* Zone 3: 1 primary action (desktop) + mobile menu toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleLink('/appointments')}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-900/50 focus-visible:ring-offset-2"
            >
              Book Appointment
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="relative z-10 lg:hidden border-t border-rose-900/15 bg-[#FCEEF2] px-5 py-4 space-y-1"
          >
            {NAV_ITEMS.slice(0, 5).map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => handleLink(item.route)}
                className={`block w-full text-left px-3 py-3 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  activeRoute === item.route
                    ? 'bg-rose-900/10 text-rose-900'
                    : 'text-neutral-800 hover:bg-rose-900/5'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleReviewsClick}
              className="block w-full text-left px-3 py-3 text-sm font-medium rounded-md transition-colors cursor-pointer text-neutral-800 hover:bg-rose-900/5"
            >
              Reviews
            </button>
            <button
              type="button"
              onClick={() => handleLink('/contact')}
              className={`block w-full text-left px-3 py-3 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                activeRoute === '/contact'
                  ? 'bg-rose-900/10 text-rose-900'
                  : 'text-neutral-800 hover:bg-rose-900/5'
              }`}
            >
              Contact
            </button>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => handleLink('/appointments')}
                className="w-full py-3 px-4 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors cursor-pointer"
              >
                Book Appointment
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Main page viewport */}
      <main className="flex-1 w-full">
        {children}
      </main>

      {/* Lighter Warm Rose-Crimson Footer with subtle medical line-art accents */}
      <footer className="relative overflow-hidden bg-gradient-to-b from-[#B23354] to-[#9E2949] text-white mt-16 md:mt-24">
        {/* Delicate ECG heartbeat pulse line tracing across the top edge */}
        <div
          aria-hidden="true"
          className="w-full h-8 flex items-center overflow-hidden opacity-75 pointer-events-none"
        >
          <svg
            viewBox="0 0 1200 32"
            preserveAspectRatio="none"
            fill="none"
            className="w-full h-full text-rose-100"
          >
            <path
              d="M0 18H210L224 18L232 9L242 26L252 4L261 24L269 18H560L574 18L582 9L592 26L602 4L611 24L619 18H930L944 18L952 9L962 26L972 4L981 24L989 18H1200"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Clearly visible decorative medical line-art motifs */}
        <svg
          aria-hidden="true"
          viewBox="0 0 260 220"
          fill="none"
          className="hidden md:block absolute right-2 bottom-2 w-72 h-60 text-white opacity-[0.18] pointer-events-none select-none"
        >
          {/* Minimal stethoscope line art */}
          <path
            d="M52 24V72C52 102 74 124 102 124C130 124 152 102 152 72V24"
            stroke="currentColor"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <circle cx="52" cy="20" r="7" stroke="currentColor" strokeWidth="5.5" />
          <circle cx="152" cy="20" r="7" stroke="currentColor" strokeWidth="5.5" />
          <path
            d="M102 124V156C102 184 124 202 150 202C176 202 198 182 198 156V116"
            stroke="currentColor"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <circle cx="198" cy="100" r="18" stroke="currentColor" strokeWidth="6.5" />
          <circle cx="198" cy="100" r="6" fill="currentColor" />
          {/* Gentle medical cross accents */}
          <path
            d="M214 34H238M226 22V46"
            stroke="currentColor"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M26 164H44M35 155V173"
            stroke="currentColor"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          fill="none"
          className="hidden lg:block absolute left-6 bottom-12 w-28 h-28 text-white opacity-[0.15] pointer-events-none select-none"
        >
          <path
            d="M44 18H76V44H102V76H76V102H44V76H18V44H44V18Z"
            stroke="currentColor"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <path
            d="M34 60H48L54 48L62 72L68 56L72 60H86"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="relative z-10 max-w-6xl mx-auto px-5 md:px-8 py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-3">
              <button
                type="button"
                onClick={() => handleLink('/')}
                className="group inline-flex items-center gap-2.5 cursor-pointer"
              >
                <span className="inline-flex items-center justify-center w-11 h-11 bg-white rounded-xl p-0.5 shrink-0 shadow-xs">
                  <img
                    src={CLINIC_IMAGES.logoEmblem}
                    alt="Stethoscope with heartbeat pulse"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain mix-blend-multiply"
                  />
                </span>
                <span className="flex flex-col items-start text-left">
                  <span className="font-display text-2xl font-semibold tracking-[-0.025em] leading-none flex items-baseline gap-1.5">
                    <span className="text-white">Gynae</span>
                    <span className="italic font-semibold text-rose-100 pr-0.5">
                      Care
                    </span>
                  </span>
                  <svg
                    viewBox="0 0 132 8"
                    fill="none"
                    aria-hidden="true"
                    className="w-[122px] h-2 mt-0.5 text-white/80"
                  >
                    <path
                      d="M1 4H56M76 4H131"
                      stroke="currentColor"
                      strokeWidth="0.9"
                      strokeLinecap="round"
                      strokeOpacity="0.7"
                    />
                    <path
                      d="M66 1L69.2 4L66 7L62.8 4L66 1Z"
                      fill="#FDE68A"
                      fillOpacity="0.9"
                    />
                  </svg>
                </span>
              </button>
              <p className="text-xs font-medium text-rose-50">by {CLINIC_INFO.doctorName}</p>
              <p className="text-sm text-white/90 leading-relaxed max-w-sm">
                Dedicated obstetrics, gynecology, safe maternity delivery, and online patient consultation in the heart of Faisalabad.
              </p>
              <div className="pt-1 text-sm text-white space-y-1">
                <p>{CLINIC_INFO.fullAddress}</p>
                <p className="tabular-nums flex flex-wrap items-center gap-x-3 gap-y-1">
                  <a
                    href={`tel:${CLINIC_INFO.phoneIntl}`}
                    className="font-semibold text-white hover:text-rose-100 hover:underline"
                  >
                    {CLINIC_INFO.phoneDisplay}
                  </a>
                  <span aria-hidden="true" className="text-rose-200/70">·</span>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-emerald-100 hover:text-white hover:underline"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                </p>
              </div>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-sm font-semibold text-white font-sans">Pages</h3>
              <ul className="space-y-2.5 text-sm text-rose-50/90">
                <li>
                  <button type="button" onClick={() => handleLink('/')} className="hover:text-white hover:underline cursor-pointer">
                    Home
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/services')} className="hover:text-white hover:underline cursor-pointer">
                    Services &amp; Treatments
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/hospital')} className="hover:text-white hover:underline cursor-pointer">
                    Hospital &amp; Facilities
                  </button>
                </li>
                <li>
                  <button type="button" onClick={handleReviewsClick} className="hover:text-white hover:underline cursor-pointer">
                    Patient Reviews
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/contact')} className="hover:text-white hover:underline cursor-pointer">
                    Contact &amp; Directions
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="text-sm font-semibold text-white font-sans">Patient Care</h3>
              <ul className="space-y-2.5 text-sm text-rose-50/90">
                <li>
                  <button type="button" onClick={() => handleLink('/appointments')} className="hover:text-white hover:underline cursor-pointer">
                    Book an Appointment
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/consultation')} className="hover:text-white hover:underline cursor-pointer">
                    Online Video Consultation
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/reports')} className="hover:text-white hover:underline cursor-pointer">
                    Upload Medical Reports
                  </button>
                </li>
              </ul>
              <p className="pt-2 text-xs text-rose-50/85 tabular-nums leading-relaxed">
                {CLINIC_INFO.days} · {CLINIC_INFO.morningHours} / {CLINIC_INFO.eveningHours}
              </p>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-rose-50/90">
            <p>© {new Date().getFullYear()} {CLINIC_INFO.fullTitle}. All rights reserved.</p>
            <p>Appointments and uploaded reports are stored privately on this device.</p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Quick-Chat Button */}
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp with Gynae Care"
        className="no-print fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white shadow-lg hover:shadow-xl transition-all duration-200 px-4 py-3 sm:px-4 sm:py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
      >
        <WhatsAppIcon className="w-5 h-5 shrink-0" />
        <span className="text-sm font-medium whitespace-nowrap">WhatsApp</span>
      </a>
    </div>
  );
}
