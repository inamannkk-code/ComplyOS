import React from 'react';
import InteractiveLogo from '../../components/interactive-logo';
import { BRANDING } from '../../config/branding';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-slate-900 text-slate-100 font-sans antialiased overflow-hidden">
      {/* Visual side panel - Stripe & Linear inspired */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-slate-950 p-16 flex-col justify-between border-r border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-900/30 via-slate-950 to-slate-950 pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

        <div className="relative z-10">
          <InteractiveLogo />
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-3xl font-extrabold text-white tracking-tight mb-4">
            Practice Management, Reimagined.
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed mb-6">
            Join thousands of Chartered Accountants managing, protecting, and automating compliance
            processes in a single integrated operating system.
          </p>
          <div className="flex flex-col gap-3 text-sm text-slate-300">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 text-xs">
                ✓
              </div>
              <span>Bank-grade Multi-Tenant Data Isolation</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 text-xs">
                ✓
              </div>
              <span>Automated GST, Income Tax & TDS Workflows</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 text-xs">
                ✓
              </div>
              <span>Real-Time Business Intelligence & KPIs</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-500">
          &copy; {new Date().getFullYear()} {BRANDING.appName}. All rights reserved.
        </div>
      </div>

      {/* Main card panel */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between p-8 sm:p-16 relative bg-slate-900">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-blue-900/10 via-transparent to-transparent pointer-events-none" />

        <div className="lg:hidden flex justify-center mb-8">
          <InteractiveLogo />
        </div>

        <div className="w-full max-w-md mx-auto my-auto py-8">
          <div className="bg-slate-950/40 backdrop-blur-xl border border-slate-800 p-8 rounded-2xl shadow-2xl relative z-10">
            {children}
          </div>
        </div>

        {/* Corporate branding required footer */}
        <div className="w-full max-w-md mx-auto text-center mt-8 relative z-10">
          <p className="text-xs text-slate-500 font-medium">Powered by</p>
          <p className="text-sm font-semibold text-slate-300 mt-1">{BRANDING.company.name}</p>
          <p className="text-xs text-slate-500 mt-1">Creators of Enterprise Business Software</p>
        </div>
      </div>
    </div>
  );
}
