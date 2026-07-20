'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Input, Alert } from '../../../components/ui';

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
      router.push('/dashboard');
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
        {error && <Alert variant="error">{error}</Alert>}

        <Input
          label="Authenticator Code"
          type="text"
          maxLength={6}
          value={token}
          onChange={(e) => setToken(e.target.value.replace(/\D/g, ''))}
          className="text-center text-lg font-bold tracking-widest"
          placeholder="000000"
          required
          disabled={isLoading}
        />

        <Button type="submit" className="w-full py-2.5" isLoading={isLoading} disabled={isLoading}>
          Verify Token
        </Button>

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
