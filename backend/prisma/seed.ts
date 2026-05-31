import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const permissions = [
    { name: 'View Users', slug: 'users.view', group: 'users', description: 'Can view users' },
    { name: 'Create Users', slug: 'users.create', group: 'users', description: 'Can create users' },
    { name: 'Edit Users', slug: 'users.edit', group: 'users', description: 'Can edit users' },
    { name: 'Delete Users', slug: 'users.delete', group: 'users', description: 'Can delete users' },
    { name: 'View Roles', slug: 'roles.view', group: 'roles', description: 'Can view roles' },
    { name: 'Create Roles', slug: 'roles.create', group: 'roles', description: 'Can create roles' },
    { name: 'Edit Roles', slug: 'roles.edit', group: 'roles', description: 'Can edit roles' },
    { name: 'Delete Roles', slug: 'roles.delete', group: 'roles', description: 'Can delete roles' },
    { name: 'View Settings', slug: 'settings.view', group: 'settings', description: 'Can view settings' },
    { name: 'Edit Settings', slug: 'settings.edit', group: 'settings', description: 'Can edit settings' },
    { name: 'View SEO Settings', slug: 'settings.seo.view', group: 'seo', description: 'Can view SEO settings' },
    { name: 'Edit SEO Settings', slug: 'settings.seo.edit', group: 'seo', description: 'Can edit SEO settings' },
    { name: 'View Logs', slug: 'logs.view', group: 'logs', description: 'Can view activity logs' },
  ];

  const createdPermissions: Record<string, string> = {};

  for (const perm of permissions) {
    const created = await prisma.permission.upsert({
      where: { slug: perm.slug },
      update: {},
      create: perm,
    });
    createdPermissions[perm.slug] = created.id;
  }

  console.log(`Created ${permissions.length} permissions`);

  const allPermissionIds = Object.values(createdPermissions);
  const editorPermissionIds = [
    createdPermissions['users.view'],
    createdPermissions['roles.view'],
    createdPermissions['settings.view'],
  ];

  const adminRole = await prisma.role.upsert({
    where: { name: 'Admin' },
    update: {},
    create: {
      name: 'Admin',
      description: 'Full system access with all permissions',
      isDefault: false,
      permissions: {
        create: allPermissionIds.map((permissionId) => ({ permissionId })),
      },
    },
  });

  const editorRole = await prisma.role.upsert({
    where: { name: 'Editor' },
    update: {},
    create: {
      name: 'Editor',
      description: 'Can view users, roles, and settings',
      isDefault: false,
      permissions: {
        create: editorPermissionIds.map((permissionId) => ({ permissionId })),
      },
    },
  });

  const userRole = await prisma.role.upsert({
    where: { name: 'User' },
    update: {},
    create: {
      name: 'User',
      description: 'Basic user with no special permissions',
      isDefault: true,
    },
  });

  console.log('Created roles: Admin, Editor, User');

  const existingAdmin = await prisma.user.findUnique({
    where: { email: 'admin@app.com' },
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('admin123', 12);
    await prisma.user.create({
      data: {
        email: 'admin@app.com',
        username: 'admin',
        password: hashedPassword,
        firstName: 'System',
        lastName: 'Administrator',
        isAdmin: true,
        isActive: true,
        roles: {
          create: { roleId: adminRole.id },
        },
      },
    });
    console.log('Created admin user: admin@app.com / admin123');
  } else {
    console.log('Admin user already exists, skipping');
  }

  const generalSettings = [
    { key: 'app.name', value: 'FullStack App', type: 'string', group: 'general', description: 'Application name', isPublic: true },
    { key: 'app.logo', value: '', type: 'string', group: 'general', description: 'Application logo URL', isPublic: true },
    { key: 'app.favicon', value: '', type: 'string', group: 'general', description: 'Application favicon URL', isPublic: true },
    { key: 'app.language', value: 'en', type: 'string', group: 'general', description: 'Default language', isPublic: true },
    { key: 'app.timezone', value: 'UTC', type: 'string', group: 'general', description: 'Default timezone' },
    { key: 'app.dateFormat', value: 'YYYY-MM-DD', type: 'string', group: 'general', description: 'Date format' },
    { key: 'app.currency', value: 'USD', type: 'string', group: 'general', description: 'Default currency', isPublic: true },
    { key: 'app.description', value: 'A full-stack application built with Node.js, Express, and Prisma', type: 'string', group: 'general', description: 'Application description', isPublic: true },
    { key: 'auth.registrationEnabled', value: 'true', type: 'boolean', group: 'general', description: 'Enable user self-registration', isPublic: true },
    { key: 'auth.emailVerification', value: 'false', type: 'boolean', group: 'general', description: 'Require email verification' },
  ];

  const seoSettings = [
    { key: 'seo.metaTitle', value: 'FullStack App', type: 'string', group: 'seo', description: 'Default meta title', isPublic: true },
    { key: 'seo.metaDescription', value: 'A full-stack application built with Node.js, Express, and Prisma', type: 'string', group: 'seo', description: 'Default meta description', isPublic: true },
    { key: 'seo.metaKeywords', value: 'nodejs,express,prisma,typescript', type: 'string', group: 'seo', description: 'Default meta keywords', isPublic: true },
    { key: 'seo.ogTitle', value: 'FullStack App', type: 'string', group: 'seo', description: 'Open Graph title', isPublic: true },
    { key: 'seo.ogDescription', value: 'A full-stack application built with Node.js, Express, and Prisma', type: 'string', group: 'seo', description: 'Open Graph description', isPublic: true },
    { key: 'seo.ogImage', value: '', type: 'string', group: 'seo', description: 'Open Graph image URL', isPublic: true },
    { key: 'seo.ogType', value: 'website', type: 'string', group: 'seo', description: 'Open Graph type', isPublic: true },
    { key: 'seo.ogUrl', value: '', type: 'string', group: 'seo', description: 'Open Graph URL', isPublic: true },
    { key: 'seo.ogSiteName', value: 'FullStack App', type: 'string', group: 'seo', description: 'Open Graph site name', isPublic: true },
    { key: 'seo.twitterCard', value: 'summary_large_image', type: 'string', group: 'seo', description: 'Twitter card type', isPublic: true },
    { key: 'seo.twitterSite', value: '', type: 'string', group: 'seo', description: 'Twitter site handle', isPublic: true },
    { key: 'seo.twitterCreator', value: '', type: 'string', group: 'seo', description: 'Twitter creator handle', isPublic: true },
    { key: 'seo.robots', value: 'index, follow', type: 'string', group: 'seo', description: 'Robots meta directive', isPublic: true },
    { key: 'seo.canonicalUrl', value: '', type: 'string', group: 'seo', description: 'Canonical URL', isPublic: true },
    { key: 'seo.googleAnalyticsId', value: '', type: 'string', group: 'seo', description: 'Google Analytics tracking ID' },
    { key: 'seo.googleTagManagerId', value: '', type: 'string', group: 'seo', description: 'Google Tag Manager ID' },
    { key: 'seo.bingVerification', value: '', type: 'string', group: 'seo', description: 'Bing site verification code' },
    { key: 'seo.googleVerification', value: '', type: 'string', group: 'seo', description: 'Google site verification code' },
    { key: 'seo.favicon', value: '/favicon.ico', type: 'string', group: 'seo', description: 'Favicon path', isPublic: true },
    { key: 'seo.themeColor', value: '#ffffff', type: 'string', group: 'seo', description: 'Theme color for browsers', isPublic: true },
    { key: 'seo.appleMobileWebAppTitle', value: 'FullStack App', type: 'string', group: 'seo', description: 'Apple mobile web app title', isPublic: true },
  ];

  const otherSettings = [
    { key: 'mailer.host', value: '', type: 'string', group: 'mailer', description: 'SMTP host' },
    { key: 'mailer.port', value: '587', type: 'number', group: 'mailer', description: 'SMTP port' },
    { key: 'mailer.from', value: 'noreply@app.com', type: 'string', group: 'mailer', description: 'Sender email address' },
    { key: 'mailer.ssl', value: 'true', type: 'boolean', group: 'mailer', description: 'Use SSL/TLS' },
    { key: 'storage.provider', value: 'local', type: 'string', group: 'storage', description: 'Storage provider (local, s3, etc.)' },
    { key: 'storage.maxFileSize', value: '10485760', type: 'number', group: 'storage', description: 'Maximum file upload size in bytes' },
  ];

  const allSettings = [...generalSettings, ...seoSettings, ...otherSettings];

  for (const setting of allSettings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  console.log(`Created ${allSettings.length} settings`);
  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
