'use client';

import React from 'react';

interface BrandThemeLogoProps {
  className?: string;
  inverted?: boolean;
}

export function BrandThemeLogo({ className = 'w-8 h-8', inverted = false }: BrandThemeLogoProps) {
  const stroke = inverted ? '#FAF9F6' : '#141413';

  return (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <rect x="8" y="8" width="84" height="84" rx="18" stroke={stroke} strokeWidth="6" />
      <path
        d="M28 70V32L50 54L72 32V70"
        stroke={stroke}
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="50" cy="24" r="4.5" fill="#8B6B43" />
    </svg>
  );
}
