import { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, MapPin, Star } from 'lucide-react';
import {
  CLINIC_INFO,
  GOOGLE_RATING_SUMMARY,
  GOOGLE_REVIEWS,
  type StaticGoogleReview,
} from '../data/clinicData';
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

function StarRow({ rating }: { rating: number }) {
  const rounded = Math.round(rating);
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`w-3.5 h-3.5 ${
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

const AVATAR_TONES = [
  'bg-rose-50 text-rose-900 border-rose-200/80',
  'bg-violet-50 text-violet-800 border-violet-200/80',
  'bg-slate-100 text-slate-700 border-slate-200',
];

function CompactReviewCard({
  review,
  toneIndex,
  onMore,
  isClone = false,
}: {
  review: StaticGoogleReview;
  toneIndex: number;
  onMore: () => void;
  isClone?: boolean;
}) {
  const tone = AVATAR_TONES[toneIndex % AVATAR_TONES.length];

  return (
    <article
      aria-hidden={isClone || undefined}
      className="w-[275px] sm:w-[300px] shrink-0 bg-white border border-neutral-200/90 rounded-xl p-4 flex flex-col justify-between shadow-xs hover:border-rose-900/30 transition-colors"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <StarRow rating={review.rating} />
          <span className="text-[11px] text-neutral-500 whitespace-nowrap">
            {review.relativeTime}
          </span>
        </div>
        <p className="mt-2.5 text-xs sm:text-[13px] text-neutral-700 leading-relaxed line-clamp-2">
          {review.text}{' '}
          {!isClone && (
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

      <div className="mt-3 pt-2.5 border-t border-neutral-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={`w-7 h-7 rounded-full border flex items-center justify-center text-[11px] font-semibold shrink-0 ${tone}`}
            aria-hidden="true"
          >
            {getInitials(review.authorName)}
          </div>
          <a
            href={CLINIC_INFO.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={isClone ? -1 : undefined}
            className="block text-xs font-semibold text-neutral-900 hover:text-rose-900 hover:underline truncate"
          >
            {review.authorName}
          </a>
        </div>
        <GoogleGMark className="w-3.5 h-3.5 shrink-0 opacity-90" />
      </div>
    </article>
  );
}

function ExpandedReviewCard({
  review,
  toneIndex,
}: {
  review: StaticGoogleReview;
  toneIndex: number;
}) {
  const tone = AVATAR_TONES[toneIndex % AVATAR_TONES.length];

  return (
    <article className="bg-white border border-neutral-200/90 rounded-xl p-5 flex flex-col h-full shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <StarRow rating={review.rating} />
        <span className="text-xs text-neutral-500 whitespace-nowrap">
          {review.relativeTime}
        </span>
      </div>
      <p className="mt-3 flex-1 text-sm text-neutral-700 leading-relaxed">
        {review.text}
      </p>
      <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-semibold shrink-0 ${tone}`}
            aria-hidden="true"
          >
            {getInitials(review.authorName)}
          </div>
          <div className="min-w-0">
            <a
              href={CLINIC_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-sm font-semibold text-neutral-900 hover:text-rose-900 hover:underline truncate"
            >
              {review.authorName}
            </a>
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
  const [showAll, setShowAll] = useState(false);

  const minCardsPerHalf = 6;
  const repeats = Math.max(1, Math.ceil(minCardsPerHalf / GOOGLE_REVIEWS.length));
  const loopReviews: { rev: StaticGoogleReview; key: string; idx: number; duplicate: boolean }[] = [];
  for (let r = 0; r < repeats; r += 1) {
    GOOGLE_REVIEWS.forEach((rev, idx) => {
      loopReviews.push({
        rev,
        key: `set-${r}-${rev.id}`,
        idx,
        duplicate: r > 0,
      });
    });
  }

  return (
    <div className="space-y-6">
      {/* Header + Google Rating Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-neutral-500">{eyebrow}</p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-neutral-900">
              {heading}
            </h2>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-neutral-200/90 shadow-xs">
              <GoogleGMark className="w-4 h-4 shrink-0" />
              <span className="text-sm font-semibold text-neutral-900 tabular-nums">
                {GOOGLE_RATING_SUMMARY.rating.toFixed(1)}
              </span>
              <StarRow rating={GOOGLE_RATING_SUMMARY.rating} />
              <span className="text-xs text-neutral-500 tabular-nums">
                ({GOOGLE_RATING_SUMMARY.totalReviews})
              </span>
            </div>
          </div>
          <p className="mt-1 text-sm text-neutral-600">{description}</p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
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
                More ({GOOGLE_REVIEWS.length})
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              </>
            )}
          </button>
          <a
            href={CLINIC_INFO.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors whitespace-nowrap"
          >
            All on Google
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Single-line continuous scrolling reviews strip */}
      {!showAll ? (
        <div className="relative">
          <div className="reviews-marquee-wrapper overflow-hidden py-1 -mx-1 px-1 [mask-image:linear-gradient(to_right,transparent,black_20px,black_calc(100%-20px),transparent)]">
            <div className="reviews-marquee-track">
              <div className="flex shrink-0 gap-4 pr-4">
                {loopReviews.map((item) => (
                  <CompactReviewCard
                    key={item.key}
                    review={item.rev}
                    toneIndex={item.idx}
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
                    toneIndex={item.idx}
                    onMore={() => setShowAll(true)}
                    isClone
                  />
                ))}
              </div>
            </div>
          </div>
          <p className="mt-2 text-xs text-neutral-500 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5">
              <GoogleGMark className="w-3.5 h-3.5" />
              Hover to pause · Click <strong className="font-semibold text-neutral-700">More</strong> to read all reviews
            </span>
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {GOOGLE_REVIEWS.map((rev, idx) => (
              <ExpandedReviewCard key={rev.id} review={rev} toneIndex={idx} />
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
              href={CLINIC_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-rose-900 hover:underline"
            >
              Read all {GOOGLE_RATING_SUMMARY.totalReviews} reviews on Google Maps
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {/* Compact Location Map Card */}
      {includeMap && (
        <div className="pt-4 border-t border-neutral-200/80 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-2.5">
            <p className="text-xs font-medium text-neutral-500">Clinic Location</p>
            <h3 className="font-display text-xl md:text-2xl font-semibold text-neutral-900 tracking-tight">
              Find us on Main Bazar, Abdullahpur
            </h3>
            <p className="text-sm text-neutral-600 leading-relaxed flex items-start gap-2">
              <MapPin className="w-4 h-4 text-rose-900 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{CLINIC_INFO.fullAddress}</span>
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-3 text-xs">
              <a
                href={CLINIC_INFO.directionsUrl}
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
