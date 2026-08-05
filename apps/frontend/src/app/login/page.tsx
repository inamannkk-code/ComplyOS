'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Input, Alert, Card } from '../../components/ui';
import { secureFetch } from '../../config/api';

import Image from 'next/image';
import { BRANDING } from '../../config/branding';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    setError('');
    setIsLoading(true);

    try {
      const response = await secureFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      localStorage.setItem('x-user-id', response.id);
      if (response.tenantId) {
        localStorage.setItem('x-tenant-id', response.tenantId);
      }
      localStorage.setItem('user-email', response.email);
      localStorage.setItem('user-role', response.role);
      localStorage.setItem('user-name', `${response.firstName} ${response.lastName}`);

      const role = response.role;
      if (role === 'Super Admin') {
        router.push('/super-admin/dashboard');
      } else if (role === 'Firm Admin') {
        router.push('/admin/dashboard');
      } else if (role === 'Partner') {
        router.push('/partner/dashboard');
      } else if (role === 'Manager') {
        router.push('/manager/dashboard');
      } else if (role === 'Staff') {
        router.push('/staff/dashboard');
      } else if (role === 'HR') {
        router.push('/hr/dashboard');
      } else if (role === 'Accounts') {
        router.push('/accounts/dashboard');
      } else if (role === 'Client') {
        router.push('/client/dashboard');
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Invalid email address or password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-left">
      <Card className="p-8 max-w-md w-full border border-slate-200/80 shadow-lg space-y-6 bg-white">
        <div className="text-center space-y-2 pb-4 border-b border-slate-100 flex flex-col items-center">
          <div className="w-12 h-12 shrink-0 overflow-hidden rounded-xl border border-slate-200 shadow-sm bg-white flex items-center justify-center mb-1">
            <Image
              src={BRANDING.theme.logoUrl}
              alt={BRANDING.appName}
              width={48}
              height={48}
              className="object-contain"
              priority
            />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{BRANDING.appName}</h2>
          <p className="text-xs font-semibold text-blue-600">{BRANDING.tagline}</p>
          <p className="text-[11px] font-semibold text-slate-400 mt-1">
            {BRANDING.company.attribution}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <Alert variant="error">{error}</Alert>}

          <Input
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@abcfirm.com"
            required
            disabled={isLoading}
          />

          <div className="text-left relative">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Password
              </label>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-12 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
                placeholder="••••••••"
                required
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-700 transition-colors text-xs font-medium"
                disabled={isLoading}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full py-2.5"
            isLoading={isLoading}
            disabled={isLoading}
          >
            Sign In to Console
          </Button>
        </form>

        <div className="text-center text-[10px] font-semibold text-slate-400 border-t border-slate-100 pt-4">
          {BRANDING.company.attribution}
        </div>
      </Card>
    </div>
  );
}
