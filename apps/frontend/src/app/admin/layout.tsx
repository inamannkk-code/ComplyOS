import React from 'react';
import RoleGuard from '../../components/layout/role-guard';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRole="Firm Admin">{children}</RoleGuard>;
}
