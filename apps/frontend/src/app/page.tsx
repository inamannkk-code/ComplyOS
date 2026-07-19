import React from 'react';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-lg">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm lg:flex">
        <p className="fixed left-0 top-0 flex w-full justify-center border-b border-border bg-bg-surface pb-6 pt-8 backdrop-blur-2xl lg:static lg:w-auto lg:rounded-md lg:border lg:p-md">
          ComplyOS Workspace Foundation
        </p>
      </div>

      <div className="flex flex-col items-center justify-center flex-grow text-center max-w-xl">
        <h1 className="text-4xl font-semibold tracking-tight text-primary mb-md">
          ComplyOS Architecture v1.0
        </h1>
        <p className="text-base mb-lg text-slate-600">
          The production-grade monorepo foundation is configured. You can start developing CRM,
          Jobs, and Invoices modules by adding packages or features in their respective workspaces.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-md text-left w-full">
          <div className="p-md border border-border bg-bg-surface rounded-md">
            <h2 className="font-semibold mb-xs text-primary">Backend Server</h2>
            <p className="text-xs text-slate-500">
              NestJS api is running at port 4000. Access docs at <code>/api/docs</code>.
            </p>
          </div>
          <div className="p-md border border-border bg-bg-surface rounded-md">
            <h2 className="font-semibold mb-xs text-primary">Database Prisma</h2>
            <p className="text-xs text-slate-500">
              Schema models generated. Run migrations via <code>pnpm db:migrate</code>.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
