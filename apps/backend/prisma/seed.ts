import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

const staticPermissions = [
  { code: 'client:create', description: 'Create new client accounts' },
  { code: 'client:read', description: 'Read client account profiles' },
  { code: 'client:update', description: 'Update client account details' },
  { code: 'client:delete', description: 'Delete client accounts' },
  { code: 'client:export', description: 'Export client accounts list' },
  { code: 'client:import', description: 'Import client accounts list' },
  { code: 'invoice:create', description: 'Generate billing invoices' },
  { code: 'invoice:read', description: 'Read billing invoices details' },
  { code: 'invoice:update', description: 'Modify billing invoices' },
  { code: 'invoice:delete', description: 'Void or delete billing invoices' },
  { code: 'invoice:approve', description: 'Approve generated invoices' },
  { code: 'invoice:export', description: 'Export billing invoices summaries' },
  { code: 'job:create', description: 'Generate active jobs from templates' },
  { code: 'job:read', description: 'Read active jobs' },
  { code: 'job:update', description: 'Update active jobs status' },
  { code: 'job:delete', description: 'Cancel active jobs' },
  { code: 'job:approve', description: 'Signoff or approve job review stages' },
  { code: 'dms:create', description: 'Upload documents to secure vault' },
  { code: 'dms:read', description: 'View documents in secure cabinets' },
  { code: 'dms:delete', description: 'Remove files from secure vault' },
  { code: 'dms:export', description: 'Create secure sharing links for files' },
];

async function main() {
  console.log('Cleaning up existing transactional records...');
  await prisma.payment.deleteMany().catch(() => {});
  await prisma.invoice.deleteMany().catch(() => {});
  await prisma.document.deleteMany().catch(() => {});
  await prisma.attendance.deleteMany().catch(() => {});
  await prisma.integrationConfig.deleteMany().catch(() => {});
  await prisma.systemAuditLog.deleteMany().catch(() => {});

  console.log('Seeding system permissions...');
  for (const perm of staticPermissions) {
    await prisma.permission.upsert({
      where: { code: perm.code },
      update: { description: perm.description },
      create: perm,
    });
  }
  console.log('Permissions seeded successfully.');

  // Create system tenant and Super Admin
  console.log('Seeding Super Admin and system tenant...');
  const systemTenant = await prisma.tenant.upsert({
    where: { subdomain: 'system' },
    update: {},
    create: {
      name: 'ComplyOS Platform System',
      subdomain: 'system',
      status: 'ACTIVE',
    },
  });

  const superAdminRole = await prisma.role.upsert({
    where: {
      tenantId_name: {
        tenantId: systemTenant.id,
        name: 'Super Admin',
      },
    },
    update: {},
    create: {
      tenantId: systemTenant.id,
      name: 'Super Admin',
      description: 'System Administrator with full access rights',
      isSystem: true,
    },
  });

  const allPermissions = await prisma.permission.findMany();
  for (const perm of allPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: superAdminRole.id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: {
        roleId: superAdminRole.id,
        permissionId: perm.id,
      },
    });
  }

  const defaultPasswordHash = await argon2.hash('Password123!');

  const superAdminUser = await prisma.user.upsert({
    where: { email: 'superadmin@complyos.com' },
    update: { passwordHash: defaultPasswordHash },
    create: {
      tenantId: systemTenant.id,
      email: 'superadmin@complyos.com',
      passwordHash: defaultPasswordHash,
      firstName: 'Platform',
      lastName: 'Superadmin',
      status: 'ACTIVE',
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: superAdminUser.id,
        roleId: superAdminRole.id,
      },
    },
    update: {},
    create: {
      userId: superAdminUser.id,
      roleId: superAdminRole.id,
    },
  });

  // Create ABC Firm tenant
  console.log('Seeding ABC Firm tenant...');
  const abcTenant = await prisma.tenant.upsert({
    where: { subdomain: 'abc' },
    update: {},
    create: {
      name: 'ABC & Co. Chartered Accountants',
      subdomain: 'abc',
      status: 'ACTIVE',
    },
  });

  // Create branches
  console.log('Seeding branches...');
  const headOffice = await prisma.branch.upsert({
    where: {
      tenantId_code: {
        tenantId: abcTenant.id,
        code: 'MUM-HO',
      },
    },
    update: {},
    create: {
      tenantId: abcTenant.id,
      name: 'Mumbai Head Office',
      code: 'MUM-HO',
      address: 'Mumbai Headquarters Office',
      status: 'ACTIVE',
    },
  });

  await prisma.branch.upsert({
    where: {
      tenantId_code: {
        tenantId: abcTenant.id,
        code: 'DEL-BO',
      },
    },
    update: {},
    create: {
      tenantId: abcTenant.id,
      name: 'Delhi Branch Office',
      code: 'DEL-BO',
      address: 'Delhi Branch Office Suite',
      status: 'ACTIVE',
    },
  });

  // Create departments
  console.log('Seeding departments...');
  const depts = [
    { name: 'Taxation', code: 'TAX' },
    { name: 'Audit & Assurance', code: 'AUD' },
    { name: 'Corporate Advisory', code: 'CORP' },
    { name: 'HR & Admin', code: 'HR' },
    { name: 'Accounts', code: 'ACCT' },
    { name: 'External', code: 'EXT' },
  ];

  for (const dept of depts) {
    await prisma.department.upsert({
      where: {
        tenantId_code: {
          tenantId: abcTenant.id,
          code: dept.code,
        },
      },
      update: { name: dept.name },
      create: {
        tenantId: abcTenant.id,
        name: dept.name,
        code: dept.code,
      },
    });
  }

  // Create Firm roles in ABC Firm
  console.log('Seeding ABC Firm roles...');
  const roleNames = ['Firm Admin', 'Partner', 'Manager', 'Staff', 'HR', 'Accounts', 'Client'];
  const abcRoles: Record<string, any> = {};

  for (const roleName of roleNames) {
    const role = await prisma.role.upsert({
      where: {
        tenantId_name: {
          tenantId: abcTenant.id,
          name: roleName,
        },
      },
      update: {},
      create: {
        tenantId: abcTenant.id,
        name: roleName,
        description: `${roleName} role inside ABC Firm`,
        isSystem: roleName === 'Firm Admin',
      },
    });
    abcRoles[roleName] = role;

    // Link all permissions to Firm Admin, Partner, Manager roles
    if (['Firm Admin', 'Partner', 'Manager'].includes(roleName)) {
      for (const perm of allPermissions) {
        await prisma.rolePermission.upsert({
          where: {
            roleId_permissionId: {
              roleId: role.id,
              permissionId: perm.id,
            },
          },
          update: {},
          create: {
            roleId: role.id,
            permissionId: perm.id,
          },
        });
      }
    }
  }

  // Seeding requested demo users
  console.log('Seeding demo users...');
  const demoUsers = [
    {
      email: 'admin@abcfirm.com',
      role: 'Firm Admin',
      firstName: 'John',
      lastName: 'Doe',
      designation: 'Managing Partner',
      departmentCode: 'CORP',
      rate: 5000,
    },
    {
      email: 'partner@abcfirm.com',
      role: 'Partner',
      firstName: 'Alice',
      lastName: 'Smith',
      designation: 'Senior Partner',
      departmentCode: 'TAX',
      rate: 4500,
    },
    {
      email: 'manager@abcfirm.com',
      role: 'Manager',
      firstName: 'Bob',
      lastName: 'Johnson',
      designation: 'Audit Manager',
      departmentCode: 'AUD',
      rate: 3000,
    },
    {
      email: 'staff1@abcfirm.com',
      role: 'Staff',
      firstName: 'Charlie',
      lastName: 'Brown',
      designation: 'Audit Associate',
      departmentCode: 'AUD',
      rate: 1500,
    },
    {
      email: 'staff2@abcfirm.com',
      role: 'Staff',
      firstName: 'Diana',
      lastName: 'Prince',
      designation: 'Tax Consultant',
      departmentCode: 'TAX',
      rate: 1500,
    },
    {
      email: 'hr@abcfirm.com',
      role: 'HR',
      firstName: 'Emma',
      lastName: 'Watson',
      designation: 'HR Specialist',
      departmentCode: 'HR',
      rate: 2000,
    },
    {
      email: 'accounts@abcfirm.com',
      role: 'Accounts',
      firstName: 'Fred',
      lastName: 'Flintstone',
      designation: 'Senior Accountant',
      departmentCode: 'ACCT',
      rate: 2200,
    },
    {
      email: 'client1@gmail.com',
      role: 'Client',
      firstName: 'Jane',
      lastName: 'Miller',
      designation: 'Client Contact',
      departmentCode: 'EXT',
      rate: 0,
    },
  ];

  for (const userDef of demoUsers) {
    const user = await prisma.user.upsert({
      where: { email: userDef.email },
      update: { passwordHash: defaultPasswordHash },
      create: {
        tenantId: abcTenant.id,
        email: userDef.email,
        passwordHash: defaultPasswordHash,
        firstName: userDef.firstName,
        lastName: userDef.lastName,
        status: 'ACTIVE',
      },
    });

    const targetRole = abcRoles[userDef.role];
    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: user.id,
          roleId: targetRole.id,
        },
      },
      update: {},
      create: {
        userId: user.id,
        roleId: targetRole.id,
      },
    });

    // Create Employee record for non-clients
    if (userDef.role !== 'Client') {
      const empCode = userDef.email.split('@')[0].toUpperCase();
      await prisma.employee.upsert({
        where: {
          tenantId_employeeCode: {
            tenantId: abcTenant.id,
            employeeCode: empCode,
          },
        },
        update: {
          designation: userDef.designation,
          department: userDef.departmentCode,
          hourlyBillingRate: userDef.rate,
          ctc: userDef.rate * 12 * 100,
          panNumber: 'ABCDE' + Math.floor(1000 + Math.random() * 9000) + 'F',
          aadhaarHash: '728399120938' + empCode,
          status: 'ACTIVE',
        },
        create: {
          tenantId: abcTenant.id,
          userId: user.id,
          employeeCode: empCode,
          designation: userDef.designation,
          department: userDef.departmentCode,
          hourlyBillingRate: userDef.rate,
          ctc: userDef.rate * 12 * 100,
          panNumber: 'ABCDE' + Math.floor(1000 + Math.random() * 9000) + 'F',
          aadhaarHash: '728399120938' + empCode,
          status: 'ACTIVE',
          bankAccountDetails: { bank: 'HDFC Bank', account: '5010023984920' },
          dateOfJoining: new Date(),
          branchId: headOffice.id,
        },
      });
    }
  }

  // Seed actual clients (model Client)
  console.log('Seeding client organizations...');
  const clients = [
    {
      name: 'Craact Tech Solutions LLP',
      pan: 'AAAFC1234D',
      tan: 'MUMC12345D',
      gstin: '27AAAFC1234D1Z2',
      cin: 'U72900MH2026PTC398282',
      billingAddress: 'B-Block Suite 402, Powai, Mumbai',
      stateCode: '27',
      businessType: 'LLP',
    },
    {
      name: 'Acme Corp India Private Limited',
      pan: 'AAACA5678F',
      tan: 'DELA98765A',
      gstin: '07AAACA5678F1Z9',
      cin: 'U74999DL2026PTC398990',
      billingAddress: 'Connaught Place, Central Delhi',
      stateCode: '07',
      businessType: 'PRIVATE_LIMITED',
    },
  ];

  const seededClients = [];
  for (const c of clients) {
    const client = await prisma.client.upsert({
      where: { pan: c.pan },
      update: {
        legalName: c.name,
        gstin: c.gstin,
        billingAddress: c.billingAddress,
      },
      create: {
        tenantId: abcTenant.id,
        legalName: c.name,
        tradeName: c.name,
        businessType: c.businessType,
        pan: c.pan,
        tan: c.tan,
        gstin: c.gstin,
        cin: c.cin,
        billingAddress: c.billingAddress,
        stateCode: c.stateCode,
      },
    });
    seededClients.push(client);
  }

  // Seed Statutory Master compliance forms
  console.log('Seeding statutory masters...');
  const statutoryMasters = [
    { code: 'GST-R1', name: 'GST Outward Returns', actName: 'GST', formName: 'GSTR-1' },
    { code: 'GST-R3B', name: 'GST Summary Returns', actName: 'GST', formName: 'GSTR-3B' },
    {
      code: 'INC-T6',
      name: 'Income Tax Assessment Return',
      actName: 'Income Tax',
      formName: 'ITR-6',
    },
    { code: 'ROC-F11', name: 'ROC Annual Return LLP', actName: 'ROC', formName: 'Form 11' },
  ];

  const seededMasters: Record<string, any> = {};
  for (const m of statutoryMasters) {
    const master = await prisma.statutoryMaster.upsert({
      where: { code: m.code },
      update: { name: m.name },
      create: m,
    });
    seededMasters[m.code] = master;
  }

  // Seed Compliance Rules
  console.log('Seeding compliance rules...');
  const ruleConfigs = [
    { statutoryCode: 'GST-R1', frequency: 'MONTHLY', dueDayOffset: 11, graceDays: 2 },
    { statutoryCode: 'GST-R3B', frequency: 'MONTHLY', dueDayOffset: 20, graceDays: 3 },
    { statutoryCode: 'INC-T6', frequency: 'ANNUALLY', dueDayOffset: 30, graceDays: 7 },
    { statutoryCode: 'ROC-F11', frequency: 'ANNUALLY', dueDayOffset: 30, graceDays: 5 },
  ];

  const seededRules: Record<string, any> = {};
  for (const config of ruleConfigs) {
    const master = seededMasters[config.statutoryCode];
    const rule = await prisma.complianceRule.create({
      data: {
        tenantId: abcTenant.id,
        statutoryMasterId: master.id,
        frequency: config.frequency,
        dueDayOffset: config.dueDayOffset,
        graceDays: config.graceDays,
      },
    });
    seededRules[config.statutoryCode] = rule;
  }

  // Seed Filing Period
  console.log('Seeding filing periods...');
  const filingPeriod = await prisma.filingPeriod.upsert({
    where: {
      tenantId_name: {
        tenantId: abcTenant.id,
        name: 'July 2026',
      },
    },
    update: {},
    create: {
      tenantId: abcTenant.id,
      name: 'July 2026',
      startDate: new Date('2026-07-01'),
      endDate: new Date('2026-07-31'),
    },
  });

  // Seed Client Compliance Maps
  console.log('Seeding client compliance maps...');
  for (const client of seededClients) {
    for (const masterCode of ['GST-R1', 'GST-R3B']) {
      const master = seededMasters[masterCode];
      const rule = seededRules[masterCode];

      await prisma.clientComplianceMap.upsert({
        where: {
          tenantId_clientId_statutoryMasterId: {
            tenantId: abcTenant.id,
            clientId: client.id,
            statutoryMasterId: master.id,
          },
        },
        update: {},
        create: {
          tenantId: abcTenant.id,
          clientId: client.id,
          statutoryMasterId: master.id,
          complianceRuleId: rule.id,
          isActive: true,
        },
      });
    }
  }

  // Seed Compliance Tasks (to appear on Kanban and Calendars instantly)
  console.log('Seeding active compliance tasks...');
  const tasks = [
    {
      clientName: 'Craact Tech Solutions LLP',
      masterCode: 'GST-R1',
      dueDate: new Date('2026-08-11'),
      status: 'DOCUMENT_AWAITING',
    },
    {
      clientName: 'Craact Tech Solutions LLP',
      masterCode: 'GST-R3B',
      dueDate: new Date('2026-08-20'),
      status: 'PROCESSING',
    },
    {
      clientName: 'Acme Corp India Private Limited',
      masterCode: 'GST-R1',
      dueDate: new Date('2026-08-11'),
      status: 'REVIEW_READY',
    },
    {
      clientName: 'Acme Corp India Private Limited',
      masterCode: 'GST-R3B',
      dueDate: new Date('2026-08-20'),
      status: 'SIGN_READY',
    },
  ];

  for (const t of tasks) {
    const client = seededClients.find((sc) => sc.legalName === t.clientName);
    const master = seededMasters[t.masterCode];
    if (client && master) {
      await prisma.complianceTask.create({
        data: {
          tenantId: abcTenant.id,
          clientId: client.id,
          statutoryMasterId: master.id,
          filingPeriodId: filingPeriod.id,
          formName: master.formName,
          dueDate: t.dueDate,
          status: t.status,
        },
      });
    }
  }

  // Seed mock daily attendance logs for July 2026
  console.log('Seeding daily attendance logs for July 2026...');
  const seededEmployees = await prisma.employee.findMany({
    where: { tenantId: abcTenant.id, deletedAt: null },
  });

  for (const emp of seededEmployees) {
    const dates = [
      new Date('2026-07-01'),
      new Date('2026-07-02'),
      new Date('2026-07-03'),
      new Date('2026-07-06'),
      new Date('2026-07-07'),
      new Date('2026-07-08'),
      new Date('2026-07-09'),
      new Date('2026-07-10'),
    ];

    for (const d of dates) {
      // Randomize status slightly to show audit deductions
      const rand = Math.random();
      const status = rand > 0.9 ? 'ABSENT' : rand > 0.8 ? 'HALF_DAY' : 'PRESENT';
      const checkIn =
        status === 'PRESENT' ? new Date(`${d.toISOString().split('T')[0]}T09:00:00.000Z`) : null;
      const checkOut =
        status === 'PRESENT' ? new Date(`${d.toISOString().split('T')[0]}T18:00:00.000Z`) : null;

      await prisma.attendance.upsert({
        where: {
          tenantId_employeeId_date: {
            tenantId: abcTenant.id,
            employeeId: emp.id,
            date: d,
          },
        },
        update: {},
        create: {
          tenantId: abcTenant.id,
          employeeId: emp.id,
          date: d,
          status,
          checkInTime: checkIn,
          checkOutTime: checkOut,
        },
      });
    }
  }

  // Seed mock documents inside DMS for OCR testing
  console.log('Seeding mock documents for OCR...');
  const clientLLP = seededClients.find((c) => c.legalName.includes('LLP'));
  if (clientLLP) {
    await prisma.document.create({
      data: {
        tenantId: abcTenant.id,
        clientId: clientLLP.id,
        fileName: 'PAN_CARD_CRAACT.pdf',
        originalName: 'PAN_CARD_CRAACT.pdf',
        fileSizeBytes: BigInt(125000),
        mimeType: 'application/pdf',
        s3Key: 'dms/pan_card_craact_1784.pdf',
        folderPath: 'Root',
        category: 'TAX_FILES',
        status: 'APPROVED',
        ocrExtractedText: 'EXTRACTED INDIVIDUAL PAN: ABCDE1234F. TAXPAYER: John Doe.',
      },
    });

    await prisma.document.create({
      data: {
        tenantId: abcTenant.id,
        clientId: clientLLP.id,
        fileName: 'GSTIN_REGISTRATION_LLP.pdf',
        originalName: 'GSTIN_REGISTRATION_LLP.pdf',
        fileSizeBytes: BigInt(450000),
        mimeType: 'application/pdf',
        s3Key: 'dms/gstin_registration_llp_453.pdf',
        folderPath: 'Root',
        category: 'REGISTRATION_FILES',
        status: 'APPROVED',
        ocrExtractedText: 'EXTRACTED REGULATOR GSTIN: 27ABCDE1234F1Z5. STATE CODE: MH.',
      },
    });
  }

  // Seed financial Invoices
  console.log('Seeding financial invoices and payments...');
  if (clientLLP) {
    const inv1 = await prisma.invoice.create({
      data: {
        tenantId: abcTenant.id,
        clientId: clientLLP.id,
        invoiceNumber: 'INV-2026-0001',
        status: 'PAID',
        issueDate: new Date('2026-07-01'),
        dueDate: new Date('2026-07-15'),
        subtotal: 15000.0,
        taxTotal: 2700.0,
        total: 17700.0,
        balanceDue: 0.0,
      },
    });

    await prisma.payment.create({
      data: {
        tenantId: abcTenant.id,
        invoiceId: inv1.id,
        amount: 17700.0,
        paymentDate: new Date('2026-07-02'),
        paymentMethod: 'RAZORPAY',
        transactionReference: 'pay_seeded_rzp_01',
      },
    });

    await prisma.invoice.create({
      data: {
        tenantId: abcTenant.id,
        clientId: clientLLP.id,
        invoiceNumber: 'INV-2026-0002',
        status: 'ISSUED',
        issueDate: new Date('2026-07-15'),
        dueDate: new Date('2026-08-15'),
        subtotal: 8000.0,
        taxTotal: 1440.0,
        total: 9440.0,
        balanceDue: 9440.0,
      },
    });
  }

  // Seed Integration configurations
  console.log('Seeding third-party connectors configuration mappings...');
  const services = ['TALLY', 'ZOHO_BOOKS', 'RAZORPAY', 'WHATSAPP_BIZ'];
  for (const s of services) {
    await prisma.integrationConfig.create({
      data: {
        tenantId: abcTenant.id,
        serviceName: s,
        apiCredentials: JSON.stringify({ token: 'sample_connect_token_keys_secret' }),
        isActive: s === 'RAZORPAY',
      },
    });
  }

  // Seed System Audit Logs
  console.log('Seeding system audit logs stream...');
  const firstUser = await prisma.user.findFirst({
    where: { tenantId: abcTenant.id },
  });
  if (firstUser) {
    await prisma.systemAuditLog.create({
      data: {
        tenantId: abcTenant.id,
        userId: firstUser.id,
        action: 'POST',
        resource: '/api/v1/compliance/tasks',
        ipAddress: '127.0.0.1',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        payloadSnapshot: { formName: 'GSTR-1', dueDate: '2026-08-11' },
      },
    });
  }

  console.log('Seeding complete. Registered and verified all user roles.');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
