import React from 'react';
import RoleGuard from '../../components/layout/role-guard';

export default function HrLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRole="HR">{children}</RoleGuard>;
}
