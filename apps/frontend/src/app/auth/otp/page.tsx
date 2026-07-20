'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function OtpPage() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 6) {
      setError('Please enter the complete 6-digit verification code');
      return;
    }
    setError('');
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      router.push('/auth/2fa');
    }, 1200);
  };

  return (
    <div>
      <div className="mb-6 text-left">
        <h3 className="text-xl font-bold text-white mb-2">Security Verification</h3>
        <p className="text-xs text-slate-400">
          We have sent a 6-digit verification code to your registered email address
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-950/50 border border-red-800 text-xs text-red-400 rounded-lg">
            {error}
          </div>
        )}

        <div className="text-left">
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Verification Code
          </label>
          <input
            type="text"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-center text-lg font-bold tracking-widest text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
            placeholder="000000"
            required
            disabled={isLoading}
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-500 active:scale-[0.98] transition-all text-sm font-semibold text-white py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:pointer-events-none"
          disabled={isLoading}
        >
          {isLoading ? 'Verifying...' : 'Verify & Continue'}
        </button>

        <div className="text-center text-xs text-slate-400">
          Didn't receive the email?{' '}
          <button
            type="button"
            className="text-blue-500 hover:text-blue-400 font-semibold"
            disabled={isLoading}
          >
            Resend Code
          </button>
        </div>
      </form>
    </div>
  );
}
