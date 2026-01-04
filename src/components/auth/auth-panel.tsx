"use client";

import { FormEvent, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function AuthPanel() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${location.origin}/` },
      });

      if (error) {
        setStatus("error");
        setMessage(error.message);
        return;
      }

      setStatus("success");
      setMessage("Enviamos um link mágico para o seu email.");
    } catch (err) {
      setStatus("error");
      setMessage("Erro inesperado. Tente novamente.");
      console.error(err);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white/80 p-6 shadow-sm">
      <h2 className="text-2xl font-semibold text-zinc-900">
        Entrar no Sorteador de Rolês
      </h2>
      <p className="mt-2 text-sm text-zinc-600">
        Use seu email para receber um link mágico de acesso.
      </p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <label className="flex flex-col gap-1 text-sm text-zinc-700">
          Email
          <input
            name="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            className="rounded-xl border border-zinc-300 px-4 py-2 text-base text-zinc-900 outline-none transition focus:border-zinc-900"
            placeholder="voce@email.com"
          />
        </label>
        <button
          type="submit"
          disabled={status === "loading"}
          className="w-full rounded-xl bg-zinc-900 px-4 py-2 text-white transition disabled:opacity-60"
        >
          {status === "loading" ? "Enviando..." : "Receber link de acesso"}
        </button>
      </form>
      {message && (
        <p
          className={`mt-4 text-sm ${
            status === "error" ? "text-red-600" : "text-emerald-600"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
