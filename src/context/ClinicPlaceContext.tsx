import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';
import { CLINIC_INFO } from '../data/clinicData';

export interface ClinicGoogleReview {
  id: string;
  rating: number;
  text: string;
  relativePublishTimeDescription: string;
  publishTimeMs: number | null;
  authorName: string;
  authorUri: string | null;
  authorPhotoUri: string | null;
}

export interface ClinicPlaceData {
  id: string;
  displayName: string;
  formattedAddress: string | null;
  location: { lat: number; lng: number } | null;
  rating: number | null;
  userRatingCount: number | null;
  googleMapsUri: string | null;
  reviews: ClinicGoogleReview[];
}

export type PlaceLoadStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error' | 'unavailable';

interface ClinicPlaceContextValue {
  hasApiKey: boolean;
  place: ClinicPlaceData | null;
  status: PlaceLoadStatus;
  error: string | null;
  quotaExceeded: boolean;
  retry: () => void;
}

const ClinicPlaceContext = createContext<ClinicPlaceContextValue>({
  hasApiKey: false,
  place: null,
  status: 'unavailable',
  error: null,
  quotaExceeded: false,
  retry: () => {},
});

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '').trim();

function isQuotaError(err: unknown): boolean {
  const raw =
    err instanceof Error
      ? `${err.name} ${err.message}`
      : typeof err === 'object' && err !== null
        ? JSON.stringify(err)
        : String(err);
  const upper = raw.toUpperCase();
  return (
    upper.includes('RESOURCE_EXHAUSTED') ||
    upper.includes('OVER_QUERY_LIMIT') ||
    upper.includes('OVER_QUOTA') ||
    upper.includes('QUOTA') ||
    upper.includes('429')
  );
}

interface PlaceLoaderProps {
  onStateChange: (
    next: Pick<ClinicPlaceContextValue, 'place' | 'status' | 'error' | 'quotaExceeded'>
  ) => void;
  retrySignal: number;
}

function ClinicPlaceLoader({ onStateChange, retrySignal }: PlaceLoaderProps) {
  const placesLibrary = useMapsLibrary('places');
  const inFlightRef = useRef<{ key: string; promise: Promise<ClinicPlaceData | null> } | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const onStateChangeRef = useRef(onStateChange);
  onStateChangeRef.current = onStateChange;

  useEffect(() => {
    if (!placesLibrary) return;

    const requestKey = `${CLINIC_INFO.placeSearchQuery}::${retrySignal}`;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;
    onStateChangeRef.current({
      place: null,
      status: 'loading',
      error: null,
      quotaExceeded: false,
    });

    const runFetch = (): Promise<ClinicPlaceData | null> => {
      if (inFlightRef.current && inFlightRef.current.key === requestKey) {
        return inFlightRef.current.promise;
      }

      const promise = (async (): Promise<ClinicPlaceData | null> => {
        const PlaceClass = placesLibrary.Place;
        let match: InstanceType<typeof PlaceClass> | undefined;

        try {
          const { places } = await PlaceClass.searchByText({
            textQuery: CLINIC_INFO.placeSearchQuery,
            fields: [
              'id',
              'displayName',
              'formattedAddress',
              'location',
              'rating',
              'userRatingCount',
              'reviews',
              'googleMapsURI',
            ],
            language: 'en',
            region: 'pk',
            maxResultCount: 1,
          });
          match = places?.[0];
        } catch (primaryErr) {
          if (isQuotaError(primaryErr)) {
            throw primaryErr;
          }
          // Fallback to core search fields if extended field mask is rejected
          const { places } = await PlaceClass.searchByText({
            textQuery: CLINIC_INFO.placeSearchQuery,
            fields: ['id', 'displayName', 'formattedAddress', 'location'],
            language: 'en',
            region: 'pk',
            maxResultCount: 1,
          });
          match = places?.[0];
        }

        if (!match) return null;

        // Only call fetchFields if reviews were not already returned in searchByText
        if (!Array.isArray(match.reviews) || match.reviews.length === 0) {
          try {
            await match.fetchFields({
              fields: ['reviews', 'rating', 'userRatingCount', 'googleMapsURI'],
            });
          } catch (detailsErr) {
            if (isQuotaError(detailsErr)) {
              window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
            }
          }
        }

        const loc = match.location;
        const coords =
          loc && typeof loc.lat === 'function' && typeof loc.lng === 'function'
            ? { lat: loc.lat(), lng: loc.lng() }
            : loc && typeof (loc as unknown as { lat: number }).lat === 'number'
              ? {
                  lat: (loc as unknown as { lat: number }).lat,
                  lng: (loc as unknown as { lng: number }).lng,
                }
              : null;

        interface RawGoogleReview {
          rating?: number | null;
          text?: string | { text?: string | null } | null;
          originalText?: string | { text?: string | null } | null;
          relativePublishTimeDescription?: string | null;
          publishTime?: Date | string | null;
          authorAttribution?: {
            displayName?: string | null;
            uri?: string | null;
            photoURI?: string | null;
          } | null;
        }

        const extractText = (value: RawGoogleReview['text']): string => {
          if (typeof value === 'string') return value.trim();
          if (value && typeof value === 'object' && typeof value.text === 'string') {
            return value.text.trim();
          }
          return '';
        };

        const rawReviews: RawGoogleReview[] = Array.isArray(match.reviews)
          ? (match.reviews as RawGoogleReview[])
          : [];
        const reviews: ClinicGoogleReview[] = rawReviews.map((rev: RawGoogleReview, idx: number) => {
          const author = rev.authorAttribution;
          const pubTime = rev.publishTime instanceof Date ? rev.publishTime.getTime() : null;
          const body = extractText(rev.text) || extractText(rev.originalText);
          return {
            id: `${match.id ?? 'clinic'}-rev-${idx}-${author?.displayName ?? 'patient'}`,
            rating: typeof rev.rating === 'number' ? rev.rating : 5,
            text: body,
            relativePublishTimeDescription: rev.relativePublishTimeDescription ?? '',
            publishTimeMs: pubTime,
            authorName: author?.displayName || 'Google User',
            authorUri: author?.uri || null,
            authorPhotoUri: author?.photoURI || null,
          };
        });

        return {
          id: match.id ?? '',
          displayName: match.displayName || CLINIC_INFO.fullTitle,
          formattedAddress: match.formattedAddress || null,
          location: coords,
          rating: typeof match.rating === 'number' ? match.rating : null,
          userRatingCount:
            typeof match.userRatingCount === 'number' ? match.userRatingCount : null,
          googleMapsUri: match.googleMapsURI || null,
          reviews,
        };
      })();

      inFlightRef.current = { key: requestKey, promise };
      return promise;
    };

    runFetch()
      .then((data) => {
        if (cancelled) return;
        lastFetchedKeyRef.current = requestKey;
        inFlightRef.current = null;
        if (!data) {
          onStateChangeRef.current({
            place: null,
            status: 'empty',
            error: null,
            quotaExceeded: false,
          });
          return;
        }
        onStateChangeRef.current({
          place: data,
          status: 'success',
          error: null,
          quotaExceeded: false,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        lastFetchedKeyRef.current = requestKey;
        inFlightRef.current = null;
        const quotaHit = isQuotaError(err);
        if (quotaHit) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onStateChangeRef.current({
          place: null,
          status: 'error',
          error: quotaHit
            ? 'Google Maps lookup quota has been reached for today.'
            : 'Unable to load live Google listing right now.',
          quotaExceeded: quotaHit,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [placesLibrary, retrySignal]);

  return null;
}

export function ClinicPlaceProvider({ children }: { children: ReactNode }) {
  const hasApiKey = Boolean(MAPS_API_KEY);
  const [retrySignal, setRetrySignal] = useState(0);
  const [state, setState] = useState<
    Pick<ClinicPlaceContextValue, 'place' | 'status' | 'error' | 'quotaExceeded'>
  >({
    place: null,
    status: hasApiKey ? 'loading' : 'unavailable',
    error: null,
    quotaExceeded: false,
  });

  useEffect(() => {
    const onQuota = () => {
      setState((prev) => ({
        ...prev,
        quotaExceeded: true,
      }));
    };
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const handleStateChange = useCallback(
    (next: Pick<ClinicPlaceContextValue, 'place' | 'status' | 'error' | 'quotaExceeded'>) => {
      setState((prev) => ({
        ...next,
        quotaExceeded: prev.quotaExceeded || next.quotaExceeded,
      }));
    },
    []
  );

  const retry = useCallback(() => {
    setRetrySignal((n) => n + 1);
  }, []);

  const value = useMemo<ClinicPlaceContextValue>(
    () => ({
      hasApiKey,
      ...state,
      retry,
    }),
    [hasApiKey, state, retry]
  );

  if (!hasApiKey) {
    return (
      <ClinicPlaceContext.Provider value={value}>
        {children}
      </ClinicPlaceContext.Provider>
    );
  }

  return (
    <APIProvider apiKey={MAPS_API_KEY} language="en" region="PK">
      <ClinicPlaceLoader onStateChange={handleStateChange} retrySignal={retrySignal} />
      <ClinicPlaceContext.Provider value={value}>
        {children}
      </ClinicPlaceContext.Provider>
    </APIProvider>
  );
}

export function useClinicPlace() {
  return useContext(ClinicPlaceContext);
}
