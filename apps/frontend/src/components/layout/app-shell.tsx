'use client';

import React, { useState } from 'react';
import Sidebar from './sidebar';
import TopNav from './top-nav';
import Footer from './footer';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Sidebar navigation panel */}
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      {/* Main console content wrapper */}
      <div className="lg:pl-64 flex-grow flex flex-col">
        {/* Top header navigation */}
        <TopNav onMenuClick={() => setSidebarOpen(true)} />

        {/* Dynamic viewport children body */}
        <main className="flex-grow p-6 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>

        {/* Standard branded console footer */}
        <Footer />
      </div>
    </div>
  );
}
