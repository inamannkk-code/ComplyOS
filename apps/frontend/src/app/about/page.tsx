'use client';

import React from 'react';
import LegalWrapper from '../../components/layout/legal-wrapper';
import { BRANDING } from '../../config/branding';

export default function AboutPage() {
  return (
    <LegalWrapper>
      <div className="space-y-6 text-left">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">{BRANDING.appName}</h2>
          <p className="text-xs text-slate-500 font-semibold mt-1">{BRANDING.tagline}</p>
        </div>
        <div className="border-t border-slate-100 pt-5 space-y-4">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Developed & Owned By
            </span>
            <span className="text-sm font-semibold text-slate-800 mt-1 block">
              {BRANDING.company.name}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Version Release
            </span>
            <span className="text-xs font-semibold text-slate-600 mt-1 block">Version 1.0</span>
          </div>
        </div>
      </div>
    </LegalWrapper>
  );
}
