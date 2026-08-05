import React from 'react';
import InteractiveLogo from '../../components/interactive-logo';
import { BRANDING } from '../../config/branding';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 font-sans antialiased overflow-hidden">
      {/* Visual side panel - Apple/Google inspired clean design */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-white p-16 flex-col justify-between border-r border-slate-200">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-50/50 via-slate-50 to-slate-50 pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

        <div className="relative z-10">
          <InteractiveLogo />
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight mb-4">
            Practice Management, Reimagined.
          </h2>
          <p className="text-slate-500 text-sm leading-relaxed mb-6">
            Join thousands of Chartered Accountants managing, protecting, and automating compliance
            processes in a single integrated operating system.
          </p>
          <div className="flex flex-col gap-3 text-sm text-slate-700 font-medium">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 text-xs font-bold">
                ✓
              </div>
              <span>Bank-grade Multi-Tenant Data Isolation</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 text-xs font-bold">
                ✓
              </div>
              <span>Automated GST, Income Tax & TDS Workflows</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 text-xs font-bold">
                ✓
              </div>
              <span>Real-Time Business Intelligence & KPIs</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-400 font-medium">
          <p>
            {BRANDING.company.copyright} {BRANDING.company.rights}
          </p>
          <p className="mt-1 font-semibold text-slate-600">{BRANDING.company.attribution}</p>
        </div>
      </div>

      {/* Main card panel */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between p-8 sm:p-16 relative bg-slate-50">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-blue-50/30 via-transparent to-transparent pointer-events-none" />

        <div className="lg:hidden flex justify-center mb-8">
          <InteractiveLogo />
        </div>

        <div className="w-full max-w-md mx-auto my-auto py-8">
          <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.02)] relative z-10">
            {children}
          </div>
        </div>

        {/* Corporate branding required footer */}
        <div className="w-full max-w-md mx-auto text-center mt-8 relative z-10 space-y-0.5">
          <p className="text-xs font-semibold text-slate-800">{BRANDING.company.attribution}</p>
          <p className="text-[11px] text-slate-400">{BRANDING.company.copyright}</p>
        </div>
      </div>
    </div>
  );
}
