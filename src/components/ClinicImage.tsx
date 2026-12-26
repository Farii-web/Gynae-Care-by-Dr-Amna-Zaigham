import { useState } from 'react';
import { Building2 } from 'lucide-react';

interface ClinicImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  eager?: boolean;
  cropFix?: boolean;
}

export function ClinicImage({
  src,
  alt,
  className = '',
  containerClassName = '',
  eager = false,
  cropFix = false,
}: ClinicImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-neutral-100 to-rose-50 text-neutral-500 p-6 text-center ${containerClassName}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 mb-2 text-rose-900/40" aria-hidden="true" />
        <span className="text-xs font-medium text-neutral-600 max-w-[200px] leading-relaxed">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-neutral-100 ${containerClassName}`}>
      <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover transition-transform duration-300 ease-out ${
          cropFix ? 'scale-[1.04]' : ''
        } ${className}`}
      />
    </div>
  );
}
