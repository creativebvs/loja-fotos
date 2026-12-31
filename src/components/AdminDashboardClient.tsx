"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  LogOut,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import type { AdminOrderView, PublicEventSummary } from "@/lib/types";
import { formatBRL, formatDateBR, slugify } from "@/lib/pricing";
import { generateUploadPreview } from "@/lib/watermark";

type AdminTab = "events" | "upload" | "orders";

type UploadItemState = {
  id: string;
  filename: string;
  status: "queued" | "processing" | "uploading" | "done" | "error";
  error?: string;
};

type EventForm = {
  title: string;
  slug: string;
  event_date: string;
  location: string;
  description: string;
  price_single: string;
  price_tier5: string;
  price_tier10: string;
  price_full_package: string;
  is_published: boolean;
};

const EMPTY_FORM: EventForm = {
  title: "",
  slug: "",
  event_date: new Date().toISOString().slice(0, 10),
  location: "Breves, PA",
  description: "",
  price_single: "15",
  price_tier5: "12",
  price_tier10: "10",
  price_full_package: "120",
  is_published: true,
};

const inputCls =
  "h-11 w-full border border-[#CBD5E1] bg-white px-3 text-base text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0f2429]";

export function AdminDashboardClient({
  supabaseConfigured,
  r2Configured,
}: {
  supabaseConfigured: boolean;
  r2Configured: boolean;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("events");
  const [events, setEvents] = useState<PublicEventSummary[]>([]);
  const [orders, setOrders] = useState<AdminOrderView[]>([]);
  const [loading, setLoading] = useState(supabaseConfigured);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Eventos form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState<EventForm>(EMPTY_FORM);
  const [savingEvent, setSavingEvent] = useState(false);

  // Upload em lote R2
  const [selectedEventId, setSelectedEventId] = useState("");
  const [uploadQueue, setUploadQueue] = useState<UploadItemState[]>([]);
  const [uploadingBatch, setUploadingBatch] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ done: 0, total: 0 });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Pedidos
  const [copiedTokenId, setCopiedTokenId] = useState<string | null>(null);
  const [markingPaidId, setMarkingPaidId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!supabaseConfigured) return;
    setLoading(true);
    try {
      const [evRes, ordRes] = await Promise.all([
        fetch("/api/admin/events", { cache: "no-store" }),
        fetch("/api/admin/orders", { cache: "no-store" }),
      ]);

      if (evRes.status === 401 || ordRes.status === 401) {
        router.push("/admin/login");
        return;
      }

      const evData = await evRes.json();
      const ordData = await ordRes.json();

      if (Array.isArray(evData)) {
        setEvents(evData);
        setSelectedEventId((prev) => prev || evData[0]?.id || "");
      }
      if (Array.isArray(ordData)) {
        setOrders(ordData);
      }
    } catch {
      setError("Erro ao carregar dados do servidor.");
    } finally {
      setLoading(false);
    }
  }, [supabaseConfigured, router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  function startEdit(ev: PublicEventSummary) {
    setEditingId(ev.id);
    setSlugTouched(true);
    setForm({
      title: ev.title,
      slug: ev.slug,
      event_date: ev.event_date.slice(0, 10),
      location: ev.location,
      description: ev.description || "",
      price_single: String(ev.price_single),
      price_tier5: String(ev.price_tier5),
      price_tier10: String(ev.price_tier10),
      price_full_package: String(ev.price_full_package),
      is_published: ev.is_published,
    });
    setTab("events");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSaveEvent(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setSavingEvent(true);

    try {
      const url = editingId
        ? `/api/admin/events/${editingId}`
        : "/api/admin/events";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          slug: form.slug || slugify(form.title),
          event_date: form.event_date,
          location: form.location,
          description: form.description,
          price_single: Number(form.price_single),
          price_tier5: Number(form.price_tier5),
          price_tier10: Number(form.price_tier10),
          price_full_package: Number(form.price_full_package),
          is_published: form.is_published,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Erro ao salvar evento.");
      }

      setMessage(editingId ? "Evento atualizado." : "Evento criado com sucesso.");
      setEditingId(null);
      setSlugTouched(false);
      setForm(EMPTY_FORM);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar evento.");
    } finally {
      setSavingEvent(false);
    }
  }

  async function handleTogglePublish(ev: PublicEventSummary) {
    try {
      const res = await fetch(`/api/admin/events/${ev.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_published: !ev.is_published }),
      });
      if (!res.ok) throw new Error("Falha ao atualizar visibilidade.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao atualizar.");
    }
  }

  async function handleDeleteEvent(ev: PublicEventSummary) {
    if (!window.confirm(`Excluir o evento "${ev.title}" e suas fotos do R2?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/events/${ev.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Erro ao excluir.");
      setMessage("Evento excluído.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao excluir.");
    }
  }

  async function handleBatchUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []).filter((f) =>
      ["image/jpeg", "image/png"].includes(f.type)
    );
    if (files.length === 0 || !selectedEventId) return;

    setError(null);
    setMessage(null);
    setUploadingBatch(true);
    setUploadProgress({ done: 0, total: files.length });

    const initialQueue: UploadItemState[] = files.map((file, i) => ({
      id: `${Date.now()}-${i}`,
      filename: file.name,
      status: "queued",
    }));
    setUploadQueue(initialQueue);

    const updateItem = (idx: number, patch: Partial<UploadItemState>) => {
      setUploadQueue((prev) =>
        prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
      );
    };

    let nextIndex = 0;
    let completed = 0;
    let failed = 0;

    async function worker() {
      while (nextIndex < files.length) {
        const currentIdx = nextIndex++;
        const file = files[currentIdx];

        try {
          updateItem(currentIdx, { status: "processing" });
          const processed = await generateUploadPreview(file);

          updateItem(currentIdx, { status: "uploading" });
          const urlRes = await fetch("/api/admin/upload-url", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              eventId: selectedEventId,
              filename: file.name,
              originalContentType: file.type,
            }),
          });
          const urlData = await urlRes.json();
          if (!urlRes.ok) {
            throw new Error(urlData?.message || "Erro ao gerar URL assinada.");
          }

          const [origPut, prevPut] = await Promise.all([
            fetch(urlData.originalUploadUrl, {
              method: "PUT",
              headers: { "Content-Type": file.type },
              body: processed.originalBlob,
            }),
            fetch(urlData.previewUploadUrl, {
              method: "PUT",
              headers: { "Content-Type": "image/jpeg" },
              body: processed.previewBlob,
            }),
          ]);

          URL.revokeObjectURL(processed.previewObjectUrl);

          if (!origPut.ok || !prevPut.ok) {
            throw new Error("Falha no envio direto para o Cloudflare R2.");
          }

          const metaRes = await fetch("/api/admin/photos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: urlData.photoId,
              event_id: selectedEventId,
              filename: file.name,
              original_key: urlData.originalKey,
              preview_key: urlData.previewKey,
              width: processed.width,
              height: processed.height,
              sort_order: currentIdx,
            }),
          });

          if (!metaRes.ok) {
            throw new Error("Falha ao registrar metadados no Supabase.");
          }

          updateItem(currentIdx, { status: "done" });
        } catch (err) {
          failed += 1;
          updateItem(currentIdx, {
            status: "error",
            error: err instanceof Error ? err.message : "Erro no upload.",
          });
        } finally {
          completed += 1;
          setUploadProgress({ done: completed, total: files.length });
        }
      }
    }

    // Concorrência controlada: 3 uploads simultâneos
    const concurrency = Math.min(3, files.length);
    await Promise.all(Array.from({ length: concurrency }, () => worker()));

    setUploadingBatch(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setMessage(
      `Lote finalizado: ${files.length - failed} enviada(s)${
        failed > 0 ? `, ${failed} com erro` : ""
      }.`
    );
    await loadData();
  }

  async function handleMarkPaid(orderId: string) {
    setMarkingPaidId(orderId);
    setError(null);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/mark-paid`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Falha ao marcar pedido como pago.");
      setMessage("Pedido marcado como pago! Download liberado no link do cliente.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao atualizar pedido.");
    } finally {
      setMarkingPaidId(null);
    }
  }

  async function handleCopyOrderLink(token: string, id: string) {
    const fullUrl = `${window.location.origin}/pedido/${token}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
    } catch {
      // ignora
    }
    setCopiedTokenId(id);
    setTimeout(() => setCopiedTokenId(null), 2500);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E8F0] pb-6">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#0F172A]">
            Painel do Fotógrafo
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Gerencie eventos, upload direto para Cloudflare R2 e pedidos no
            Supabase.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex h-10 cursor-pointer items-center gap-2 border border-[#CBD5E1] bg-white px-4 text-sm font-semibold text-[#0F172A] hover:border-[#0f2429]"
        >
          <LogOut className="h-4 w-4" />
          <span>Sair</span>
        </button>
      </div>

      {/* Avisos de configuração */}
      {(!supabaseConfigured || !r2Configured) && (
        <div className="mt-5 flex items-start gap-2.5 border border-amber-400 bg-amber-50 p-4 text-sm text-amber-950">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div className="space-y-1">
            {!supabaseConfigured && (
              <p>
                <strong>Supabase pendente:</strong> configure{" "}
                <code>NEXT_PUBLIC_SUPABASE_URL</code> e{" "}
                <code>SUPABASE_SERVICE_ROLE_KEY</code> no <code>.env.local</code>{" "}
                e execute <code>supabase/schema.sql</code>.
              </p>
            )}
            {!r2Configured && (
              <p>
                <strong>Cloudflare R2 pendente:</strong> configure{" "}
                <code>R2_ACCOUNT_ID</code>, <code>R2_ACCESS_KEY_ID</code>,{" "}
                <code>R2_SECRET_ACCESS_KEY</code> e <code>R2_BUCKET_NAME</code>{" "}
                para liberar uploads diretos.
              </p>
            )}
          </div>
        </div>
      )}

      {message && (
        <div className="mt-4 border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          {message}
        </div>
      )}
      {error && (
        <div className="mt-4 border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">
          {error}
        </div>
      )}

      {/* Abas */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-4">
        {[
          { key: "events" as const, label: `Eventos (${events.length})` },
          { key: "upload" as const, label: "Upload em lote (R2)" },
          { key: "orders" as const, label: `Pedidos (${orders.length})` },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`h-11 cursor-pointer px-5 text-sm font-bold transition-colors ${
              tab === item.key
                ? "bg-[#0f2429] text-[#f4f7f6]"
                : "border border-[#CBD5E1] bg-white text-[#475569] hover:text-[#0F172A]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* ABA EVENTOS */}
      {tab === "events" && (
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[420px_1fr]">
          <form
            onSubmit={handleSaveEvent}
            className="h-fit space-y-4 border border-[#E2E8F0] bg-[#F8FAFC] p-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#0F172A]">
                {editingId ? "Editar evento" : "Novo evento"}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setSlugTouched(false);
                    setForm(EMPTY_FORM);
                  }}
                  className="cursor-pointer text-sm text-[#475569] underline"
                >
                  Cancelar
                </button>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-[#0F172A]">
                Título do evento
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => {
                  const v = e.target.value;
                  setForm((p) => ({
                    ...p,
                    title: v,
                    slug: slugTouched ? p.slug : slugify(v),
                  }));
                }}
                className={inputCls}
                placeholder="Ex.: Formatura ABC 2026"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-[#0F172A]">
                Slug (URL)
              </label>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm((p) => ({ ...p, slug: slugify(e.target.value) }));
                }}
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-semibold text-[#0F172A]">
                  Data
                </label>
                <input
                  type="date"
                  required
                  value={form.event_date}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, event_date: e.target.value }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-[#0F172A]">
                  Local
                </label>
                <input
                  type="text"
                  required
                  value={form.location}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, location: e.target.value }))
                  }
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-[#0F172A]">
                Descrição
              </label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                className="w-full border border-[#CBD5E1] bg-white px-3 py-2 text-base text-[#0F172A]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-semibold text-[#0F172A]">
                  1 a 4 fotos (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={form.price_single}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, price_single: e.target.value }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-[#0F172A]">
                  5 a 9 fotos (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={form.price_tier5}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, price_tier5: e.target.value }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-[#0F172A]">
                  10+ fotos (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={form.price_tier10}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, price_tier10: e.target.value }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-[#0F172A]">
                  Pacote completo (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={form.price_full_package}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      price_full_package: e.target.value,
                    }))
                  }
                  className={inputCls}
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm font-medium text-[#0F172A]">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) =>
                  setForm((p) => ({ ...p, is_published: e.target.checked }))
                }
                className="h-4 w-4"
              />
              <span>Publicado na loja pública</span>
            </label>

            <button
              type="submit"
              disabled={savingEvent || !supabaseConfigured}
              className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 bg-[#ffb730] text-base font-bold text-[#0a1a1e] hover:bg-[#e5a122] disabled:opacity-50"
            >
              <Plus className="h-5 w-5" />
              <span>
                {savingEvent
                  ? "Salvando..."
                  : editingId
                    ? "Salvar alterações"
                    : "Criar evento"}
              </span>
            </button>
          </form>

          <div className="space-y-4">
            {loading ? (
              <p className="text-sm text-[#475569]">Carregando eventos...</p>
            ) : events.length === 0 ? (
              <div className="border border-[#E2E8F0] bg-[#F8FAFC] p-8 text-sm text-[#475569]">
                Nenhum evento cadastrado no Supabase ainda.
              </div>
            ) : (
              events.map((ev) => (
                <div
                  key={ev.id}
                  className="flex flex-col gap-4 border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-[#0F172A]">
                        {ev.title}
                      </h3>
                      <span
                        className={`px-2 py-0.5 text-xs font-bold ${
                          ev.is_published
                            ? "bg-[#0f2429] text-[#ffb730]"
                            : "bg-[#E2E8F0] text-[#475569]"
                        }`}
                      >
                        {ev.is_published ? "Publicado" : "Oculto"}
                      </span>
                    </div>
                    <p className="tabular-nums mt-1 text-sm text-[#475569]">
                      {formatDateBR(ev.event_date)} · {ev.location} ·{" "}
                      {ev.photo_count} fotos
                    </p>
                    <p className="tabular-nums mt-1 text-sm text-[#0F172A]">
                      Avulsa {formatBRL(ev.price_single)} · 5+:{" "}
                      {formatBRL(ev.price_tier5)} · 10+:{" "}
                      {formatBRL(ev.price_tier10)} · Pacote:{" "}
                      {formatBRL(ev.price_full_package)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(ev)}
                      className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-[#CBD5E1] px-3 text-sm font-semibold text-[#0F172A] hover:border-[#0f2429]"
                    >
                      <Pencil className="h-4 w-4" />
                      <span>Editar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTogglePublish(ev)}
                      className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-[#CBD5E1] px-3 text-sm font-semibold text-[#0F172A] hover:border-[#0f2429]"
                    >
                      {ev.is_published ? (
                        <>
                          <EyeOff className="h-4 w-4" />
                          <span>Ocultar</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-4 w-4" />
                          <span>Publicar</span>
                        </>
                      )}
                    </button>

                    <Link
                      href={`/evento/${ev.slug}`}
                      target="_blank"
                      className="inline-flex h-10 items-center gap-1.5 border border-[#CBD5E1] px-3 text-sm font-semibold text-[#0F172A] no-underline hover:border-[#0f2429]"
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>Ver</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDeleteEvent(ev)}
                      aria-label={`Excluir ${ev.title}`}
                      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#CBD5E1] text-red-700 hover:border-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ABA UPLOAD R2 */}
      {tab === "upload" && (
        <div className="mt-6 space-y-6">
          <div className="border border-[#E2E8F0] bg-[#F8FAFC] p-6">
            <h2 className="font-display text-xl font-bold text-[#0F172A]">
              Upload em lote direto para o Cloudflare R2
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Cada foto JPG/PNG gera no seu navegador a prévia leve (máx.
              1400px, JPEG 82%) com marca d&apos;água diagonal{" "}
              <strong>CREATIVE MARKETING DIGITAL</strong> em 22% de opacidade e
              sobe direto para o R2 (3 arquivos por vez), mantendo o original em
              alta resolução privado.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto]">
              <select
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
                className={inputCls}
              >
                {events.length === 0 ? (
                  <option value="">Crie um evento primeiro</option>
                ) : (
                  events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title} ({ev.photo_count} fotos)
                    </option>
                  ))
                )}
              </select>

              <label
                className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 bg-[#ffb730] px-6 text-sm font-bold text-[#0a1a1e] hover:bg-[#e5a122] ${
                  !r2Configured || !selectedEventId || uploadingBatch
                    ? "pointer-events-none opacity-50"
                    : ""
                }`}
              >
                <Upload className="h-4 w-4" />
                <span>
                  {uploadingBatch
                    ? `Enviando (${uploadProgress.done}/${uploadProgress.total})...`
                    : "Selecionar fotos JPG/PNG"}
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png"
                  multiple
                  onChange={handleBatchUpload}
                  className="hidden"
                />
              </label>
            </div>

            {uploadProgress.total > 0 && (
              <div className="mt-5 space-y-2">
                <div className="flex justify-between text-sm font-semibold text-[#0F172A]">
                  <span>Progresso do lote</span>
                  <span className="tabular-nums">
                    {uploadProgress.done} / {uploadProgress.total}
                  </span>
                </div>
                <div className="h-2.5 w-full bg-[#E2E8F0]">
                  <div
                    className="h-full bg-[#ffb730] transition-all"
                    style={{
                      width: `${Math.round(
                        (uploadProgress.done / uploadProgress.total) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {uploadQueue.length > 0 && (
            <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] bg-white">
              {uploadQueue.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
                >
                  <span className="truncate font-medium text-[#0F172A]">
                    {item.filename}
                  </span>
                  <span
                    className={`font-semibold ${
                      item.status === "done"
                        ? "text-emerald-700"
                        : item.status === "error"
                          ? "text-red-700"
                          : "text-[#475569]"
                    }`}
                  >
                    {item.status === "queued" && "Na fila"}
                    {item.status === "processing" && "Gerando marca d'água..."}
                    {item.status === "uploading" && "Enviando ao R2..."}
                    {item.status === "done" && "Concluída"}
                    {item.status === "error" && `Erro: ${item.error}`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ABA PEDIDOS */}
      {tab === "orders" && (
        <div className="mt-6 overflow-x-auto border border-[#E2E8F0] bg-white">
          {orders.length === 0 ? (
            <p className="p-8 text-sm text-[#475569]">
              Nenhum pedido registrado ainda.
            </p>
          ) : (
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Cliente</th>
                  <th className="px-4 py-3 font-semibold">WhatsApp</th>
                  <th className="px-4 py-3 font-semibold">Evento</th>
                  <th className="px-4 py-3 font-semibold">Fotos</th>
                  <th className="px-4 py-3 font-semibold">Total</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {orders.map((ord) => (
                  <tr key={ord.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#0F172A]">
                        {ord.customer_name}
                      </p>
                      {ord.customer_email && (
                        <p className="text-xs text-[#475569]">
                          {ord.customer_email}
                        </p>
                      )}
                    </td>
                    <td className="tabular-nums px-4 py-3 text-[#0F172A]">
                      {ord.customer_whatsapp}
                    </td>
                    <td className="px-4 py-3 text-[#475569]">
                      {ord.event_title}
                    </td>
                    <td className="tabular-nums px-4 py-3 text-[#0F172A]">
                      {ord.photo_count}
                      {ord.is_full_package ? " (Pacote)" : ""}
                    </td>
                    <td className="tabular-nums px-4 py-3 font-bold text-[#0F172A]">
                      {formatBRL(ord.total_amount)}
                    </td>
                    <td className="px-4 py-3">
                      {ord.status === "paid" ? (
                        <span className="inline-flex items-center gap-1 bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-900">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Pago
                        </span>
                      ) : (
                        <span className="inline-flex bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">
                          Pendente
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyOrderLink(ord.access_token, ord.id)
                          }
                          className="inline-flex h-9 cursor-pointer items-center gap-1 border border-[#CBD5E1] px-2.5 text-xs font-semibold text-[#0F172A] hover:border-[#0f2429]"
                        >
                          {copiedTokenId === ord.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-700" />
                              <span>Copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Link</span>
                            </>
                          )}
                        </button>

                        {ord.status === "pending" && (
                          <button
                            type="button"
                            disabled={markingPaidId === ord.id}
                            onClick={() => handleMarkPaid(ord.id)}
                            className="inline-flex h-9 cursor-pointer items-center bg-[#0f2429] px-3 text-xs font-bold text-[#ffb730] hover:bg-[#142e34] disabled:opacity-60"
                          >
                            {markingPaidId === ord.id
                              ? "Salvando..."
                              : "Marcar como pago"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
