import React from 'react';
import RoleGuard from '../../components/layout/role-guard';

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRole="Staff">{children}</RoleGuard>;
}
