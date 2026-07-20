'use client';

import React from 'react';
import LegalWrapper from '../../components/layout/legal-wrapper';
import { BRANDING } from '../../config/branding';

export default function TermsPage() {
  return (
    <LegalWrapper>
      <div className="space-y-6 text-left">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Terms of Service</h2>
          <p className="text-xs text-slate-500 font-semibold mt-1">
            Enterprise Licensing Agreement & API Terms
          </p>
        </div>
        <div className="border-t border-slate-100 pt-5 space-y-4 text-xs text-slate-600 leading-relaxed">
          <p>
            By deploying or using {BRANDING.appName}, you agree to comply with this Terms of Service
            agreement. The software is owned and managed by {BRANDING.company.name}.
          </p>
          <h3 className="text-xs font-bold text-slate-800">1. License Grant</h3>
          <p>
            Subject to payment of SaaS fees, {BRANDING.company.name} grants you a non-exclusive,
            non-transferable license to access the compliance automation console.
          </p>
          <h3 className="text-xs font-bold text-slate-800">2. Prohibited Exploitation</h3>
          <p>
            Reverse engineering, sub-licensing, or using the tenant orchestration system to run
            competing compliance platforms is strictly prohibited.
          </p>
        </div>
      </div>
    </LegalWrapper>
  );
}
