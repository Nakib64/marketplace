'use client';

import React from 'react';

interface BrandThemeLogoProps {
  className?: string;
  inverted?: boolean;
}

export function BrandThemeLogo({ className = 'w-8 h-8' }: BrandThemeLogoProps) {
  return (
    <svg
      viewBox="0 0 30 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="30" height="30" rx="8" fill="#254EDB" />
      <path
        d="M8 21V9L15 16L22 9V21"
        stroke="#FFFFFF"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="15" cy="21" r="1.75" fill="#E85D3F" />
    </svg>
  );
}
