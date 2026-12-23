# Employee Management System — Security Feature Edition

A student demonstration project built with React, TypeScript, Vite, and React Router.

## Security feature implemented: Role-Based Access Control (RBAC)

The application demonstrates three roles:
- **Administrator** — dashboard, employee add/edit/delete, and user-directory management.
- **HR Staff** — dashboard and employee add/edit; cannot delete employees or manage users.
- **Viewer** — dashboard and read-only employee list.

Additional demonstration protections:
- Temporary login lockout after 5 consecutive failed attempts (60 seconds).
- Automatic logout after 15 minutes without user activity.
- Protected routes: unauthenticated visitors are redirected to Login; non-admin users cannot open `/users` directly.
- Navigation and employee actions are hidden according to role.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Administrator | `admin@ems.local` | `admin123` |
| HR Staff | `hr@ems.local` | `hr12345` |
| Viewer | `viewer@ems.local` | `view12345` |

## Run locally

1. Install Node.js LTS.
2. Extract this ZIP and open the `employee-management-system-secure` folder in VS Code.
3. In the terminal, run:

   ```bash
   npm install
   npm run dev
   ```

   On Windows PowerShell where script execution blocks `npm.ps1`, use `npm.cmd install` and `npm.cmd run dev`.
4. Open the local URL printed by Vite.

## Important security limitation for the project defense

This is a **classroom prototype**. Demo credentials and role checks are implemented in frontend code, and sample records are stored in browser `localStorage`. This demonstrates the RBAC workflow but is not production-grade authentication: a user with developer tools can inspect or alter client-side data. For real deployment, connect Supabase Auth, store roles in a protected database table, enable Row Level Security (RLS) on every table, and enforce permissions with database policies or trusted server-side code. Never expose a Supabase service-role key in frontend code. The existing Supabase `employees` table is not automatically connected by this prototype.
