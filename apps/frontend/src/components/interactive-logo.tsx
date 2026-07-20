'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { BRANDING } from '../config/branding';

export default function InteractiveLogo() {
  const [clicked, setClicked] = useState(false);

  const handleClick = () => {
    setClicked(true);
    setTimeout(() => setClicked(false), 800);
  };

  return (
    <div
      onClick={handleClick}
      className={`flex items-center gap-3 cursor-pointer select-none transition-all duration-300 ${
        clicked ? 'scale-95 rotate-3' : 'hover:scale-105 active:scale-95'
      }`}
    >
      <div className="relative w-10 h-10 overflow-hidden rounded-md border border-slate-200 shadow-sm bg-white">
        <Image
          src={BRANDING.theme.logoUrl}
          alt={BRANDING.appName}
          fill
          className="object-cover"
          priority
        />
      </div>
      <div className="flex flex-col text-left">
        <span className="font-semibold text-slate-900 text-base tracking-tight leading-none">
          {BRANDING.appName}
        </span>
        <span className="text-xs text-slate-500 font-medium mt-1">{BRANDING.tagline}</span>
      </div>
    </div>
  );
}
