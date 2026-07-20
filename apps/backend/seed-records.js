const fs = require('fs');
const path = require('path');
try {
  const dotenvFile = fs.readFileSync(path.join(__dirname, '../../.env'), 'utf8');
  dotenvFile.split('\n').forEach((line) => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      const key = match[1];
      let value = match[2] || '';
      if (value.length > 0 && value.charAt(0) === '"' && value.charAt(value.length - 1) === '"') {
        value = value.replace(/\\n/gm, '\n');
      }
      process.env[key] = value.replace(/(^['"]|['"]$)/g, '').trim();
    }
  });
} catch (e) {
  console.error('No dotenv read: ', e.message);
}

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const user = await prisma.user.findFirst();
  const tenant = await prisma.tenant.findFirst();
  if (!user || !tenant) {
    console.error('User or Tenant missing. Run seed script first.');
    return;
  }

  console.log('Seeding clients, events, workflows and reports...');

  // Acme Client
  const clientAcme = await prisma.client.upsert({
    where: { pan: 'AACCA1234A' },
    update: {},
    create: {
      tenantId: tenant.id,
      legalName: 'Acme Corporation India Pvt Ltd',
      tradeName: 'Acme India',
      businessType: 'PRIVATE_LIMITED',
      pan: 'AACCA1234A',
      tan: 'MUMA12345B',
      gstin: '27AACCA1234A1Z1',
      cin: 'U72200MH2026PTC123456',
      billingAddress: '404, Raheja Chambers, Nariman Point, Mumbai - 400021',
      stateCode: '27',
      isActive: true,
      createdBy: user.id,
    },
  });

  // Bharat Client
  const clientBharat = await prisma.client.upsert({
    where: { pan: 'BHELA5678B' },
    update: {},
    create: {
      tenantId: tenant.id,
      legalName: 'Bharat Heavy Electricals Ltd',
      tradeName: 'BHEL',
      businessType: 'PUBLIC_LIMITED',
      pan: 'BHELA5678B',
      tan: 'DELB56789C',
      gstin: '07BHELA5678B1Z2',
      cin: 'L74899DL1964GOI004281',
      billingAddress: 'BHEL House, Siri Fort, New Delhi - 110049',
      stateCode: '07',
      isActive: true,
      createdBy: user.id,
    },
  });

  // Craact Client
  const clientCraact = await prisma.client.upsert({
    where: { pan: 'CTAAC9012C' },
    update: {},
    create: {
      tenantId: tenant.id,
      legalName: 'Craact Tech Solutions LLP',
      tradeName: 'Craact Technologies',
      businessType: 'LLP',
      pan: 'CTAAC9012C',
      tan: 'CHET90123D',
      gstin: '33CTAAC9012C1Z3',
      billingAddress: '8/12, Anna Salai, Guindy, Chennai - 600032',
      stateCode: '33',
      isActive: true,
      createdBy: user.id,
    },
  });

  console.log('Seeding compliance events...');
  const events = [
    {
      clientId: clientAcme.id,
      name: 'GSTR-1 Filing July 2026',
      category: 'GST',
      financialYear: '2026-27',
      applicableLaw: 'CGST Act 2017',
      dueDate: new Date('2026-08-11'),
      status: 'PENDING',
      priority: 'HIGH',
      description: 'Monthly GST outward supply return filing.',
    },
    {
      clientId: clientAcme.id,
      name: 'GSTR-3B Filing July 2026',
      category: 'GST',
      financialYear: '2026-27',
      applicableLaw: 'CGST Act 2017',
      dueDate: new Date('2026-08-20'),
      status: 'PENDING',
      priority: 'CRITICAL',
      description: 'Monthly GST consolidated return filing and tax payment.',
    },
    {
      clientId: clientBharat.id,
      name: 'Q1 TDS Return Form 26Q',
      category: 'TDS',
      financialYear: '2026-27',
      applicableLaw: 'Income Tax Act 1961',
      dueDate: new Date('2026-07-31'),
      status: 'PENDING',
      priority: 'HIGH',
      description: 'Quarterly statement of tax deducted at source on salary payments.',
    },
    {
      clientId: clientCraact.id,
      name: 'ITR-6 Assessment Year 2026-27',
      category: 'INCOME_TAX',
      financialYear: '2026-27',
      applicableLaw: 'Income Tax Act 1961',
      dueDate: new Date('2026-10-31'),
      status: 'COMPLETED',
      priority: 'MEDIUM',
      description: 'Annual Income Tax Return filing for corporate assessess.',
    },
    {
      clientId: clientAcme.id,
      name: 'ROC Form AOC-4 Filing',
      category: 'ROC',
      financialYear: '2026-27',
      applicableLaw: 'Companies Act 2013',
      dueDate: new Date('2026-11-30'),
      status: 'PENDING',
      priority: 'MEDIUM',
      description: 'Annual filing of financial statement of the company.',
    },
  ];

  for (const ev of events) {
    const existing = await prisma.complianceEvent.findFirst({
      where: {
        tenantId: tenant.id,
        clientId: ev.clientId,
        name: ev.name,
        category: ev.category,
      },
    });
    if (!existing) {
      await prisma.complianceEvent.create({
        data: {
          tenantId: tenant.id,
          clientId: ev.clientId,
          name: ev.name,
          category: ev.category,
          financialYear: ev.financialYear,
          applicableLaw: ev.applicableLaw,
          dueDate: ev.dueDate,
          status: ev.status,
          priority: ev.priority,
          description: ev.description,
          createdBy: user.id,
          assigneeId: user.id,
        },
      });
    }
  }

  console.log('Seeding workflows templates...');
  const workflowTemplates = [
    {
      name: 'GST Filing Pipeline',
      description: 'Automated workflow stages for clients GST filings verification and signoffs',
      triggerType: 'MANUAL',
      status: 'ACTIVE',
      definition: {
        nodes: [
          { id: '1', type: 'input', data: { label: 'Reconciliation Started' } },
          { id: '2', type: 'process', data: { label: 'Draft Returns Generated' } },
          { id: '3', type: 'approval', data: { label: 'Partner Review' } },
          { id: '4', type: 'output', data: { label: 'GST Portal Submission' } },
        ],
        edges: [
          { id: 'e1-2', source: '1', target: '2' },
          { id: 'e2-3', source: '2', target: '3' },
          { id: 'e3-4', source: '3', target: '4' },
        ],
      },
    },
    {
      name: 'Income Tax Audits Workflow',
      description: 'Corporate Tax audit processes and Form 3CD declarations pipeline',
      triggerType: 'MANUAL',
      status: 'ACTIVE',
      definition: {
        nodes: [
          { id: '1', type: 'input', data: { label: 'Data Collection' } },
          { id: '2', type: 'process', data: { label: 'Drafting Audit Report' } },
          { id: '3', type: 'approval', data: { label: 'Assessee Signoff' } },
        ],
        edges: [
          { id: 'e1-2', source: '1', target: '2' },
          { id: 'e2-3', source: '2', target: '3' },
        ],
      },
    },
  ];

  for (const wf of workflowTemplates) {
    const existing = await prisma.workflowDefinition.findFirst({
      where: {
        tenantId: tenant.id,
        name: wf.name,
      },
    });
    if (!existing) {
      await prisma.workflowDefinition.create({
        data: {
          tenantId: tenant.id,
          name: wf.name,
          description: wf.description,
          triggerType: wf.triggerType,
          status: wf.status,
          definition: wf.definition,
        },
      });
    }
  }

  console.log('Seeding reports templates...');
  const reportTemplates = [
    {
      name: 'GST Filings Trend Q1',
      description: 'Analysis of monthly GSTR returns completion and tax outflows',
      queryConfig: { category: 'GST', limit: 50 },
    },
    {
      name: 'TDS Deductions Audit Summary',
      description: 'Consolidated deductors, challans payments, and late fees ledger',
      queryConfig: { category: 'TDS', limit: 100 },
    },
  ];

  for (const rep of reportTemplates) {
    const existing = await prisma.biReport.findFirst({
      where: {
        tenantId: tenant.id,
        name: rep.name,
      },
    });
    if (!existing) {
      await prisma.biReport.create({
        data: {
          tenantId: tenant.id,
          name: rep.name,
          description: rep.description,
          queryConfig: rep.queryConfig,
        },
      });
    }
  }

  console.log('Mock database seeding completed.');
}

run()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
