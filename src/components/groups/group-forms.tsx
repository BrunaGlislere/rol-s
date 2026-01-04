"use client";

import { useActionState } from "react";
import {
  createGroupAction,
  initialFormState,
  joinGroupAction,
  type FormState,
} from "@/app/actions";

function FormMessage({ state }: { state: FormState }) {
  if (state.status === "idle" || !state.message) {
    return null;
  }

  const color =
    state.status === "error" ? "text-red-600" : "text-emerald-600";

  return <p className={`text-sm ${color}`}>{state.message}</p>;
}

export function CreateGroupForm() {
  const [state, formAction, isPending] = useActionState(
    createGroupAction,
    initialFormState,
  );

  return (
    <form
      action={formAction}
      className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white/80 p-4 shadow-sm"
    >
      <div>
        <p className="text-sm font-medium text-zinc-800">Criar novo grupo</p>
        <p className="text-xs text-zinc-500">
          Dê um nome e compartilharemos um código de convite.
        </p>
      </div>
      <label className="text-sm text-zinc-600">
        Nome do grupo
        <input
          name="name"
          type="text"
          required
          placeholder="Galera do fim de semana"
          className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-base text-zinc-900 outline-none transition focus:border-zinc-900"
        />
      </label>
      <button
        type="submit"
        disabled={isPending}
        className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-60"
      >
        {isPending ? "Criando..." : "Criar grupo"}
      </button>
      <FormMessage state={state} />
    </form>
  );
}

export function JoinGroupForm() {
  const [state, formAction, isPending] = useActionState(
    joinGroupAction,
    initialFormState,
  );

  return (
    <form
      action={formAction}
      className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white/80 p-4 shadow-sm"
    >
      <div>
        <p className="text-sm font-medium text-zinc-800">
          Entrar com código
        </p>
        <p className="text-xs text-zinc-500">
          O código é compartilhado pelo criador do grupo.
        </p>
      </div>
      <label className="text-sm text-zinc-600">
        Código
        <input
          name="inviteCode"
          type="text"
          required
          placeholder="ABC123"
          maxLength={12}
          className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-base uppercase text-zinc-900 outline-none transition focus:border-zinc-900"
        />
      </label>
      <button
        type="submit"
        disabled={isPending}
        className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-zinc-900 ring-1 ring-zinc-300 transition hover:bg-zinc-50 disabled:opacity-60"
      >
        {isPending ? "Entrando..." : "Entrar no grupo"}
      </button>
      <FormMessage state={state} />
    </form>
  );
}
