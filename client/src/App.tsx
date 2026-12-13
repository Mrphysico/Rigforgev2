import { useCallback, useEffect, useState } from 'react';

interface HealthResponse {
  status: string;
  database: 'connected' | 'disconnected';
}

type HealthState =
  | { kind: 'loading' }
  | { kind: 'online'; data: HealthResponse }
  | { kind: 'offline'; error: string };

export default function App() {
  const [health, setHealth] = useState<HealthState>({ kind: 'loading' });

  const checkHealth = useCallback(async (signal?: AbortSignal) => {
    setHealth({ kind: 'loading' });

    try {
      const response = await fetch('/api/health', { signal });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = (await response.json()) as HealthResponse;
      if (data.status !== 'ONLINE') {
        throw new Error('Unexpected health status');
      }

      setHealth({ kind: 'online', data });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }

      const message = err instanceof Error ? err.message : 'Connection failed';
      setHealth({ kind: 'offline', error: message });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void checkHealth(controller.signal);
    return () => controller.abort();
  }, [checkHealth]);

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/70 p-8 shadow-2xl shadow-cyan-950/20">
        <div className="mb-6">
          <span className="inline-block rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium tracking-wide text-cyan-300 uppercase">
            India PC Parts &amp; Builder
          </span>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-zinc-50">
            Rig<span className="text-cyan-400">Forge</span>
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Precision PC components and custom rig compatibility, built for India.
          </p>
        </div>

        <section className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-400">Backend API</span>
            {health.kind === 'loading' && (
              <span className="inline-flex items-center gap-2 text-xs font-medium text-cyan-300">
                <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                Checking...
              </span>
            )}
            {health.kind === 'online' && (
              <span className="inline-flex items-center gap-2 rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-xs font-semibold text-cyan-300">
                <span className="h-2 w-2 rounded-full bg-cyan-400" />
                {health.data.status}
              </span>
            )}
            {health.kind === 'offline' && (
              <span className="inline-flex items-center gap-2 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-semibold text-rose-300">
                <span className="h-2 w-2 rounded-full bg-rose-400" />
                OFFLINE
              </span>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-zinc-800/80 pt-3">
            <span className="text-sm font-medium text-zinc-400">Database</span>
            <span className="text-xs font-mono text-zinc-300">
              {health.kind === 'online'
                ? health.data.database
                : health.kind === 'loading'
                  ? '...'
                  : 'unavailable'}
            </span>
          </div>

          {health.kind === 'offline' && (
            <p className="mt-3 text-xs text-rose-300/90">
              Could not reach <code className="text-rose-200">/api/health</code> ({health.error}).
            </p>
          )}
        </section>

        <button
          type="button"
          onClick={() => void checkHealth()}
          disabled={health.kind === 'loading'}
          className="mt-6 w-full rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          {health.kind === 'loading' ? 'Checking Status...' : 'Refresh Health Status'}
        </button>
      </div>
    </main>
  );
}
