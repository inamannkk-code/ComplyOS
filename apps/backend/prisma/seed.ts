import { PrismaClient } from '@prisma/client';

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

  // Create a default tenant and superadmin user for local development
  if (process.env.NODE_ENV !== 'production') {
    console.log('Seeding local development tenant and user...');

    const defaultTenant = await prisma.tenant.upsert({
      where: { subdomain: 'dev' },
      update: {},
      create: {
        name: 'Dev Consulting Group LLP',
        subdomain: 'dev',
        status: 'ACTIVE',
      },
    });

    const superAdminRole = await prisma.role.upsert({
      where: {
        tenantId_name: {
          tenantId: defaultTenant.id,
          name: 'Super Admin',
        },
      },
      update: {},
      create: {
        tenantId: defaultTenant.id,
        name: 'Super Admin',
        description: 'System Administrator with full access rights',
        isSystem: true,
      },
    });

    // Link all permissions to the superadmin role
    const allDbPermissions = await prisma.permission.findMany();
    for (const perm of allDbPermissions) {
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

    const defaultUser = await prisma.user.upsert({
      where: { email: 'admin@complyos.local' },
      update: {},
      create: {
        tenantId: defaultTenant.id,
        email: 'admin@complyos.local',
        passwordHash: '$argon2id$v=19$m=65536,t=3,p=4$dev-secret-hash-do-not-use-in-production',
        firstName: 'System',
        lastName: 'Admin',
        status: 'ACTIVE',
      },
    });

    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: defaultUser.id,
          roleId: superAdminRole.id,
        },
      },
      update: {},
      create: {
        userId: defaultUser.id,
        roleId: superAdminRole.id,
      },
    });

    console.log('Development database seed completed.');
    console.log('Dev Admin Email: admin@complyos.local');
  }
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
