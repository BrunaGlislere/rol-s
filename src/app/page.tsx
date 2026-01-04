import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";
import { AuthPanel } from "@/components/auth/auth-panel";
import { SignOutButton } from "@/components/auth/sign-out-button";
import {
  CreateGroupForm,
  JoinGroupForm,
} from "@/components/groups/group-forms";

type GroupRow = Database["public"]["Tables"]["groups"]["Row"];

export default async function Home() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getSession();
  const session = data.session;

  if (!session) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">
              Sorteador de Rolês
            </p>
            <h1 className="mt-2 text-4xl font-bold text-zinc-900">
              Organize o rolê sem revelar quem indicou cada lugar.
            </h1>
            <p className="mt-4 text-lg text-zinc-600">
              Cadastre suas indicações com privacidade máxima, faça o sorteio
              via servidor e descubra o destino do fim de semana.
            </p>
          </div>
          <AuthPanel />
        </div>
      </main>
    );
  }

  const { data: membershipData, error } = await supabase
    .from("group_members")
    .select("group_id, groups ( id, name, invite_code )")
    .order("joined_at", { ascending: true });

  if (error) {
    console.error(error);
    throw new Error("Não foi possível carregar seus grupos.");
  }

  const groups: GroupRow[] =
    membershipData
      ?.map((membership) => membership.groups)
      .filter((group): group is GroupRow => Boolean(group)) ?? [];

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-10">
      <header className="flex flex-col gap-4 rounded-3xl border border-zinc-200 bg-white/80 p-6 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">
            Olá, {session.user.email}
          </p>
          <h1 className="mt-2 text-3xl font-bold text-zinc-900">
            Sorteador de Rolês
          </h1>
          <p className="mt-2 text-base text-zinc-600">
            Crie grupos, convide seus amigos e sorteie os melhores lugares sem
            expor quem sugeriu cada um.
          </p>
        </div>
        <SignOutButton />
      </header>

      <section className="grid gap-6 md:grid-cols-2">
        <CreateGroupForm />
        <JoinGroupForm />
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-zinc-900">
            Meus grupos
          </h2>
          <p className="text-sm text-zinc-500">
            Você participa de {groups.length} grupo(s).
          </p>
        </div>
        {groups.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-zinc-300 bg-white/80 p-6 text-sm text-zinc-600">
            Ainda não há grupos. Crie um novo ou use um código de convite para
            entrar em um existente.
          </p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {groups.map((group) => (
              <li
                key={group.id}
                className="rounded-2xl border border-zinc-200 bg-white/80 p-5 shadow-sm"
              >
                <p className="text-sm font-medium text-zinc-500">
                  Código:{" "}
                  <span className="font-semibold text-zinc-900">
                    {group.invite_code}
                  </span>
                </p>
                <h3 className="mt-1 text-xl font-semibold text-zinc-900">
                  {group.name}
                </h3>
                <Link
                  href={`/groups/${group.id}`}
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 underline"
                >
                  Abrir grupo →
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
