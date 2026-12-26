import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ArrowRight } from 'lucide-react';
import { ClinicImage } from '../components/ClinicImage';
import { CLINIC_INFO, FACILITY_PHOTOS } from '../data/clinicData';
import type { FacilityPhoto, PageRoute } from '../types';

interface HospitalPageProps {
  onNavigate: (route: PageRoute) => void;
}

const DEPARTMENTS: ('All Spaces' | FacilityPhoto['department'])[] = [
  'All Spaces',
  'Reception & Lounge',
  'Consultation',
  'Delivery & OT',
  'Wards & Suites',
  'Newborn Care',
];

export function HospitalPage({ onNavigate }: HospitalPageProps) {
  const [selectedDept, setSelectedDept] = useState<'All Spaces' | FacilityPhoto['department']>('All Spaces');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visiblePhotos =
    selectedDept === 'All Spaces'
      ? FACILITY_PHOTOS
      : FACILITY_PHOTOS.filter((p) => p.department === selectedDept);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % visiblePhotos.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, visiblePhotos.length]);

  const activePhoto = lightboxIndex !== null ? visiblePhotos[lightboxIndex] : null;

  return (
    <div className="page-transition max-w-6xl mx-auto px-5 md:px-8 pt-10 md:pt-16 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-sm text-neutral-500">
            {CLINIC_INFO.addressLine1} · {CLINIC_INFO.addressLine2}
          </p>
          <h1 className="mt-2 font-display font-semibold text-neutral-900 tracking-tight leading-[1.1] text-[clamp(2rem,3.6vw,3rem)] [text-wrap:balance]">
            Inside Gynae Care Hospital
          </h1>
          <p className="mt-4 text-base text-neutral-600 leading-relaxed">
            Explore real, cleaned photographs of our clinic exterior, reception hall, consultation room, surgical theatre, labor room, newborn care station, and patient wards.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/appointments')}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer w-fit"
        >
          Schedule a Visit
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Department Filter Bar */}
      <div className="mt-8 flex flex-wrap items-center gap-1 p-1 bg-neutral-100 rounded-lg w-fit">
        {DEPARTMENTS.map((dept) => {
          const active = selectedDept === dept;
          return (
            <button
              key={dept}
              type="button"
              onClick={() => {
                setSelectedDept(dept);
                setLightboxIndex(null);
              }}
              className={`px-3.5 py-2 text-xs md:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white text-neutral-950 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {dept}
            </button>
          );
        })}
      </div>

      {/* Asymmetric Responsive Photo Grid */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {visiblePhotos.map((photo, index) => {
          const spanWide = selectedDept === 'All Spaces' && (photo.id === 'reception-desk' || photo.id === 'operation-theatre');
          return (
            <figure
              key={photo.id}
              className={`group bg-white border border-neutral-200/80 rounded-xl overflow-hidden flex flex-col ${
                spanWide ? 'lg:col-span-2' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(index)}
                className="block w-full text-left cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-900/40"
                aria-label={`View full photo of ${photo.title}`}
              >
                <ClinicImage
                  src={photo.image}
                  alt={photo.imageAlt}
                  cropFix={photo.cropFix}
                  eager={index < 3}
                  containerClassName={`w-full ${
                    spanWide
                      ? 'aspect-[16/10]'
                      : photo.aspect === 'portrait'
                        ? 'aspect-[4/5] md:aspect-[4/3]'
                        : 'aspect-[4/3]'
                  }`}
                  className="group-hover:scale-[1.03]"
                />
              </button>
              <figcaption className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-neutral-500">{photo.department}</p>
                  <h2 className="mt-1 font-display text-lg md:text-xl font-semibold text-neutral-900 tracking-tight">
                    {photo.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed">
                    {photo.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="mt-4 text-xs font-medium text-rose-900 hover:underline w-fit cursor-pointer"
                >
                  Inspect full photo
                </button>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {/* Photo Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-50 bg-neutral-950/90 backdrop-blur-xs flex items-center justify-center p-4 md:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-5xl w-full bg-neutral-900 rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-800 text-white">
              <div className="min-w-0">
                <p className="text-xs text-neutral-400">
                  {activePhoto.department} · <span className="tabular-nums">{lightboxIndex + 1} / {visiblePhotos.length}</span>
                </p>
                <h3 className="text-sm md:text-base font-medium truncate">{activePhoto.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close photo viewer"
                className="w-10 h-10 inline-flex items-center justify-center rounded-md text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-black flex items-center justify-center max-h-[70vh] overflow-hidden">
              <img
                src={activePhoto.image}
                alt={activePhoto.imageAlt}
                referrerPolicy="no-referrer"
                className={`max-h-[70vh] w-auto object-contain ${activePhoto.cropFix ? 'scale-[1.03]' : ''}`}
              />
              {visiblePhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + visiblePhotos.length) % visiblePhotos.length
                      )
                    }
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-neutral-900/75 hover:bg-neutral-900 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % visiblePhotos.length)
                    }
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-neutral-900/75 hover:bg-neutral-900 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="px-5 py-4 bg-neutral-900 text-sm text-neutral-300 leading-relaxed">
              {activePhoto.description}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
