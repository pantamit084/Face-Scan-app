import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { sendLineSummary } from "@/lib/line";
import { Attendance } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const period = searchParams.get("period") as "morning" | "afternoon" | "test";
  const authHeader = req.headers.get('authorization');

  // Verify CRON_SECRET if it exists
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (period !== "morning" && period !== "afternoon" && period !== "test") {
    return NextResponse.json({ error: "Invalid period" }, { status: 400 });
  }

  // Get current date in Thailand (UTC+7) in YYYY-MM-DD format
  const today = new Intl.DateTimeFormat('fr-CA', { timeZone: 'Asia/Bangkok' }).format(new Date());

  try {
    let query = supabase
      .from("attendance")
      .select("*")
      .eq("date", today)
      .order("time", { ascending: true });

    if (period === "morning") {
      // Fetch all records between 07:00 AM and 10:00 AM
      query = query.gte("time", "07:00").lte("time", "10:00");
    } else if (period === "afternoon") {
      // Fetch all records between 12:45 PM and 14:30 PM
      query = query.gte("time", "12:45").lte("time", "14:30");
    }
    // If period is 'test', it will fetch all records for today because no additional filters are applied

    const { data, error } = await query;

    if (error) throw error;

    if (!data || data.length === 0) {
      return NextResponse.json({ message: `No attendance found for ${period} on ${today}` });
    }

    // De-duplicate by name, keeping only the earliest entry for each person
    const uniqueAttendances: Attendance[] = [];
    const seenNames = new Set<string>();

    for (const att of (data as Attendance[])) {
      if (!seenNames.has(att.name)) {
        seenNames.add(att.name);
        uniqueAttendances.push(att);
      }
    }

    const summaryPeriod: "morning" | "afternoon" = period === "afternoon" ? "afternoon" : "morning";
    await sendLineSummary(uniqueAttendances, summaryPeriod);

    return NextResponse.json({
      success: true,
      count: uniqueAttendances.length,
      period,
      date: today
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Cron Job Error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
