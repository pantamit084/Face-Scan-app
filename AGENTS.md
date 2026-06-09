<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Project Status & Recent Optimizations

## 🚀 Recent Updates (June 2024)

### 1. LINE Integration Optimization
- **Quota Saving:** Optimized Flex Messages to include 25 persons per bubble and 12 bubbles per carousel.
- **Capacity:** One message can now report up to **300 persons**, reducing quota consumption by 50%.
- **Timezone fix:** Explicitly set to `Asia/Bangkok` for all reports.

### 2. Anti-Duplicate Logic
- **Two-Layer Protection:**
    - **Client-side:** Immediate check against local scan feed.
    - **Server-side:** Pre-insertion check against Supabase for `(name, date, map_link)` combination.
- **SQL Hardening:** Recommendation to use `UNIQUE INDEX` on `attendance` table to prevent duplicate session records.

### 3. Responsive Admin UI
- **Mobile Friendly:** Fully responsive layout with mobile sidebar and hamburger menu.
- **Login Flow:** Enhanced with auto-redirect if already authenticated and loading states for better UX.
- **Dashboard:** Responsive grid layout for charts and statistics.

### 4. Cron Job Improvements
- **Buffered Time Ranges:** Expanded session windows (e.g., until 10:05 AM and 14:35 PM) to ensure late-second scans are included.
- **Enhanced Logging:** Added detailed logs for debugging data retrieval and LINE API responses.

## 🛠 Tech Stack Reminders
- **Next.js:** 16.2.7 (App Router)
- **Supabase:** @supabase/ssr
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React
