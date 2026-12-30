import { NextResponse } from "next/server";
import { getCurrentUserAndProfile } from "@/lib/auth-helpers";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const { profile } = await getCurrentUserAndProfile();
  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const db = createAdminSupabaseClient() || (await createServerSupabaseClient());
  if (!db) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 500 });
  }

  const [usersRes, premiumRes, translationsRes, recentTransRes, logsRes] =
    await Promise.all([
      db.from("profiles").select("id", { count: "exact", head: true }),
      db
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "premium"),
      db.from("translations").select("id", { count: "exact", head: true }),
      db
        .from("translations")
        .select("created_at")
        .gte(
          "created_at",
          new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString()
        ),
      db
        .from("error_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(15),
    ]);

  const countsByDay = new Map<string, number>();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    countsByDay.set(d, 0);
  }

  for (const row of recentTransRes.data ?? []) {
    const day = String(row.created_at).slice(0, 10);
    if (countsByDay.has(day)) {
      countsByDay.set(day, (countsByDay.get(day) ?? 0) + 1);
    }
  }

  const chartData = Array.from(countsByDay.entries()).map(([date, count]) => ({
    date: date.slice(5),
    translations: count,
  }));

  return NextResponse.json({
    metrics: {
      totalUsers: usersRes.count ?? 0,
      premiumUsers: premiumRes.count ?? 0,
      totalTranslations: translationsRes.count ?? 0,
      recentApiCalls: (recentTransRes.data ?? []).length,
    },
    chartData,
    errorLogs: logsRes.data ?? [],
  });
}
