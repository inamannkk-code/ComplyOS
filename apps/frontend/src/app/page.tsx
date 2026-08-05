'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../components/navbar';
import { BRANDING } from '../config/branding';

import Image from 'next/image';
import Footer from '../components/layout/footer';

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
          <div className="w-16 h-16 shrink-0 overflow-hidden rounded-2xl border border-slate-200 shadow-sm bg-white flex items-center justify-center mb-4">
            <Image
              src={BRANDING.theme.logoUrl}
              alt={BRANDING.appName}
              width={64}
              height={64}
              className="object-contain"
              priority
            />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 mb-1">
            {BRANDING.appName}
          </h1>
          <p className="text-lg font-bold text-blue-600 mb-2">{BRANDING.tagline}</p>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-6">
            {BRANDING.company.attribution}
          </p>

          <p className="text-base text-slate-600 mb-8 max-w-lg">
            {BRANDING.description}. Enterprise practice management and compliance operating platform
            for modern accounting & law firms.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left w-full">
            <div className="p-5 border border-slate-100 bg-slate-50/50 rounded-lg transition-all hover:bg-slate-50">
              <h2 className="font-semibold text-slate-900 mb-1">Backend Server</h2>
              <p className="text-sm text-slate-500 mb-2">
                NestJS API is running at port 4000. Access interactive OpenAPI docs.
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
              <h2 className="font-semibold text-slate-900 mb-1">Database Engine</h2>
              <p className="text-sm text-slate-500 mb-2">
                Prisma PostgreSQL relational structure with tenant isolation.
              </p>
              <code className="text-xs bg-slate-200/60 px-2 py-1 rounded text-slate-700 block w-fit font-mono">
                pnpm db:migrate
              </code>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
