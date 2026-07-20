import React from 'react';
import RoleGuard from '../../components/layout/role-guard';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRole="Client">{children}</RoleGuard>;
}
