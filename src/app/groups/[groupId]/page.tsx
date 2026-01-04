import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AddSuggestionForm } from "@/components/suggestions/add-suggestion-form";
import { DrawPanel } from "@/components/draw/draw-panel";
import { MAX_SUGGESTIONS_PER_USER } from "@/lib/constants";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  deleteSuggestionAction,
  updateSuggestionAction,
} from "@/app/actions";

type GroupPageProps = {
  params: { groupId: string };
  searchParams: { tab?: string };
};

export default async function GroupPage({
  params,
  searchParams,
}: GroupPageProps) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const groupId = params.groupId;
  const { data: group } = await supabase
    .from("groups")
    .select("id, name, invite_code")
    .eq("id", groupId)
    .maybeSingle();

  if (!group) {
    notFound();
  }

  const { data: suggestions, error } = await supabase
    .from("suggestions")
    .select("id, name, address, maps_url, notes, created_at")
    .eq("group_id", groupId)
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (error) {
    console.error(error);
    throw new Error("Não foi possível carregar suas indicações.");
  }

  const list = (suggestions ?? []) as Suggestion[];
  const total = list.length;
  const usedCount = Math.min(total, MAX_SUGGESTIONS_PER_USER);
  const remaining = Math.max(
    MAX_SUGGESTIONS_PER_USER - usedCount,
    0,
  );
  const tab = searchParams?.tab === "draw" ? "draw" : "suggestions";

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-8 px-4 py-10">
      <Link
        href="/"
        className="text-sm font-semibold text-zinc-500 underline hover:text-zinc-900"
      >
        ← Voltar
      </Link>
      <div className="rounded-3xl border border-zinc-200 bg-white/80 p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">
          Código: {group.invite_code}
        </p>
        <h1 className="mt-2 text-3xl font-bold text-zinc-900">{group.name}</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Compartilhe o código acima para que novos membros entrem no grupo.
        </p>
      </div>
      <div className="flex flex-wrap gap-2 rounded-2xl border border-zinc-200 bg-white/80 p-2 text-sm font-semibold">
        <TabLink
          href={`/groups/${group.id}?tab=suggestions`}
          label="Minhas indicações"
          active={tab === "suggestions"}
        />
        <TabLink
          href={`/groups/${group.id}?tab=draw`}
          label="Sorteio"
          active={tab === "draw"}
        />
      </div>
      {tab === "suggestions" ? (
        <SuggestionsTab
          groupId={group.id}
          suggestions={list}
          used={usedCount}
          remaining={remaining}
        />
      ) : (
        <DrawPanel groupId={group.id} />
      )}
    </main>
  );
}

type TabLinkProps = { href: string; label: string; active: boolean };

function TabLink({ href, label, active }: TabLinkProps) {
  return (
    <Link
      href={href}
      className={`rounded-xl px-4 py-2 transition ${
        active
          ? "bg-zinc-900 text-white"
          : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
      }`}
    >
      {label}
    </Link>
  );
}

type Suggestion = {
  id: string;
  name: string;
  address: string | null;
  maps_url: string | null;
  notes: string | null;
  created_at: string;
};

function SuggestionsTab({
  groupId,
  suggestions,
  used,
  remaining,
}: {
  groupId: string;
  suggestions: Suggestion[];
  used: number;
  remaining: number;
}) {
  return (
    <div className="space-y-6">
      <AddSuggestionForm groupId={groupId} remaining={remaining} used={used} />
      <section className="rounded-2xl border border-zinc-200 bg-white/80 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-zinc-900">
              Minhas indicações ({used}/
              {MAX_SUGGESTIONS_PER_USER})
            </h2>
            <p className="text-sm text-zinc-500">
              Somente você enxerga e edita estes registros.
            </p>
          </div>
        </div>
        {suggestions.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">
            Nenhuma indicação cadastrada ainda.
          </p>
        ) : (
          <ul className="mt-6 space-y-4">
            {suggestions.map((suggestion) => (
              <li
                key={suggestion.id}
                className="rounded-2xl border border-zinc-100 bg-zinc-50/80 p-4"
              >
                <header className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-lg font-semibold text-zinc-900">
                      {suggestion.name}
                    </p>
                    {suggestion.address && (
                      <p className="text-sm text-zinc-600">
                        {suggestion.address}
                      </p>
                    )}
                    {suggestion.maps_url && (
                      <a
                        href={suggestion.maps_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-medium text-emerald-700 underline"
                      >
                        Ver no Maps
                      </a>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500">
                    {new Date(suggestion.created_at).toLocaleDateString("pt-BR")}
                  </p>
                </header>
                {suggestion.notes && (
                  <p className="mt-2 text-sm text-zinc-600">
                    {suggestion.notes}
                  </p>
                )}
                <details className="mt-4 rounded-xl border border-zinc-200 bg-white/70 p-4">
                  <summary className="cursor-pointer text-sm font-semibold text-zinc-900">
                    Editar indicação
                  </summary>
                  <div className="mt-4 space-y-3">
                    <form
                      action={updateSuggestionAction}
                      className="space-y-3"
                    >
                      <input type="hidden" name="groupId" value={groupId} />
                      <input
                        type="hidden"
                        name="suggestionId"
                        value={suggestion.id}
                      />
                      <label className="flex flex-col gap-1 text-sm text-zinc-600">
                        Nome *
                        <input
                          name="name"
                          defaultValue={suggestion.name}
                          required
                          className="rounded-xl border border-zinc-300 px-3 py-2 text-base text-zinc-900 outline-none transition focus:border-zinc-900"
                        />
                      </label>
                      <label className="flex flex-col gap-1 text-sm text-zinc-600">
                        Endereço
                        <input
                          name="address"
                          defaultValue={suggestion.address ?? ""}
                          className="rounded-xl border border-zinc-200 px-3 py-2 text-base text-zinc-900 outline-none transition focus:border-zinc-900"
                        />
                      </label>
                      <label className="flex flex-col gap-1 text-sm text-zinc-600">
                        Link do Maps
                        <input
                          name="mapsUrl"
                          defaultValue={suggestion.maps_url ?? ""}
                          className="rounded-xl border border-zinc-200 px-3 py-2 text-base text-zinc-900 outline-none transition focus:border-zinc-900"
                        />
                      </label>
                      <label className="flex flex-col gap-1 text-sm text-zinc-600">
                        Notas
                        <textarea
                          name="notes"
                          rows={3}
                          defaultValue={suggestion.notes ?? ""}
                          className="rounded-xl border border-zinc-200 px-3 py-2 text-base text-zinc-900 outline-none transition focus:border-zinc-900"
                        />
                      </label>
                      <button
                        type="submit"
                        className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800"
                      >
                        Salvar alterações
                      </button>
                    </form>
                    <form
                      action={deleteSuggestionAction}
                      className="text-right"
                    >
                      <input type="hidden" name="groupId" value={groupId} />
                      <input
                        type="hidden"
                        name="suggestionId"
                        value={suggestion.id}
                      />
                      <button
                        type="submit"
                        className="text-sm font-semibold text-red-600"
                      >
                        Remover indicação
                      </button>
                    </form>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
