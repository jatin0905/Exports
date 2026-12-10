import { useState } from 'react';
import { Award } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

export function ResilientImage({
  src,
  alt,
  fallbackTitle,
  className = 'w-full h-full object-cover',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full min-h-[200px] bg-gradient-to-br from-[#faf8f5] via-[#f4efe9] to-[#f7e7df] flex flex-col items-center justify-center p-6 text-center border border-[#e6e0d8]"
      >
        <Award className="w-8 h-8 text-[#b84316] mb-3" />
        <p className="font-display font-semibold text-base text-[#171514]">
          {fallbackTitle}
        </p>
        <p className="text-xs text-[#6b6661] mt-1">Peak Learning Hub UK</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
