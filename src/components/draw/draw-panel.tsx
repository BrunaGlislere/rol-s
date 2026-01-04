"use client";

import { useCallback, useEffect, useState } from "react";

type DrawnSuggestion = {
  name: string;
  address: string | null;
  maps_url: string | null;
  notes: string | null;
};

type HistoryItem = {
  id: string;
  drawnAt: string;
  suggestion: DrawnSuggestion;
};

type Props = {
  groupId: string;
};

export function DrawPanel({ groupId }: Props) {
  const [latest, setLatest] = useState<DrawnSuggestion | null>(null);
  const [loadingDraw, setLoadingDraw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const fetchHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const response = await fetch(
        `/api/draw/history?groupId=${encodeURIComponent(groupId)}`,
        {
          method: "GET",
          cache: "no-store",
        },
      );

      if (!response.ok) {
        throw new Error("Não foi possível carregar o histórico.");
      }

      const data = await response.json();
      setHistory(data.history ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setHistoryLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleDraw = async () => {
    setLoadingDraw(true);
    setError(null);
    try {
      const response = await fetch("/api/draw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ groupId }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error ?? "Falha ao realizar o sorteio.");
      }

      const payload = await response.json();
      setLatest(payload.suggestion);
      fetchHistory();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setLoadingDraw(false);
    }
  };

  return (
    <div className="space-y-6 rounded-2xl border border-zinc-200 bg-white/70 p-6 shadow-sm">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-xl font-semibold text-zinc-900">
            Sorteio anônimo
          </h3>
          <p className="text-sm text-zinc-500">
            O servidor sorteia um lugar aleatório deste grupo e registra o
            resultado.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDraw}
          disabled={loadingDraw}
          className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
        >
          {loadingDraw ? "Sorteando..." : "Sortear"}
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {latest && (
        <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-4">
          <p className="text-xs font-semibold uppercase text-emerald-700">
            Resultado atual
          </p>
          <p className="mt-1 text-lg font-semibold text-emerald-900">
            {latest.name}
          </p>
          {latest.address && (
            <p className="text-sm text-emerald-800">{latest.address}</p>
          )}
          <div className="mt-2 flex flex-wrap gap-3 text-sm text-emerald-800">
            {latest.maps_url && (
              <a
                href={latest.maps_url}
                target="_blank"
                rel="noreferrer"
                className="font-semibold underline"
              >
                Ver no Maps
              </a>
            )}
            {latest.notes && <span>{latest.notes}</span>}
          </div>
        </div>
      )}
      <div>
        <p className="text-sm font-semibold text-zinc-900">
          Últimos sorteios
        </p>
        {historyLoading && (
          <p className="text-sm text-zinc-500">Carregando histórico...</p>
        )}
        {!historyLoading && history.length === 0 && (
          <p className="text-sm text-zinc-500">
            Nenhum sorteio registrado ainda.
          </p>
        )}
        <ul className="mt-3 space-y-3">
          {history.map((entry) => (
            <li
              key={entry.id}
              className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-3"
            >
              <p className="text-sm font-semibold text-zinc-900">
                {entry.suggestion.name}
              </p>
              <p className="text-xs text-zinc-500">
                {new Date(entry.drawnAt).toLocaleString("pt-BR")}
              </p>
              <div className="mt-1 flex flex-wrap gap-3 text-xs text-zinc-600">
                {entry.suggestion.maps_url && (
                  <a
                    href={entry.suggestion.maps_url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium underline"
                  >
                    Maps
                  </a>
                )}
                {entry.suggestion.notes && <span>{entry.suggestion.notes}</span>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
