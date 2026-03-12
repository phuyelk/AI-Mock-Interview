# InterviewForge AI

InterviewForge AI is a production-grade full-stack mock interview platform for students and job seekers.

Users can:
- configure role, difficulty, interview mode, and categories
- upload PDF/DOCX resumes for personalized prompts
- paste job descriptions for tailored interview generation
- answer questions in a timed live interview flow
- receive per-question AI feedback
- view final performance reports with charts
- track historical session improvement
- export report data as JSON/PDF

---

## Tech stack

- **Frontend:** Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, Recharts, Lucide
- **UI system:** shadcn-style reusable components
- **Backend:** Next.js Route Handlers, OpenAI integration, Zod validation
- **Persistence:** Prisma ORM + SQLite (structured for migration to Postgres)
- **Parsing:** `pdf-parse` + `mammoth` for resume parsing

---

## Environment setup

Copy `.env.example` values:

```bash
DATABASE_URL="file:./dev.db"
OPENAI_API_KEY=""
OPENAI_MODEL="gpt-4.1-mini"
```

If `OPENAI_API_KEY` is empty, the app runs in polished **demo mode** with sample AI behavior.

---

## Local development

Install dependencies:

```bash
npm install
```

Generate Prisma client and migrate:

```bash
npm run prisma:generate
npm run prisma:migrate
```

Run the app:

```bash
npm run dev
```

Visit: `http://localhost:3000`

---

## Scripts

- `npm run dev` – start development server
- `npm run build` – production build
- `npm run start` – run production server
- `npm run lint` – run ESLint
- `npm run prisma:generate` – generate Prisma client
- `npm run prisma:migrate` – apply local migration
- `npm run db:reset` – reset local database

---

## Project structure

```text
app/
components/
  layout/
  landing/
  interview/
  dashboard/
  charts/
  ui/
lib/
  ai/
  parser/
  scoring/
  db/
  utils/
  validations/
hooks/
types/
prisma/
```
