# Face Scan App - GEMINI.md

## Project Overview
A face scanning and recognition application built with modern web technologies, integrating Supabase for data storage and Line for reporting.

## Tech Stack
- **Framework**: Next.js 16.2.7 (App Router)
- **Library**: React 19.2.4
- **Styling**: Tailwind CSS v4
- **Database/Auth**: Supabase (@supabase/ssr, @supabase/supabase-js)
- **AI/Face Recognition**: `@vladmandic/face-api`
- **Icons**: Lucide React

## Core Mandates & Conventions

### ⚠️ Next.js 16 Compatibility
This project uses **Next.js 16**, which contains breaking changes compared to earlier versions. 
- Always verify API signatures against `node_modules/next/dist/docs/` or current official documentation.
- Do not assume legacy patterns (e.g., from Next.js 14/15) still work.

### Directory Structure
- `src/app/`: Next.js App Router pages and API routes.
- `src/components/`: Reusable React components (e.g., `FaceScanner.tsx`, `FaceRegister.tsx`).
- `src/lib/`: Core logic and service initializations (e.g., `supabase.ts`, `line.ts`).
- `src/hooks/`: Custom React hooks.
- `src/types/`: TypeScript definitions.

### Coding Style
- Use **TypeScript** for all new code.
- Prefer **Functional Components** with React Hooks.
- Use **Lucide React** for icons.
- Styling should strictly follow **Tailwind CSS v4** patterns.

### Integration Patterns
- **Supabase**: Use `@supabase/ssr` for server-side and client-side interactions.
- **Line Notification**: Summary reports are handled via Vercel Cron jobs located in `src/app/api/cron`.
- **Face API**: Ensure models are loaded before initializing the scanner component.

## Database Schema
Refer to `SUPABASE_SETUP.sql` for the initial database structure and required tables/functions.

## Environment Variables
Ensure `.env.local` contains the following (see `.env.example` if available):
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `LINE_CHANNEL_ACCESS_TOKEN`
- `CRON_SECRET` (for Vercel Cron security)
