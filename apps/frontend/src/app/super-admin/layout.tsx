import React from 'react';
import RoleGuard from '../../components/layout/role-guard';

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRole="Super Admin">{children}</RoleGuard>;
}
