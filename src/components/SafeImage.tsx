import { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  aspectClass = '',
  priority = false,
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-[#ECEEEB] text-[#4F5652] border border-[#D6D9D5] p-6 text-center ${aspectClass} ${className}`}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
          className="mb-3 text-[#4F5652]/60"
        >
          <rect x="4" y="8" width="4" height="24" stroke="currentColor" strokeWidth="1.5" />
          <rect x="13" y="4" width="4" height="32" stroke="currentColor" strokeWidth="1.5" />
          <rect x="22" y="10" width="4" height="20" stroke="currentColor" strokeWidth="1.5" />
          <rect x="31" y="6" width="4" height="28" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <span className="font-mono text-xs tracking-tight text-[#4F5652] max-w-xs">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setHasError(true)}
      className={`${aspectClass} ${className}`}
    />
  );
}
