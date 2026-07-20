'use client';

import React from 'react';
import LegalWrapper from '../../components/layout/legal-wrapper';
import { BRANDING } from '../../config/branding';

export default function LicensePage() {
  return (
    <LegalWrapper>
      <div className="space-y-6 text-left">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">License Information</h2>
          <p className="text-xs text-slate-500 font-semibold mt-1">
            Enterprise Software Deployment & Third-Party Attributions
          </p>
        </div>
        <div className="border-t border-slate-100 pt-5 space-y-4 text-xs text-slate-600 leading-relaxed">
          <p>
            {BRANDING.appName} is proprietary commercial software licensed to authorized
            enterprises. All legal ownership belongs to {BRANDING.company.name}.
          </p>
          <h3 className="text-xs font-bold text-slate-800">1. SaaS Distribution</h3>
          <p>
            This deployment is hosted on secure virtual cloud nodes. Redistribution, packaging into
            Docker containers for public dissemination, or cloning the Git repos is prohibited.
          </p>
          <h3 className="text-xs font-bold text-slate-800">2. Third-Party Licenses</h3>
          <p>
            Libraries used in this codebase (including React, Next.js, and Prisma) are subject to
            their respective MIT and Apache open source license grants.
          </p>
        </div>
      </div>
    </LegalWrapper>
  );
}
