"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Falha ao entrar.");
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao entrar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFFFF]">
      <Header />

      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-16">
        <div className="w-full border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-[#0f2429]">
            <Lock className="h-5 w-5 text-[#ffb730]" />
            <h1 className="font-display text-2xl font-extrabold text-[#0F172A]">
              Área do Fotógrafo
            </h1>
          </div>
          <p className="mt-2 text-sm text-[#475569]">
            Informe a senha administrativa para gerenciar eventos, fazer upload
            de fotos e acompanhar pedidos.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-sm font-semibold text-[#0F172A]"
              >
                Senha
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite a senha do painel"
                className="h-12 w-full border border-[#CBD5E1] bg-white px-3.5 text-base text-[#0F172A] focus:border-[#0f2429]"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full cursor-pointer items-center justify-center bg-[#0f2429] text-base font-bold text-[#f4f7f6] transition-colors hover:bg-[#142e34] disabled:opacity-60"
            >
              {loading ? "Entrando..." : "Entrar no painel"}
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
