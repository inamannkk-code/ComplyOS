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
        },
        create: {
          tenantId: abcTenant.id,
          userId: user.id,
          employeeCode: empCode,
          designation: userDef.designation,
          department: userDef.departmentCode,
          hourlyBillingRate: userDef.rate,
          dateOfJoining: new Date(),
          branchId: headOffice.id,
        },
      });
    }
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
