# School Operations Dashboard API

This project delivers a manageable, role-aware backend for a modern school. It covers admissions, student masters, fee management, attendance, exams, homework, library, transport, hostel, events, and dashboards for the main personas (Admin, Teacher, Student, Parent, Accountant).

## Stack

- Node.js + Express 5
- TypeScript
- SQLite (via `better-sqlite3`)
- JWT auth + bcrypt password hashing

## Getting Started

```bash
cp env.sample .env
npm install
npm run dev
```

Environment variables:

| Name                 | Description          | Default                   |
| -------------------- | -------------------- | ------------------------- |
| `PORT`               | API port             | `4000`                    |
| `JWT_SECRET`         | Token signing secret | `super-secret-school-key` |
| `BCRYPT_SALT_ROUNDS` | Hash rounds          | `10`                      |
| `DB_PATH`            | SQLite file          | `./data/school.db`        |

The server seeds a default admin user:

- Email: `admin@school.com`
- Password: `Admin@123`

## Key Endpoints

All endpoints (except `/health`, `/api/auth/signup`, `/api/auth/login`) require a `Bearer` token obtained via login. Roles are enforced through middleware.

| Feature                      | Method & Path                                               | Roles                                     |
| ---------------------------- | ----------------------------------------------------------- | ----------------------------------------- |
| Sign up (student/parent)     | `POST /api/auth/signup`                                     | Public                                    |
| Login                        | `POST /api/auth/login`                                      | Public                                    |
| Create user                  | `POST /api/auth/admin/users`                                | Admin                                     |
| Admissions CRUD              | `/api/admissions`                                           | Admin                                     |
| Student master               | `/api/students`                                             | Admin, Teacher, Accountant (read)         |
| Fee structure & payments     | `/api/fees/*`                                               | Admin, Accountant (+ parent/teacher read) |
| Attendance                   | `/api/attendance`                                           | Admin, Teacher                            |
| Exams & results              | `/api/exams`, `/api/students/:id/results`                   | Admin, Teacher (+ Student/Parent read)    |
| Homework                     | `/api/homework`                                             | Teacher (+ Student/Parent read)           |
| Library / Transport / Hostel | `/api/library`, `/api/transport`, `/api/hostel`             | Role-specific                             |
| Events (posts/photos/videos) | `/api/events`                                               | Admin/Teacher manage, everyone view       |
| Dashboards                   | `/api/dashboard/admin`, `/api/dashboard/student/:studentId` | Admin / Student / Parent                  |

## Dashboards

- **Admin**: totals (students, teachers, pending admissions, fee collections), latest events, fee alerts.
- **Teacher**: manage attendance, homework, exams, events.
- **Student/Parent**: profile slice showing fees, attendance, homework, and exam results.

## Frontend (Next.js School OS)

A companion Next.js + Tailwind application now lives under `frontend/`. It consumes the APIs above, provides login/signup, and renders persona dashboards, fee boards, and the events gallery.

```bash
cd frontend
cp env.sample .env.local # set NEXT_PUBLIC_API_BASE_URL if backend runs elsewhere
npm install
npm run dev   # http://localhost:3000
```

Highlighted routes:

- `/` Landing overview with metrics, modules, events.
- `/login`, `/signup` (student/parent self-serve).
- `/admin`, `/teacher`, `/student`, `/parent`, `/accountant` dashboards.
- `/events` media hub for posts/photos/videos.

## Next Steps

- Extend the frontend with mutating forms (admissions approvals, fee receipts, homework authoring).
- Add attendance analytics, timetable drag-and-drop, notification center, and document uploads.
- Integrate real email/SMS notifications and richer reporting for leadership.
