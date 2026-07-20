'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Input, Alert } from '../../../components/ui';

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
          <Alert variant="success">
            Password reset link has been dispatched to <strong>{email}</strong>. Please check your
            inbox or spam folders.
          </Alert>
          <Button
            variant="secondary"
            onClick={() => router.push('/auth/login')}
            className="w-full py-2.5"
          >
            Back to login
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            required
            disabled={isLoading}
          />

          <Button
            type="submit"
            className="w-full py-2.5"
            isLoading={isLoading}
            disabled={isLoading}
          >
            Send Reset Link
          </Button>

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
