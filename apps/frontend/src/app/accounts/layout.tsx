import React from 'react';
import RoleGuard from '../../components/layout/role-guard';

export default function AccountsLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRole="Accounts">{children}</RoleGuard>;
}
