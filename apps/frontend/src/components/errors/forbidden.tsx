'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Card, Button } from '../ui';

export default function ForbiddenPage() {
  const router = useRouter();

  const handleReturn = () => {
    const role = typeof window !== 'undefined' ? localStorage.getItem('user-role') : null;
    if (role === 'Super Admin') router.push('/super-admin/dashboard');
    else if (role === 'Firm Admin') router.push('/admin/dashboard');
    else if (role === 'Partner') router.push('/partner/dashboard');
    else if (role === 'Manager') router.push('/manager/dashboard');
    else if (role === 'Staff') router.push('/staff/dashboard');
    else if (role === 'HR') router.push('/hr/dashboard');
    else if (role === 'Accounts') router.push('/accounts/dashboard');
    else if (role === 'Client') router.push('/client/dashboard');
    else {
      // Clear session and return to login
      localStorage.clear();
      router.push('/login');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-left">
      <Card className="p-8 max-w-md w-full border border-slate-200/80 shadow-lg text-center space-y-6">
        <div className="mx-auto w-16 h-16 rounded-full bg-rose-50 flex items-center justify-center text-rose-600 text-3xl">
          ⚠️
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-900">403 - Forbidden Access</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            You are not authorized to access this workspace dashboard. Access rights are restricted
            to authorized credentials.
          </p>
        </div>
        <div className="pt-2 flex flex-col gap-2">
          <Button onClick={handleReturn} className="w-full">
            Return to Active Workspace
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              localStorage.clear();
              router.push('/login');
            }}
            className="w-full"
          >
            Sign Out
          </Button>
        </div>
      </Card>
    </div>
  );
}
