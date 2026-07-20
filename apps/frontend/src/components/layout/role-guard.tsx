'use client';

import React, { useEffect, useState } from 'react';
import AppShell from './app-shell';
import ForbiddenPage from '../errors/forbidden';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRole: string;
}

export default function RoleGuard({ children, allowedRole }: RoleGuardProps) {
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    const role = typeof window !== 'undefined' ? localStorage.getItem('user-role') : null;
    if (role === allowedRole) {
      setIsAuthorized(true);
    } else {
      setIsAuthorized(false);
    }
  }, [allowedRole]);

  if (isAuthorized === null) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-xs font-semibold text-slate-400">
        Checking workspace authorization credentials...
      </div>
    );
  }

  if (!isAuthorized) {
    return <ForbiddenPage />;
  }

  return <AppShell>{children}</AppShell>;
}
