'use client';

import React from 'react';
import LegalWrapper from '../../components/layout/legal-wrapper';
import { BRANDING } from '../../config/branding';

export default function PrivacyPage() {
  return (
    <LegalWrapper>
      <div className="space-y-6 text-left">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Privacy Policy</h2>
          <p className="text-xs text-slate-500 font-semibold mt-1">
            Data Governance & Secure Multi-Tenant Isolation
          </p>
        </div>
        <div className="border-t border-slate-100 pt-5 space-y-4 text-xs text-slate-600 leading-relaxed">
          <p>
            At {BRANDING.company.name}, we hold the privacy of your corporate compliance data to the
            highest standards. All customer database environments are strictly isolated.
          </p>
          <h3 className="text-xs font-bold text-slate-800">1. Data Storage & Security</h3>
          <p>
            We process logs, financial tax forms, and access records for the sole purpose of
            automating GST and corporate filings. No data is shared with external third parties
            without consent.
          </p>
          <h3 className="text-xs font-bold text-slate-800">2. Encryption Standards</h3>
          <p>
            All connection hooks and api logs are encrypted in transit using TLS 1.3 and at rest
            using AES-256 standards.
          </p>
        </div>
      </div>
    </LegalWrapper>
  );
}
