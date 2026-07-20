'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setError('');
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setSuccess(true);
    }, 1200);
  };

  return (
    <div>
      <div className="mb-6 text-left">
        <h3 className="text-xl font-bold text-slate-900 mb-1">Set New Password</h3>
        <p className="text-xs text-slate-500">Choose a strong password for your ComplyOS account</p>
      </div>

      {success ? (
        <div className="text-left space-y-4">
          <div className="p-4 bg-green-50 border border-green-100 text-xs text-green-700 rounded-lg">
            Password has been reset successfully. You can now login with your new credentials.
          </div>
          <button
            onClick={() => router.push('/auth/login')}
            className="w-full bg-slate-950 hover:bg-slate-900 transition-all text-sm font-semibold text-white py-2.5 rounded-lg text-center"
          >
            Go to Login
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-600 rounded-lg">
              {error}
            </div>
          )}

          <div className="text-left">
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
              New Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
              placeholder="••••••••"
              required
              disabled={isLoading}
            />
          </div>

          <div className="text-left">
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
              Confirm New Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
              placeholder="••••••••"
              required
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-slate-950 hover:bg-slate-900 active:scale-[0.98] transition-all text-sm font-semibold text-white py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:pointer-events-none"
            disabled={isLoading}
          >
            {isLoading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      )}
    </div>
  );
}
