'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setSuccess(true);
    }, 1200);
  };

  return (
    <div>
      <div className="mb-6 text-left">
        <h3 className="text-xl font-bold text-slate-900 mb-1">Reset Password</h3>
        <p className="text-xs text-slate-500">
          Enter your email address to receive password reset instructions
        </p>
      </div>

      {success ? (
        <div className="text-left space-y-4">
          <div className="p-4 bg-blue-50 border border-blue-100 text-xs text-blue-700 rounded-lg">
            Password reset link has been dispatched to <strong>{email}</strong>. Please check your
            inbox or spam folders.
          </div>
          <button
            onClick={() => router.push('/auth/login')}
            className="w-full bg-slate-100 hover:bg-slate-200 transition-all text-xs font-semibold text-slate-700 py-2.5 rounded-lg text-center"
          >
            Back to login
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="text-left">
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
              placeholder="name@company.com"
              required
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-slate-950 hover:bg-slate-900 active:scale-[0.98] transition-all text-sm font-semibold text-white py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:pointer-events-none"
            disabled={isLoading}
          >
            {isLoading ? 'Sending link...' : 'Send Reset Link'}
          </button>

          <div className="text-center">
            <a
              href="/auth/login"
              className="text-xs text-slate-500 hover:text-slate-700 transition-colors font-medium"
            >
              Remembered your password? Sign in
            </a>
          </div>
        </form>
      )}
    </div>
  );
}
