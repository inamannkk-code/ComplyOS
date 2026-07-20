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
        <h3 className="text-xl font-bold text-white mb-2">Reset Password</h3>
        <p className="text-xs text-slate-400">
          Enter your email address to receive password reset instructions
        </p>
      </div>

      {success ? (
        <div className="text-left space-y-4">
          <div className="p-4 bg-blue-950/40 border border-blue-800 text-xs text-blue-300 rounded-lg">
            Password reset link has been dispatched to <strong>{email}</strong>. Please check your
            inbox or spam folders.
          </div>
          <button
            onClick={() => router.push('/auth/login')}
            className="w-full bg-slate-800 hover:bg-slate-700 transition-all text-xs font-semibold text-white py-2.5 rounded-lg text-center"
          >
            Back to login
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="text-left">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
              placeholder="name@company.com"
              required
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-500 active:scale-[0.98] transition-all text-sm font-semibold text-white py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:pointer-events-none"
            disabled={isLoading}
          >
            {isLoading ? 'Sending link...' : 'Send Reset Link'}
          </button>

          <div className="text-center">
            <a
              href="/auth/login"
              className="text-xs text-slate-400 hover:text-slate-300 transition-colors"
            >
              Remembered your password? Sign in
            </a>
          </div>
        </form>
      )}
    </div>
  );
}
