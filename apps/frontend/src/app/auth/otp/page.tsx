'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Input, Alert } from '../../../components/ui';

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
        <h3 className="text-xl font-bold text-slate-900 mb-1">Security Verification</h3>
        <p className="text-xs text-slate-500">
          We have sent a 6-digit verification code to your registered email address
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}

        <Input
          label="Verification Code"
          type="text"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
          className="text-center text-lg font-bold tracking-widest"
          placeholder="000000"
          required
          disabled={isLoading}
        />

        <Button type="submit" className="w-full py-2.5" isLoading={isLoading} disabled={isLoading}>
          Verify & Continue
        </Button>

        <div className="text-center text-xs text-slate-500">
          Didn't receive the email?{' '}
          <button
            type="button"
            className="text-blue-600 hover:text-blue-700 font-semibold"
            disabled={isLoading}
          >
            Resend Code
          </button>
        </div>
      </form>
    </div>
  );
}
