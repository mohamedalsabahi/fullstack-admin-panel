# Fullstack Admin Panel

**Backend:** Node.js + Express + TypeScript + Prisma (PostgreSQL)
**Frontend:** Angular 18 + Angular Material

## Features

- **Auth:** JWT-based with roles & permissions system
- **Users:** CRUD with search, pagination, role assignment
- **Roles:** CRUD with permission matrix
- **Settings:** General website settings (app config, auth, mailer, storage)
- **SEO Settings:** Meta tags, Open Graph, Twitter Cards, Analytics, Appearance
- **Activity Logs:** Audit trail of admin actions
- **File Upload:** Image upload with Multer

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your DATABASE_URL
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

API: `http://localhost:3000/api`
Default login: `admin@app.com` / `admin123`

### Frontend Setup

```bash
cd frontend-angular
npm install
npm start
```

App: `http://localhost:4200`

## SEO Settings Included

| Group | Settings |
|-------|----------|
| Basic SEO | metaTitle, metaDescription, metaKeywords, canonicalUrl, robots |
| Open Graph | ogTitle, ogDescription, ogImage, ogType, ogUrl, ogSiteName |
| Twitter | twitterCard, twitterSite, twitterCreator |
| Analytics | googleAnalyticsId, googleTagManagerId, googleVerification, bingVerification |
| Appearance | favicon, themeColor, appleMobileWebAppTitle |

## Project Structure

```
fullstack-app/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Users, Roles, Permissions, Settings, Sessions, Logs, Uploads
│   │   └── seed.ts            # Admin user, roles, permissions, general + SEO settings
│   └── src/
│       ├── config/            # database.ts, index.ts
│       ├── middleware/        # auth, validate, errorHandler, upload
│       ├── modules/
│       │   ├── auth/          # login, register, me
│       │   ├── users/         # CRUD with roles
│       │   ├── roles/         # CRUD with permissions
│       │   ├── settings/      # general + SEO settings
│       │   ├── uploads/       # file upload
│       │   └── logs/          # activity logs
│       └── server.ts
└── frontend-angular/src/app/
    ├── core/
    │   ├── auth/              # AuthService, AuthGuard, AuthInterceptor
    │   ├── models/            # User, Role, Permission, Setting, etc.
    │   └── services/          # UserService, RoleService, SettingService, UploadService
    ├── layout/sidenav/        # Main navigation layout
    └── pages/
        ├── login/
        ├── dashboard/
        ├── users/             # list + form
        ├── roles/             # list + form
        ├── settings/          # general settings
        ├── seo-settings/      # SEO settings with tabs
        └── logs/
```
