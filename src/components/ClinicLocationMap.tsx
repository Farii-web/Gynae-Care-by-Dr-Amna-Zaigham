import { useCallback, useState } from 'react';
import {
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin, Navigation, Star } from 'lucide-react';
import { useClinicPlace } from '../context/ClinicPlaceContext';
import { CLINIC_IMAGES, CLINIC_INFO } from '../data/clinicData';

interface ClinicLocationMapProps {
  heightClass?: string;
  compactFooter?: boolean;
}

export function ClinicLocationMap({
  heightClass = 'h-[320px] md:h-[360px]',
  compactFooter = false,
}: ClinicLocationMapProps) {
  const { hasApiKey, place, status, quotaExceeded } = useClinicPlace();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  const handleMarkerClick = useCallback(() => {
    setInfoOpen((open) => !open);
  }, []);

  const mapsLink = place?.googleMapsUri || CLINIC_INFO.mapsUrl;
  const directionsLink = place?.location
    ? `https://www.google.com/maps/dir/?api=1&destination=${place.location.lat},${place.location.lng}`
    : CLINIC_INFO.directionsUrl;
  const addressLabel = place?.formattedAddress || CLINIC_INFO.fullAddress;
  const clinicTitle = place?.displayName || CLINIC_INFO.fullTitle;

  const canRenderLiveMap = hasApiKey && !quotaExceeded && Boolean(place?.location);

  return (
    <div className="bg-white border border-neutral-200/90 rounded-xl overflow-hidden shadow-xs flex flex-col">
      <div className={`relative w-full ${heightClass} bg-neutral-100`}>
        {canRenderLiveMap && place?.location ? (
          <GoogleMap
            defaultCenter={place.location}
            defaultZoom={16}
            mapId="DEMO_MAP_ID"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            gestureHandling="cooperative"
            streetViewControl={false}
            mapTypeControl={false}
            fullscreenControl={true}
            className="w-full h-full"
          >
            <AdvancedMarker
              ref={markerRef}
              position={place.location}
              title={clinicTitle}
              onClick={handleMarkerClick}
            >
              {/* Custom red pin with adjacent crimson label matching Google Maps clinic pin */}
              <div className="flex items-center gap-1.5 select-none cursor-pointer group -translate-y-1">
                <svg
                  width="34"
                  height="42"
                  viewBox="0 0 34 42"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="drop-shadow-md transition-transform duration-150 group-hover:scale-105 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    d="M17 1C8.716 1 2 7.716 2 16C2 26.8 17 40.5 17 40.5C17 40.5 32 26.8 32 16C32 7.716 25.284 1 17 1Z"
                    fill="#D93025"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <circle cx="17" cy="16" r="6" fill="#8C1D18" />
                </svg>
                <span className="max-w-[180px] text-[13px] font-semibold leading-tight text-[#B31B1B] drop-shadow-[0_0_3px_rgba(255,255,255,0.98)] [text-shadow:0_0_4px_#fff,0_0_4px_#fff,0_1px_2px_#fff]">
                  {clinicTitle}
                </span>
              </div>
            </AdvancedMarker>

            {infoOpen && marker && (
              <InfoWindow
                anchor={marker}
                onCloseClick={() => setInfoOpen(false)}
                maxWidth={260}
              >
                <div className="p-0.5 text-neutral-900">
                  <p className="font-semibold text-sm leading-snug text-neutral-900">
                    {clinicTitle}
                  </p>
                  {place.rating !== null && (
                    <div className="mt-1 flex items-center gap-1 text-xs text-neutral-700">
                      <span className="font-semibold text-neutral-900 tabular-nums">
                        {place.rating.toFixed(1)}
                      </span>
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                      {place.userRatingCount !== null && (
                        <span className="text-neutral-500 tabular-nums">
                          ({place.userRatingCount})
                        </span>
                      )}
                    </div>
                  )}
                  <p className="mt-1 text-xs text-neutral-600 leading-relaxed">
                    {addressLabel}
                  </p>
                  <div className="mt-2.5 flex items-center gap-3 text-xs font-medium">
                    <a
                      href={directionsLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-rose-900 hover:underline inline-flex items-center gap-1"
                    >
                      Directions
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                    <a
                      href={mapsLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-neutral-700 hover:text-neutral-900 hover:underline"
                    >
                      View on Maps
                    </a>
                  </div>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        ) : (
          <a
            href={mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block w-full h-full overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-900/50"
            aria-label={`Open ${CLINIC_INFO.fullTitle} on Google Maps`}
          >
            <img
              src={CLINIC_IMAGES.locationPinPreview}
              alt={`${CLINIC_INFO.fullTitle} map pin location in Abdullahpur, Faisalabad`}
              className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 via-black/15 to-transparent"
            />
            {status === 'loading' && !quotaExceeded && (
              <div className="absolute top-3 right-3 px-3 py-1.5 rounded-md bg-white/95 border border-neutral-200 text-xs font-medium text-neutral-700 shadow-xs">
                Loading live map…
              </div>
            )}
            <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/95 text-xs font-medium text-neutral-900 shadow-sm border border-neutral-200/80 group-hover:bg-rose-900 group-hover:text-white group-hover:border-rose-900 transition-colors">
              <MapPin className="w-3.5 h-3.5 text-rose-900 group-hover:text-white transition-colors" aria-hidden="true" />
              Open interactive Google Map
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </div>
          </a>
        )}
      </div>

      {/* Clean location action bar */}
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border-t border-neutral-100 ${
          compactFooter ? 'px-4 py-3.5' : 'px-5 py-4'
        }`}
      >
        <div className="flex items-start gap-2.5 min-w-0">
          <MapPin className="w-4 h-4 text-rose-900 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-neutral-900 truncate">
              {clinicTitle}
            </p>
            <p className="text-xs text-neutral-600 leading-snug mt-0.5">
              {addressLabel}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={directionsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors whitespace-nowrap"
          >
            <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
            Get Directions
          </a>
          <a
            href={mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-neutral-800 hover:text-rose-900 border border-neutral-300 hover:border-rose-900/40 bg-white rounded-md transition-colors whitespace-nowrap"
          >
            Google Maps
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
