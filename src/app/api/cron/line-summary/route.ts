import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { sendLineSummary } from "@/lib/line";
import { Attendance } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const period = searchParams.get("period") as "morning" | "afternoon";

  if (period !== "morning" && period !== "afternoon") {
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
      // Fetch all records before 10:01 AM
      query = query.lt("time", "10:01");
    } else {
      // Fetch all records between 10:01 AM and 02:01 PM
      query = query.gte("time", "10:01").lt("time", "14:01");
    }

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

    await sendLineSummary(uniqueAttendances, period);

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
