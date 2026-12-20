import React from 'react';
import type { LanguageCode } from '../types/khetkavach';

interface BrandMarkProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
  showTagline?: boolean;
  language?: LanguageCode;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  variant = 'dark',
  size = 'md',
  showTagline = false,
  language = 'en',
}) => {
  const iconSize = size === 'sm' ? 30 : 36;
  const textColor = variant === 'light' ? 'text-[#F5F0E6]' : 'text-[#183D2B]';
  const shieldFill = variant === 'light' ? '#F5F0E6' : '#183D2B';
  const innerStroke = variant === 'light' ? '#183D2B' : '#F5F0E6';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M18 3L5.5 8.2V17.4C5.5 25.1 10.8 31.3 18 33.5C25.2 31.3 30.5 25.1 30.5 17.4V8.2L18 3Z"
          fill={shieldFill}
        />
        <path
          d="M9.5 22.5C12.2 19.6 15 18.4 18 18.4C21 18.4 23.8 19.6 26.5 22.5"
          stroke="#E8A72E"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path d="M18 10V26" stroke={innerStroke} strokeWidth="2" strokeLinecap="round" />
        <path
          d="M18 13.5C15.8 13.2 14.3 11.9 14 10.2C15.9 10.4 17.3 11.6 18 13.5Z"
          fill="#E8A72E"
        />
        <path
          d="M18 13.5C20.2 13.2 21.7 11.9 22 10.2C20.1 10.4 18.7 11.6 18 13.5Z"
          fill="#E8A72E"
        />
        <path
          d="M18 17.6C15.6 17.2 14.1 15.8 13.8 14C15.8 14.3 17.3 15.6 18 17.6Z"
          fill={innerStroke}
        />
        <path
          d="M18 17.6C20.4 17.2 21.9 15.8 22.2 14C20.2 14.3 18.7 15.6 18 17.6Z"
          fill={innerStroke}
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={`font-display text-lg sm:text-xl font-bold tracking-tight ${textColor}`}>
          {language === 'hi' ? 'खेतकवच' : 'KhetKavach'}
        </span>
        {showTagline && (
          <span
            className={`mt-1 text-xs sm:text-sm font-medium ${
              variant === 'light' ? 'text-[#E8A72E]' : 'text-[#183D2B]/75'
            }`}
          >
            {language === 'hi' ? 'खेत सुरक्षित, किसान तैयार।' : 'Farm Safe. Farmer Prepared.'}
          </span>
        )}
      </span>
    </span>
  );
};
