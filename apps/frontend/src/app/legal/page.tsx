'use client';

import React from 'react';
import LegalWrapper from '../../components/layout/legal-wrapper';
import { BRANDING } from '../../config/branding';

export default function LegalPage() {
  return (
    <LegalWrapper>
      <div className="space-y-6 text-left">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Legal Notice</h2>
          <p className="text-xs text-slate-500 font-semibold mt-1">
            Proprietary Software Rights & Restrictions
          </p>
        </div>
        <div className="border-t border-slate-100 pt-5 space-y-4 text-xs text-slate-600 leading-relaxed">
          <p className="font-bold text-slate-800">Copyright &copy; 2026 {BRANDING.company.name}.</p>
          <p>{BRANDING.appName} is proprietary software.</p>
          <p className="bg-red-50/50 border border-red-100 rounded-xl p-4 text-red-800">
            Unauthorized copying, reverse engineering, redistribution, modification, resale, or
            commercial use of this software is strictly prohibited without written permission from{' '}
            {BRANDING.company.name}.
          </p>
        </div>
      </div>
    </LegalWrapper>
  );
}
