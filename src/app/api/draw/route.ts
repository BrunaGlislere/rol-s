import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const { groupId } = await request.json().catch(() => ({}));

  if (!groupId || typeof groupId !== "string") {
    return NextResponse.json(
      { error: "Grupo inválido para sorteio." },
      { status: 400 },
    );
  }

  const cookieStore = await cookies();
  const supabase = await createSupabaseServerClient(cookieStore);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const admin = createServiceRoleClient();

  const { data: membership } = await admin
    .from("group_members")
    .select("group_id")
    .eq("group_id", groupId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!membership) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const { data: suggestions, error } = await admin
    .from("suggestions")
    .select("id, name, address, maps_url, notes")
    .eq("group_id", groupId);

  if (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Erro ao carregar sugestões." },
      { status: 500 },
    );
  }

  if (!suggestions || suggestions.length === 0) {
    return NextResponse.json(
      { error: "Nenhuma indicação cadastrada." },
      { status: 400 },
    );
  }

  const drawn =
    suggestions[Math.floor(Math.random() * suggestions.length)];

  const { error: drawError } = await admin.from("draws").insert({
    group_id: groupId,
    suggestion_id: drawn.id,
  });

  if (drawError) {
    console.error(drawError);
    return NextResponse.json(
      { error: "Erro ao registrar o sorteio." },
      { status: 500 },
    );
  }

  const { name, address, maps_url, notes } = drawn;

  return NextResponse.json({
    suggestion: { name, address, maps_url, notes },
  });
}
