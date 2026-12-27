import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import { CLINIC_IMAGES, CLINIC_INFO } from '../data/clinicData';

interface ClinicLocationMapProps {
  heightClass?: string;
  compactFooter?: boolean;
}

export function ClinicLocationMap({
  heightClass = 'h-[200px] sm:h-[220px]',
  compactFooter = false,
}: ClinicLocationMapProps) {
  return (
    <div className="bg-white border border-neutral-200/90 rounded-xl overflow-hidden shadow-xs flex flex-col">
      <a
        href={CLINIC_INFO.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`group relative block w-full ${heightClass} bg-neutral-100 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-900/50`}
        aria-label={`Open ${CLINIC_INFO.fullTitle} location on Google Maps`}
      >
        <img
          src={CLINIC_IMAGES.locationPinPreview}
          alt={`${CLINIC_INFO.fullTitle} map pin location in Abdullahpur, Faisalabad`}
          className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 via-black/15 to-transparent"
        />
        <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/95 text-xs font-medium text-neutral-900 shadow-sm border border-neutral-200/80 group-hover:bg-rose-900 group-hover:text-white group-hover:border-rose-900 transition-colors">
          <MapPin className="w-3.5 h-3.5 text-rose-900 group-hover:text-white transition-colors" aria-hidden="true" />
          Open on Google Maps
          <ExternalLink className="w-3 h-3" aria-hidden="true" />
        </div>
      </a>

      {/* Clean location action bar */}
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border-t border-neutral-100 ${
          compactFooter ? 'px-4 py-3' : 'px-5 py-3.5'
        }`}
      >
        <div className="flex items-start gap-2.5 min-w-0">
          <MapPin className="w-4 h-4 text-rose-900 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-neutral-900 truncate">
              {CLINIC_INFO.fullTitle}
            </p>
            <p className="text-xs text-neutral-600 leading-snug mt-0.5">
              {CLINIC_INFO.fullAddress}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={CLINIC_INFO.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors whitespace-nowrap"
          >
            <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
            Directions
          </a>
          <a
            href={CLINIC_INFO.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-neutral-800 hover:text-rose-900 border border-neutral-300 hover:border-rose-900/40 bg-white rounded-md transition-colors whitespace-nowrap"
          >
            Maps
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
