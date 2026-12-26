import { useState, type ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import { CLINIC_IMAGES, CLINIC_INFO } from '../data/clinicData';
import type { PageRoute } from '../types';

interface LayoutProps {
  activeRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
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

export function Layout({ activeRoute, onNavigate, children }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLink = (route: PageRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFB] text-neutral-900">
      {/* Top Bar Contract: exactly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-neutral-200/80">
        <div className="max-w-6xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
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

          {/* Zone 2: Clean single-line text nav links including Home */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-neutral-600"
          >
            {NAV_ITEMS.map((item) => {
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
            className="lg:hidden border-t border-neutral-200 bg-white px-5 py-4 space-y-1"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => handleLink(item.route)}
                className={`block w-full text-left px-3 py-3 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  activeRoute === item.route
                    ? 'bg-rose-50 text-rose-900'
                    : 'text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                {item.label}
              </button>
            ))}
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

      {/* Deep Crimson Editorial Footer */}
      <footer className="bg-rose-900 text-white mt-16 md:mt-24">
        <div className="max-w-6xl mx-auto px-5 md:px-8 py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-3">
              <button
                type="button"
                onClick={() => handleLink('/')}
                className="group inline-flex items-center gap-2.5 cursor-pointer"
              >
                <span className="inline-flex items-center justify-center w-11 h-11 bg-white rounded-xl p-0.5 shrink-0">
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
                    <span className="italic font-semibold text-rose-200 pr-0.5">
                      Care
                    </span>
                  </span>
                  <svg
                    viewBox="0 0 132 8"
                    fill="none"
                    aria-hidden="true"
                    className="w-[122px] h-2 mt-0.5 text-white/75"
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
                      fill="#FDE68A"
                      fillOpacity="0.85"
                    />
                  </svg>
                </span>
              </button>
              <p className="text-xs font-medium text-rose-100">by {CLINIC_INFO.doctorName}</p>
              <p className="text-sm text-rose-100/90 leading-relaxed max-w-sm">
                Dedicated obstetrics, gynecology, safe maternity delivery, and online patient consultation in the heart of Faisalabad.
              </p>
              <div className="pt-1 text-sm text-white/95 space-y-1">
                <p>{CLINIC_INFO.fullAddress}</p>
                <p className="tabular-nums">
                  <a
                    href={`tel:${CLINIC_INFO.phoneIntl}`}
                    className="font-semibold text-white hover:text-rose-100 hover:underline"
                  >
                    {CLINIC_INFO.phoneDisplay}
                  </a>
                </p>
              </div>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-sm font-semibold text-white font-sans">Pages</h3>
              <ul className="space-y-2.5 text-sm text-rose-100/90">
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
                  <button type="button" onClick={() => handleLink('/contact')} className="hover:text-white hover:underline cursor-pointer">
                    Contact &amp; Directions
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="text-sm font-semibold text-white font-sans">Patient Care</h3>
              <ul className="space-y-2.5 text-sm text-rose-100/90">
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
              <p className="pt-2 text-xs text-rose-100/80 tabular-nums leading-relaxed">
                {CLINIC_INFO.days} · {CLINIC_INFO.morningHours} / {CLINIC_INFO.eveningHours}
              </p>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-rose-100/80">
            <p>© {new Date().getFullYear()} {CLINIC_INFO.fullTitle}. All rights reserved.</p>
            <p>Appointments and uploaded reports are stored privately on this device.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
