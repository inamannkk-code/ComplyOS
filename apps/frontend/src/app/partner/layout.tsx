import React from 'react';
import RoleGuard from '../../components/layout/role-guard';

export default function PartnerLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRole="Partner">{children}</RoleGuard>;
}
