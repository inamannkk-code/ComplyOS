import React from 'react';
import Image from 'next/image';
import { BRANDING } from '../../config/branding';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 py-8 px-6 text-xs text-slate-500">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 shrink-0 overflow-hidden rounded-md border border-slate-200 shadow-sm bg-white flex items-center justify-center">
            <Image
              src={BRANDING.theme.logoUrl}
              alt={BRANDING.appName}
              width={32}
              height={32}
              className="object-contain"
            />
          </div>
          <div className="flex flex-col text-left">
            <span className="font-bold text-slate-900 text-sm tracking-tight leading-none">
              {BRANDING.appName}
            </span>
            <span className="text-[10px] text-slate-400 font-semibold mt-1">
              {BRANDING.tagline}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center sm:items-end text-center sm:text-right text-[11px] font-medium text-slate-400 space-y-0.5">
          <p>{BRANDING.company.copyright}</p>
          <p>{BRANDING.company.rights}</p>
          <p className="font-semibold text-slate-600 mt-1">{BRANDING.company.attribution}</p>
        </div>
      </div>
    </footer>
  );
}
