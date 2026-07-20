import React from 'react';
import RoleGuard from '../../components/layout/role-guard';

export default function ManagerLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRole="Manager">{children}</RoleGuard>;
}
