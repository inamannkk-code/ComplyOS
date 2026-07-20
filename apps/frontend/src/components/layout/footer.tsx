import React from 'react';
import { BRANDING } from '../../config/branding';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 py-8 px-6 text-center text-xs text-slate-400">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-col items-center sm:items-start text-left">
          <span className="font-bold text-slate-800 text-sm tracking-tight leading-none">
            {BRANDING.appName}
          </span>
          <span className="text-[10px] text-slate-400 font-semibold mt-1">{BRANDING.tagline}</span>
        </div>
        <div className="flex flex-col sm:items-end text-center sm:text-right text-[10px] font-semibold text-slate-400">
          <p>&copy; 2026 {BRANDING.company.name}</p>
          <p className="mt-0.5">All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
}
