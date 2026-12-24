import React from 'react';

interface BrandLogoProps {
  variant?: 'header' | 'footer';
  compact?: boolean;
  onClick?: () => void;
}

/**
 * Official Virtual Bridge Connect circular brand logo using /vbc-logo.jpeg.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'header',
  compact = false,
  onClick,
}) => {
  const sizeClass =
    variant === 'footer'
      ? 'w-16 h-16'
      : 'w-14 h-14 md:w-[72px] md:h-[72px]';

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex items-center gap-4 text-left focus-visible:outline-2 focus-visible:outline-[#00FF66] focus-visible:outline-offset-4 rounded-full cursor-pointer shrink-0"
      aria-label="Virtual Bridge Connect home"
    >
      <div
        className={`relative overflow-hidden rounded-full border border-[#00FF66]/35 bg-black shadow-[0_0_20px_rgba(0,255,102,0.18)] transition-[border-color,box-shadow] duration-200 group-hover:border-[#00FF66]/70 group-hover:shadow-[0_0_26px_rgba(0,255,102,0.28)] shrink-0 ${sizeClass}`}
      >
        <img
          src="/vbc-logo.jpeg"
          alt="Virtual Bridge Connect Logo"
          className="h-full w-full rounded-full object-cover object-center shrink-0"
          decoding="async"
        />
      </div>

      <div className="flex flex-col leading-none">
        <span className="font-display font-bold tracking-wide text-[#F8FAFC] whitespace-nowrap text-sm sm:text-[15px] md:text-base group-hover:text-[#00FF66] transition-colors duration-200">
          VIRTUAL BRIDGE <span className="text-[#00FF66]">//</span> CONNECT
        </span>
        {!compact && (
          <span className="mt-1.5 text-[10px] tracking-[0.14em] text-[#7E9E8D] font-medium whitespace-nowrap uppercase">
            Global Systems Engineering &amp; Design
          </span>
        )}
      </div>
    </button>
  );
};
