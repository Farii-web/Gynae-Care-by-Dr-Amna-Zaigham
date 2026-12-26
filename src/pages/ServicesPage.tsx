import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { ClinicImage } from '../components/ClinicImage';
import { SERVICES } from '../data/clinicData';
import type { ServiceItem } from '../types';

interface ServicesPageProps {
  onBookService: (serviceId: string, visitType?: 'clinic' | 'video') => void;
}

const CATEGORIES: ('All Care' | ServiceItem['category'])[] = [
  'All Care',
  'Maternity',
  'Gynecology',
  'Diagnostics & Surgery',
];

export function ServicesPage({ onBookService }: ServicesPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All Care' | ServiceItem['category']>('All Care');

  const filtered =
    selectedCategory === 'All Care'
      ? SERVICES
      : SERVICES.filter((s) => s.category === selectedCategory);

  return (
    <div className="page-transition max-w-6xl mx-auto px-5 md:px-8 pt-10 md:pt-16 pb-12">
      {/* Page Header */}
      <div className="max-w-2xl">
        <p className="text-sm text-neutral-500">Gynae Care · Clinical Services</p>
        <h1 className="mt-2 font-display font-semibold text-neutral-900 tracking-tight leading-[1.1] text-[clamp(2rem,3.6vw,3rem)] [text-wrap:balance]">
          Women’s health, maternity, and surgical care
        </h1>
        <p className="mt-4 text-base text-neutral-600 leading-relaxed">
          Every consultation is conducted with privacy, clear explanation, and individualized treatment plans by Dr. Amna Zaigham.
        </p>
      </div>

      {/* Interactive Filter Tabs */}
      <div className="mt-8 flex flex-wrap items-center gap-1 p-1 bg-neutral-100 rounded-lg w-fit">
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 text-xs md:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white text-neutral-950 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Numbered Services Editorial List */}
      <div className="mt-10 divide-y divide-neutral-200 border-t border-b border-neutral-200">
        {filtered.map((service) => (
          <article
            key={service.id}
            className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            <div className="lg:col-span-4">
              <ClinicImage
                src={service.image}
                alt={service.imageAlt}
                cropFix={service.cropFix}
                containerClassName="rounded-lg border border-neutral-200/80 aspect-[4/3] w-full"
              />
            </div>

            <div className="lg:col-span-8 flex flex-col justify-between space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                <span className="tabular-nums font-medium text-neutral-700">{service.number}.</span>
                <span>{service.category}</span>
                <span aria-hidden="true">·</span>
                <span>{service.duration}</span>
              </div>

              <h2 className="font-display text-2xl md:text-3xl font-semibold text-neutral-900 tracking-tight">
                {service.title}
              </h2>

              <p className="text-sm md:text-base text-neutral-600 leading-relaxed max-w-2xl">
                {service.summary}
              </p>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 pt-2">
                {service.details.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-neutral-700">
                    <Check className="w-4 h-4 text-rose-900 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-4 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() =>
                    onBookService(
                      service.id,
                      service.id === 'video-second-opinion' ? 'video' : 'clinic'
                    )
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {service.id === 'video-second-opinion'
                    ? 'Book Video Consultation'
                    : 'Book This Service'}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
