'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../components/navbar';
import { BRANDING } from '../config/branding';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const role = typeof window !== 'undefined' ? localStorage.getItem('user-role') : null;
    if (role) {
      if (role === 'Super Admin') router.push('/super-admin/dashboard');
      else if (role === 'Firm Admin') router.push('/admin/dashboard');
      else if (role === 'Partner') router.push('/partner/dashboard');
      else if (role === 'Manager') router.push('/manager/dashboard');
      else if (role === 'Staff') router.push('/staff/dashboard');
      else if (role === 'HR') router.push('/hr/dashboard');
      else if (role === 'Accounts') router.push('/accounts/dashboard');
      else if (role === 'Client') router.push('/client/dashboard');
    }
  }, [router]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      <main className="flex-grow flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-2xl w-full bg-white p-8 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 mb-2">
            {BRANDING.appName}
          </h1>
          <p className="text-lg font-medium text-blue-600 mb-6">{BRANDING.tagline}</p>
          <p className="text-base text-slate-600 mb-8 max-w-lg">
            {BRANDING.description}. The production-grade monorepo foundation is configured. You can
            start developing CRM, Jobs, and Invoices modules by adding packages or features in their
            respective workspaces.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left w-full">
            <div className="p-5 border border-slate-100 bg-slate-50/50 rounded-lg transition-all hover:bg-slate-50">
              <h2 className="font-semibold text-slate-900 mb-1">Backend Server</h2>
              <p className="text-sm text-slate-500 mb-2">
                NestJS api is running at port 4000. Access interactive documentation.
              </p>
              <a
                href="http://localhost:4000/api/docs"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
              >
                Open API Docs &rarr;
              </a>
            </div>
            <div className="p-5 border border-slate-100 bg-slate-50/50 rounded-lg transition-all hover:bg-slate-50">
              <h2 className="font-semibold text-slate-900 mb-1">Database Prisma</h2>
              <p className="text-sm text-slate-500 mb-2">
                Schema models generated. Run migrations via CLI tools.
              </p>
              <code className="text-xs bg-slate-200/60 px-2 py-1 rounded text-slate-700 block w-fit font-mono">
                pnpm db:migrate
              </code>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-400">
        &copy; {new Date().getFullYear()} {BRANDING.company.name}. All rights reserved.
      </footer>
    </div>
  );
}
