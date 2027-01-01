import { NextResponse } from "next/server";
import supabase from "@/lib/supabase";
import { DEFAULT_THEME, isTheme } from "@/lib/themes";

// One shared row. The table is created by supabase/site_settings.sql.
const ROW_ID = 1;

export async function GET() {
  const { data, error } = await supabase
    .from("site_settings")
    .select("theme")
    .eq("id", ROW_ID)
    .maybeSingle();

  if (error)
    return NextResponse.json({ message: error.message }, { status: 500 });

  return NextResponse.json({ theme: data?.theme ?? DEFAULT_THEME });
}

export async function PUT(request) {
  const { theme } = await request.json();

  if (!isTheme(theme))
    return NextResponse.json({ message: "Unknown theme." }, { status: 400 });

  const { error } = await supabase
    .from("site_settings")
    .upsert({ id: ROW_ID, theme });

  if (error)
    return NextResponse.json({ message: error.message }, { status: 500 });

  return NextResponse.json({ theme });
}
