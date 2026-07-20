import React from 'react';
import InteractiveLogo from './interactive-logo';
import { BRANDING } from '../config/branding';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <InteractiveLogo />
          <nav className="hidden md:flex items-center gap-6">
            <a
              href="#"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              Workspace
            </a>
            <a
              href="#"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              Features
            </a>
            <a
              href="#"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              Analytics
            </a>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden sm:inline-block text-xs text-slate-400 font-medium bg-slate-50 px-2.5 py-1.5 rounded-full border border-slate-100">
            Proudly Powered by {BRANDING.company.name}
          </span>
          <a
            href="/login"
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 transition-all rounded-md shadow-sm flex items-center justify-center"
          >
            Launch Console
          </a>
        </div>
      </div>
    </header>
  );
}
