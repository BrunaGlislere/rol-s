'use server';

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { MAX_SUGGESTIONS_PER_USER } from "@/lib/constants";

export type FormState = {
  status: "idle" | "success" | "error";
  message: string;
};

export const initialFormState: FormState = {
  status: "idle",
  message: "",
};

function success(message: string): FormState {
  return { status: "success", message };
}

function failure(message: string): FormState {
  return { status: "error", message };
}

function generateInviteCode() {
  return randomBytes(3).toString("hex").toUpperCase();
}

function toNullable(value: FormDataEntryValue | null) {
  if (!value) return null;
  const trimmed = value.toString().trim();
  return trimmed.length ? trimmed : null;
}

export async function createGroupAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const name = formData.get("name")?.toString().trim();

  if (!name) {
    return failure("Informe o nome do grupo.");
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return failure("Faça login para criar um grupo.");
  }

  let createdGroupId: string | null = null;
  let inviteCode: string | null = null;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = generateInviteCode();
    const { data, error } = await supabase
      .from("groups")
      .insert({ name, invite_code: candidate })
      .select("id, invite_code")
      .single();

    if (!error && data) {
      createdGroupId = data.id;
      inviteCode = data.invite_code;
      break;
    }

    if (error && error.code !== "23505") {
      return failure("Não foi possível criar o grupo. Tente novamente.");
    }
  }

  if (!createdGroupId || !inviteCode) {
    return failure("Falha ao gerar um código único. Tente novamente.");
  }

  const { error: memberError } = await supabase
    .from("group_members")
    .insert({ group_id: createdGroupId, user_id: user.id });

  if (memberError) {
    return failure("Não foi possível adicionar você ao grupo.");
  }

  revalidatePath("/");
  revalidatePath(`/groups/${createdGroupId}`);

  return success(`Grupo criado! Código: ${inviteCode}`);
}

export async function joinGroupAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const inviteCode = formData.get("inviteCode")?.toString().trim().toUpperCase();

  if (!inviteCode) {
    return failure("Informe um código de convite.");
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return failure("Faça login para entrar em um grupo.");
  }

  const { data: group, error } = await supabase
    .from("groups")
    .select("id")
    .eq("invite_code", inviteCode)
    .maybeSingle();

  if (error || !group) {
    return failure("Código inválido ou grupo inexistente.");
  }

  const { error: memberError } = await supabase
    .from("group_members")
    .insert({ group_id: group.id, user_id: user.id });

  if (memberError && memberError.code !== "23505") {
    return failure("Não foi possível entrar no grupo.");
  }

  revalidatePath("/");
  revalidatePath(`/groups/${group.id}`);

  return success("Você agora participa do grupo!");
}

export async function createSuggestionAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const groupId = formData.get("groupId")?.toString();
  const name = formData.get("name")?.toString().trim();

  if (!groupId) {
    return failure("Grupo inválido.");
  }

  if (!name) {
    return failure("Informe o nome da indicação.");
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return failure("Faça login para continuar.");
  }

  const { data: membership } = await supabase
    .from("group_members")
    .select("group_id")
    .eq("group_id", groupId)
    .maybeSingle();

  if (!membership) {
    return failure("Você não faz parte desse grupo.");
  }

  const { count } = await supabase
    .from("suggestions")
    .select("id", { count: "exact", head: true })
    .eq("group_id", groupId)
    .eq("user_id", user.id);

  if ((count ?? 0) >= MAX_SUGGESTIONS_PER_USER) {
    return failure("Você já usou todas as 5 indicações.");
  }

  const { error } = await supabase.from("suggestions").insert({
    group_id: groupId,
    user_id: user.id,
    name,
    address: toNullable(formData.get("address")),
    maps_url: toNullable(formData.get("mapsUrl")),
    notes: toNullable(formData.get("notes")),
  });

  if (error) {
    return failure("Não foi possível salvar a indicação.");
  }

  revalidatePath(`/groups/${groupId}`);

  return success("Indicação salva com sucesso!");
}

export async function updateSuggestionAction(formData: FormData) {
  const groupId = formData.get("groupId")?.toString();
  const suggestionId = formData.get("suggestionId")?.toString();
  const name = formData.get("name")?.toString().trim();

  if (!groupId || !suggestionId || !name) {
    return;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return;
  }

  await supabase
    .from("suggestions")
    .update({
      name,
      address: toNullable(formData.get("address")),
      maps_url: toNullable(formData.get("mapsUrl")),
      notes: toNullable(formData.get("notes")),
    })
    .eq("id", suggestionId)
    .eq("user_id", user.id);

  revalidatePath(`/groups/${groupId}`);
}

export async function deleteSuggestionAction(formData: FormData) {
  const groupId = formData.get("groupId")?.toString();
  const suggestionId = formData.get("suggestionId")?.toString();

  if (!groupId || !suggestionId) {
    return;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return;
  }

  await supabase
    .from("suggestions")
    .delete()
    .eq("id", suggestionId)
    .eq("user_id", user.id);

  revalidatePath(`/groups/${groupId}`);
}
