'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import InteractiveLogo from '../interactive-logo';
import { BRANDING } from '../../config/branding';

export default function LegalWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const links = [
    { name: 'About', path: '/about' },
    { name: 'Legal Notice', path: '/legal' },
    { name: 'Privacy Policy', path: '/privacy' },
    { name: 'Terms of Service', path: '/terms' },
    { name: 'License Information', path: '/license' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between py-12 px-6 sm:px-8">
      <div className="max-w-4xl w-full mx-auto space-y-8">
        {/* Header branding */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-slate-200 pb-6 gap-4">
          <div className="flex items-center gap-3">
            <InteractiveLogo />
            <div className="flex flex-col text-left">
              <span className="font-bold text-slate-900 text-lg tracking-tight leading-none">
                {BRANDING.appName}
              </span>
              <span className="text-xs text-slate-400 font-semibold mt-1">{BRANDING.tagline}</span>
            </div>
          </div>
          <Link
            href="/dashboard"
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 border border-slate-200 bg-white px-3 py-1.5 rounded-lg shadow-sm transition-colors text-center"
          >
            &larr; Back to Console
          </Link>
        </div>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Navigation panel */}
          <nav className="flex flex-row md:flex-col gap-2 overflow-x-auto pb-2 md:pb-0 border-b md:border-b-0 border-slate-100">
            {links.map((link) => {
              const isActive = pathname === link.path;
              return (
                <Link
                  key={link.path}
                  href={link.path}
                  className={`text-xs font-semibold px-3 py-2 rounded-lg transition-all whitespace-nowrap text-left ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Legal details body */}
          <main className="md:col-span-3 bg-white border border-slate-200/80 rounded-2xl p-8 shadow-sm text-left">
            {children}
          </main>
        </div>
      </div>

      {/* Footer copyright */}
      <footer className="max-w-4xl w-full mx-auto text-center border-t border-slate-200/60 pt-6 mt-12 text-xs text-slate-400 space-y-1">
        <p className="font-semibold text-slate-700">{BRANDING.company.attribution}</p>
        <p className="text-[11px]">
          {BRANDING.company.copyright} {BRANDING.company.rights}
        </p>
      </footer>
    </div>
  );
}
