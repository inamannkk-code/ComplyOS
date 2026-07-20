'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function TwoFactorPage() {
  const router = useRouter();
  const [token, setToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (token.length < 6) {
      setError('Please enter the complete 6-digit authenticator token');
      return;
    }
    setError('');
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      router.push('/');
    }, 1200);
  };

  return (
    <div>
      <div className="mb-6 text-left">
        <h3 className="text-xl font-bold text-slate-900 mb-1">Two-Factor Authentication</h3>
        <p className="text-xs text-slate-500">
          Open your authenticator app to retrieve your security code
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-600 rounded-lg">
            {error}
          </div>
        )}

        <div className="text-left">
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
            Authenticator Code
          </label>
          <input
            type="text"
            maxLength={6}
            value={token}
            onChange={(e) => setToken(e.target.value.replace(/\D/g, ''))}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-center text-lg font-bold tracking-widest text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
            placeholder="000000"
            required
            disabled={isLoading}
          />
        </div>

        <button
          type="submit"
          className="w-full bg-slate-950 hover:bg-slate-900 active:scale-[0.98] transition-all text-sm font-semibold text-white py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:pointer-events-none"
          disabled={isLoading}
        >
          {isLoading ? 'Verifying...' : 'Verify Token'}
        </button>

        <div className="text-center">
          <a
            href="/auth/login"
            className="text-xs text-slate-500 hover:text-slate-700 transition-colors font-medium"
          >
            Cancel & Return
          </a>
        </div>
      </form>
    </div>
  );
}
