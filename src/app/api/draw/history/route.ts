import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const groupId = searchParams.get("groupId");

  if (!groupId) {
    return NextResponse.json({ history: [] });
  }

  const cookieStore = await cookies();
  const supabase = await createSupabaseServerClient(cookieStore);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ history: [] }, { status: 401 });
  }

  const admin = createServiceRoleClient();
  const { data: membership } = await admin
    .from("group_members")
    .select("group_id")
    .eq("group_id", groupId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!membership) {
    return NextResponse.json({ history: [] }, { status: 403 });
  }

  const { data, error } = await admin
    .from("draws")
    .select(
      "id, drawn_at, suggestion:suggestion_id ( name, address, maps_url, notes )",
    )
    .eq("group_id", groupId)
    .order("drawn_at", { ascending: false })
    .limit(10);

  if (error) {
    console.error(error);
    return NextResponse.json({ history: [] }, { status: 500 });
  }

  const history =
    data?.map((entry) => ({
      id: entry.id,
      drawnAt: entry.drawn_at,
      suggestion:
        entry.suggestion ?? {
          name: "Indicação removida",
          address: null,
          maps_url: null,
          notes: null,
        },
    })) ?? [];

  return NextResponse.json({ history });
}
