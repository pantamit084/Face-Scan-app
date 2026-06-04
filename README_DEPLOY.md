# FaceScan Modern - Deployment Guide

This project has been migrated from Google Apps Script to **Next.js + Supabase**.

## 1. Supabase Setup
1. Create a project at [supabase.com](https://supabase.com).
2. Go to the **SQL Editor** and run the contents of `SUPABASE_SETUP.sql`.
3. Go to **Project Settings > API** and copy:
   - `Project URL`
   - `anon public API Key`

## 2. Environment Variables
Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

## 3. Local Development
```bash
npm install
npm run dev
```

## 4. GitHub & Vercel
1. Create a new repository on GitHub.
2. Push your code:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin your_repo_url
   git push -u origin main
   ```
3. Import the project in [Vercel](https://vercel.com).
4. Add the environment variables from `.env.local` in the Vercel dashboard.
5. Deploy!

## 5. Notes on Face Recognition
- Models are loaded via CDN from `@vladmandic/face-api`.
- Facial descriptors (128-dimensional vectors) are stored in Supabase using the `pgvector` extension for future-proof scalability.
