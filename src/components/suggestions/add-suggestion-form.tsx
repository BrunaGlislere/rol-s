"use client";

import { useActionState, useEffect, useRef } from "react";
import {
  createSuggestionAction,
  initialFormState,
  type FormState,
} from "@/app/actions";
import { MAX_SUGGESTIONS_PER_USER } from "@/lib/constants";

type Props = {
  groupId: string;
  remaining: number;
  used: number;
};

function Message({ state }: { state: FormState }) {
  if (state.status === "idle" || !state.message) return null;
  const color =
    state.status === "error" ? "text-red-600" : "text-emerald-600";
  return <p className={`text-sm ${color}`}>{state.message}</p>;
}

export function AddSuggestionForm({ groupId, remaining, used }: Props) {
  const [state, formAction, isPending] = useActionState(
    createSuggestionAction,
    initialFormState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
    }
  }, [state]);

  const disabled = remaining <= 0 || isPending;

  return (
    <form
      ref={formRef}
      action={formAction}
      className="space-y-4 rounded-2xl border border-zinc-200 bg-white/70 p-4 shadow-sm"
    >
      <input type="hidden" name="groupId" value={groupId} />
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-zinc-900">
          Nova indicação
        </p>
        <span className="text-xs text-zinc-500">
          {used}/{MAX_SUGGESTIONS_PER_USER} usadas
        </span>
      </div>
      <label className="flex flex-col gap-1 text-sm text-zinc-600">
        Nome do lugar *
        <input
          name="name"
          type="text"
          required
          disabled={disabled}
          maxLength={80}
          placeholder="Bar, restaurante, parque..."
          className="rounded-xl border border-zinc-300 px-3 py-2 text-base text-zinc-900 outline-none transition focus:border-zinc-900 disabled:bg-zinc-100"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm text-zinc-600">
        Endereço
        <input
          name="address"
          type="text"
          disabled={disabled}
          maxLength={120}
          placeholder="Rua, bairro..."
          className="rounded-xl border border-zinc-200 px-3 py-2 text-base text-zinc-900 outline-none transition focus:border-zinc-900 disabled:bg-zinc-100"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm text-zinc-600">
        Link do Maps
        <input
          name="mapsUrl"
          type="url"
          disabled={disabled}
          placeholder="https://maps.google.com/..."
          className="rounded-xl border border-zinc-200 px-3 py-2 text-base text-zinc-900 outline-none transition focus:border-zinc-900 disabled:bg-zinc-100"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm text-zinc-600">
        Notas
        <textarea
          name="notes"
          disabled={disabled}
          rows={3}
          maxLength={240}
          placeholder="Por que o lugar é legal?"
          className="rounded-xl border border-zinc-200 px-3 py-2 text-base text-zinc-900 outline-none transition focus:border-zinc-900 disabled:bg-zinc-100"
        />
      </label>
      <button
        type="submit"
        disabled={disabled}
        className="w-full rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-60"
      >
        {remaining <= 0
          ? "Limite atingido"
          : isPending
            ? "Salvando..."
            : "Salvar indicação"}
      </button>
      <Message state={state} />
      {remaining <= 0 && (
        <p className="text-xs text-zinc-500">
          Você alcançou o limite de cinco indicações por grupo.
        </p>
      )}
    </form>
  );
}
