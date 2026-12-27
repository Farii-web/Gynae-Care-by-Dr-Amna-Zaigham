import { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, MapPin, MessageSquareQuote, RefreshCw, Star } from 'lucide-react';
import { useClinicPlace, type ClinicGoogleReview } from '../context/ClinicPlaceContext';
import { CLINIC_INFO } from '../data/clinicData';
import { ClinicLocationMap } from './ClinicLocationMap';

function GoogleGMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function StarRow({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const dim = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';
  const rounded = Math.round(rating);
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${dim} ${
            n <= rounded ? 'fill-amber-400 text-amber-400' : 'fill-neutral-100 text-neutral-300'
          }`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'P';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function AuthorAvatar({ review }: { review: ClinicGoogleReview }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (review.authorPhotoUri && !imgFailed) {
    return (
      <img
        src={review.authorPhotoUri}
        alt={review.authorName}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgFailed(true)}
        className="w-7 h-7 rounded-full object-cover border border-neutral-200 shrink-0"
      />
    );
  }

  return (
    <div
      className="w-7 h-7 rounded-full bg-rose-50 text-rose-900 border border-rose-200/80 flex items-center justify-center text-[11px] font-semibold shrink-0"
      aria-hidden="true"
    >
      {getInitials(review.authorName)}
    </div>
  );
}

function CompactReviewCard({
  review,
  onMore,
  isClone = false,
}: {
  review: ClinicGoogleReview;
  onMore: () => void;
  isClone?: boolean;
}) {
  const shortLimit = 88;
  const isLong = review.text.length > shortLimit;
  const snippet = isLong
    ? `${review.text.slice(0, shortLimit).trimEnd()}…`
    : review.text || `Rated ${review.rating} out of 5 stars on Google Maps.`;

  return (
    <article
      aria-hidden={isClone || undefined}
      className="w-[270px] sm:w-[295px] shrink-0 bg-white border border-neutral-200/90 rounded-xl p-4 flex flex-col justify-between shadow-xs hover:border-rose-900/30 transition-colors"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <StarRow rating={review.rating} />
          {review.relativePublishTimeDescription && (
            <span className="text-[11px] text-neutral-500 whitespace-nowrap">
              {review.relativePublishTimeDescription}
            </span>
          )}
        </div>
        <p className="mt-2.5 text-xs sm:text-[13px] text-neutral-700 leading-relaxed line-clamp-2">
          {snippet}{' '}
          {isLong && !isClone && (
            <button
              type="button"
              onClick={onMore}
              className="text-rose-900 font-semibold hover:underline cursor-pointer"
            >
              More
            </button>
          )}
        </p>
      </div>

      {/* Required Google Maps Author Attribution */}
      <div className="mt-3 pt-2.5 border-t border-neutral-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <AuthorAvatar review={review} />
          <div className="min-w-0">
            {review.authorUri && !isClone ? (
              <a
                href={review.authorUri}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-xs font-semibold text-neutral-900 hover:text-rose-900 hover:underline truncate"
              >
                {review.authorName}
              </a>
            ) : (
              <p className="text-xs font-semibold text-neutral-900 truncate">
                {review.authorName}
              </p>
            )}
          </div>
        </div>
        <GoogleGMark className="w-3.5 h-3.5 shrink-0 opacity-90" />
      </div>
    </article>
  );
}

function ExpandedReviewCard({ review }: { review: ClinicGoogleReview }) {
  return (
    <article className="bg-white border border-neutral-200/90 rounded-xl p-5 flex flex-col h-full shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <StarRow rating={review.rating} />
        {review.relativePublishTimeDescription && (
          <span className="text-xs text-neutral-500 whitespace-nowrap">
            {review.relativePublishTimeDescription}
          </span>
        )}
      </div>
      <p className="mt-3 flex-1 text-sm text-neutral-700 leading-relaxed whitespace-pre-line">
        {review.text || `Rated ${review.rating} out of 5 stars on Google Maps.`}
      </p>
      <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <AuthorAvatar review={review} />
          <div className="min-w-0">
            {review.authorUri ? (
              <a
                href={review.authorUri}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm font-semibold text-neutral-900 hover:text-rose-900 hover:underline truncate"
              >
                {review.authorName}
              </a>
            ) : (
              <p className="text-sm font-semibold text-neutral-900 truncate">
                {review.authorName}
              </p>
            )}
            <p className="text-[11px] text-neutral-500">Google review</p>
          </div>
        </div>
        <GoogleGMark className="w-4 h-4 shrink-0 opacity-90" />
      </div>
    </article>
  );
}

interface GoogleReviewsSectionProps {
  includeMap?: boolean;
  eyebrow?: string;
  heading?: string;
  description?: string;
}

export function GoogleReviewsSection({
  includeMap = false,
  eyebrow = 'Google Maps',
  heading = 'Patient reviews',
  description = 'Real feedback from patients and families visiting Dr. Amna Zaigham.',
}: GoogleReviewsSectionProps) {
  const { place, status, error, retry } = useClinicPlace();
  const [showAll, setShowAll] = useState(false);

  const mapsLink = place?.googleMapsUri || CLINIC_INFO.mapsUrl;
  const directionsLink = place?.location
    ? `https://www.google.com/maps/dir/?api=1&destination=${place.location.lat},${place.location.lng}`
    : CLINIC_INFO.directionsUrl;
  const reviews = place?.reviews ?? [];
  const hasLiveRating = place?.rating !== null && place?.rating !== undefined;

  return (
    <div className="space-y-6">
      {/* Compact Header + Google Rating Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-neutral-500">{eyebrow}</p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-neutral-900">
              {heading}
            </h2>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-neutral-200/90 shadow-xs">
              <GoogleGMark className="w-4 h-4 shrink-0" />
              {hasLiveRating && place?.rating !== null ? (
                <>
                  <span className="text-sm font-semibold text-neutral-900 tabular-nums">
                    {place.rating.toFixed(1)}
                  </span>
                  <StarRow rating={place.rating} size="sm" />
                </>
              ) : status === 'loading' ? (
                <span className="text-xs font-medium text-neutral-500 animate-pulse">
                  Loading Google rating…
                </span>
              ) : (
                <span className="text-xs font-medium text-neutral-700">Google Rating</span>
              )}
              {place?.userRatingCount !== null && place?.userRatingCount !== undefined && (
                <span className="text-xs text-neutral-500 tabular-nums">
                  ({place.userRatingCount.toLocaleString()})
                </span>
              )}
            </div>
          </div>
          <p className="mt-1 text-sm text-neutral-600">{description}</p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {status === 'success' && reviews.length > 0 && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-rose-900 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              {showAll ? (
                <>
                  Show Less
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                </>
              ) : (
                <>
                  More ({reviews.length})
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                </>
              )}
            </button>
          )}
          <a
            href={mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors whitespace-nowrap"
          >
            All on Google
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Loading skeleton in single line */}
      {status === 'loading' && (
        <div className="flex gap-4 overflow-hidden" aria-busy="true">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="w-[270px] sm:w-[295px] shrink-0 bg-white border border-neutral-200/80 rounded-xl p-4 space-y-3 animate-pulse"
            >
              <div className="flex justify-between">
                <div className="h-3.5 w-20 bg-neutral-200 rounded" />
                <div className="h-3 w-12 bg-neutral-100 rounded" />
              </div>
              <div className="space-y-1.5">
                <div className="h-3 w-full bg-neutral-100 rounded" />
                <div className="h-3 w-4/5 bg-neutral-100 rounded" />
              </div>
              <div className="pt-2.5 border-t border-neutral-100 flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-neutral-200" />
                <div className="h-3 w-24 bg-neutral-200 rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Single-line running reviews ticker OR expanded grid when "More" clicked */}
      {status === 'success' && reviews.length > 0 && !showAll && (() => {
        const minCardsPerHalf = 6;
        const loopReviews: { rev: ClinicGoogleReview; key: string; duplicate: boolean }[] = [];
        const repeats = Math.max(1, Math.ceil(minCardsPerHalf / reviews.length));
        for (let r = 0; r < repeats; r += 1) {
          for (const rev of reviews) {
            loopReviews.push({
              rev,
              key: `set-${r}-${rev.id}`,
              duplicate: r > 0,
            });
          }
        }
        return (
          <div className="relative">
            <div className="reviews-marquee-wrapper overflow-hidden py-1 -mx-1 px-1 [mask-image:linear-gradient(to_right,transparent,black_20px,black_calc(100%-20px),transparent)]">
              <div className="reviews-marquee-track">
                <div className="flex shrink-0 gap-4 pr-4">
                  {loopReviews.map((item) => (
                    <CompactReviewCard
                      key={item.key}
                      review={item.rev}
                      onMore={() => setShowAll(true)}
                      isClone={item.duplicate}
                    />
                  ))}
                </div>
                <div className="flex shrink-0 gap-4 pr-4" aria-hidden="true">
                  {loopReviews.map((item) => (
                    <CompactReviewCard
                      key={`clone-${item.key}`}
                      review={item.rev}
                      onMore={() => setShowAll(true)}
                      isClone
                    />
                  ))}
                </div>
              </div>
            </div>
            <p className="mt-2 text-xs text-neutral-500 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5">
                <GoogleGMark className="w-3.5 h-3.5" />
                Hover to pause · Click <strong className="font-semibold text-neutral-700">More</strong> to read all reviews
              </span>
            </p>
          </div>
        );
      })()}

      {status === 'success' && reviews.length > 0 && showAll && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {reviews.map((rev) => (
              <ExpandedReviewCard key={rev.id} review={rev} />
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-500">
            <button
              type="button"
              onClick={() => setShowAll(false)}
              className="inline-flex items-center gap-1 font-medium text-rose-900 hover:underline cursor-pointer"
            >
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              Back to single-line view
            </button>
            <a
              href={mapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-rose-900 hover:underline"
            >
              See all reviews &amp; write a review on Google
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {/* Honest fallback when no live reviews loaded */}
      {status !== 'loading' && reviews.length === 0 && (
        <div className="bg-white border border-neutral-200/90 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-rose-50 border border-rose-200/80 flex items-center justify-center shrink-0">
              <MessageSquareQuote className="w-4 h-4 text-rose-900" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-neutral-900">
                Patient reviews on Google Maps
              </p>
              <p className="mt-0.5 text-xs text-neutral-600 max-w-lg leading-relaxed">
                {error
                  ? `${error} Open our Google Maps listing directly to read verified reviews.`
                  : 'Open our Google Maps listing directly to browse all verified patient reviews and ratings.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {status === 'error' && (
              <button
                type="button"
                onClick={retry}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-neutral-800 border border-neutral-300 hover:bg-neutral-50 rounded-md cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Retry
              </button>
            )}
            <a
              href={mapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors whitespace-nowrap"
            >
              Open Google Reviews
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {/* Compact Smaller Location Map Card */}
      {includeMap && (
        <div className="pt-4 border-t border-neutral-200/80 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-2.5">
            <p className="text-xs font-medium text-neutral-500">Clinic Location</p>
            <h3 className="font-display text-xl md:text-2xl font-semibold text-neutral-900 tracking-tight">
              Find us on Main Bazar, Abdullahpur
            </h3>
            <p className="text-sm text-neutral-600 leading-relaxed flex items-start gap-2">
              <MapPin className="w-4 h-4 text-rose-900 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{place?.formattedAddress || CLINIC_INFO.fullAddress}</span>
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-3 text-xs">
              <a
                href={directionsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-rose-900 hover:underline inline-flex items-center gap-1"
              >
                Get directions on Google Maps
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="lg:col-span-7">
            <ClinicLocationMap heightClass="h-[200px] sm:h-[220px]" compactFooter />
          </div>
        </div>
      )}
    </div>
  );
}
