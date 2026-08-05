'use client';

import React from 'react';
import LegalWrapper from '../../components/layout/legal-wrapper';
import { BRANDING } from '../../config/branding';

import Image from 'next/image';

export default function AboutPage() {
  return (
    <LegalWrapper>
      <div className="space-y-6 text-left">
        <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
          <div className="w-12 h-12 shrink-0 overflow-hidden rounded-xl border border-slate-200 shadow-sm bg-white flex items-center justify-center">
            <Image
              src={BRANDING.theme.logoUrl}
              alt={BRANDING.appName}
              width={48}
              height={48}
              className="object-contain"
              priority
            />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{BRANDING.appName}</h2>
            <p className="text-xs font-bold text-blue-600 mt-0.5">{BRANDING.tagline}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Corporate Attribution
            </span>
            <span className="text-sm font-bold text-slate-900 mt-1 block">
              {BRANDING.company.attribution}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Parent Company
            </span>
            <span className="text-xs font-semibold text-slate-700 mt-1 block">
              {BRANDING.company.name}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Copyright & Ownership
            </span>
            <span className="text-xs font-semibold text-slate-600 mt-1 block">
              {BRANDING.company.copyright} {BRANDING.company.rights}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              System Platform Build
            </span>
            <span className="text-xs font-semibold text-slate-600 mt-1 block">
              ComplyOS v1.0.0 (Enterprise Release)
            </span>
          </div>
        </div>
      </div>
    </LegalWrapper>
  );
}
