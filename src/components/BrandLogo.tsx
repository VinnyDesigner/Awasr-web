import React from 'react';

interface BrandLogoProps {
  variant?: 'dark-bg' | 'light-bg';
  compact?: boolean;
}

/**
 * Official AWASR Oman corporate wordmark (/awasr-logo.png)
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => {
  return (
    <div className="flex items-center select-none">
      <img
        src="/awasr-logo.png"
        alt="AWASR"
        className={compact ? 'h-5 w-auto object-contain' : 'h-7 w-auto object-contain'}
      />
    </div>
  );
};

