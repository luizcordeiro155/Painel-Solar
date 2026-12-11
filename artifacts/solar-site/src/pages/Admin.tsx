import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import FieldEditor, { type EditorActions } from "@/admin/FieldEditor";
import PreviewPane from "@/admin/PreviewPane";
import { HIDDEN_PATHS, SECTION_ORDER, pathLabel, sectionLabel } from "@/admin/labels";
import { prepareImage } from "@/admin/prepareImage";
import { withDefaults } from "@/lib/contentDefaults";
import {
  PENDING_IMAGE_PREFIX,
  addItem,
  collectChanges,
  getAt,
  moveItem,
  removeItem,
  resolvePendingImages,
  setAt,
  hasPendingImage,
  publishPendingImages,
} from "@/lib/contentOps";

type AnyObject = Record<string, any>;
type PendingUpload = { id: string; path: string[]; fileName: string; fileBase64: string };
type Toast = { id: number; tone: "ok" | "erro"; text: string };

async function postJson(url: string, body: unknown) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return response.json();
}

function sectionKeys(content: AnyObject) {
  const known = SECTION_ORDER.filter((key) => key in content);
  const extra = Object.keys(content).filter((key) => !SECTION_ORDER.includes(key));
  return [...known, ...extra].filter((key) => !HIDDEN_PATHS.has(key));
}

export default function Admin() {
  const [authorized, setAuthorized] = useState(false);
  const [password, setPassword] = useState("");
  const [content, setContent] = useState<AnyObject | null>(null);
  const [originalContent, setOriginalContent] = useState<AnyObject | null>(null);
  const [baseSha, setBaseSha] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadingContent, setLoadingContent] = useState(false);
  const [activeTab, setActiveTab] = useState("hero");
  const [pendingUploads, setPendingUploads] = useState<PendingUpload[]>([]);
  const [imagePreviews, setImagePreviews] = useState<Record<string, string>>({});
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [showChanges, setShowChanges] = useState(false);
  const [mobileView, setMobileView] = useState<"editar" | "previa">("editar");
  const formRef = useRef<HTMLDivElement>(null);
  const focusPath = useRef<string | null>(null);

  const notify = useCallback((text: string, tone: Toast["tone"] = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, tone, text }]);
    window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 5200);
  }, []);

  const changes = useMemo(
    () => (originalContent && content ? collectChanges(originalContent, content) : []),
    [originalContent, content],
  );
  const hasPendingChanges = changes.length > 0 || pendingUploads.length > 0;

  const previewContent = useMemo(
    () => (content ? resolvePendingImages(content, imagePreviews) : {}),
    [content, imagePreviews],
  );

  function applyLoaded(raw: AnyObject, sha: string) {
    // Completa com os padrões do redesign: chaves novas passam a existir e são gravadas no próximo salvar.
    const loaded = withDefaults(raw);
    setContent(loaded);
    setOriginalContent(structuredClone(loaded));
    setBaseSha(sha || "");
    setPendingUploads([]);
    setImagePreviews({});
  }

  async function loadContent(adminPassword = password) {
    setLoadingContent(true);

    try {
      const data = await postJson("/api/admin-content", { action: "load", password: adminPassword });

      if (!data.success) {
        notify(data.message || "Erro ao carregar conteúdo", "erro");
        return;
      }

      applyLoaded(data.content, data.sha);
      setActiveTab("hero" in data.content ? "hero" : Object.keys(data.content)[0] || "hero");
    } catch {
      notify("Erro ao carregar conteúdo", "erro");
    } finally {
      setLoadingContent(false);
    }
  }

  useEffect(() => {
    if (authorized && !content && !loadingContent) {
      loadContent();
    }
  }, [authorized]);

  // Aviso do navegador ao fechar a aba com alterações não salvas.
  useEffect(() => {
    if (!hasPendingChanges) return;

    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasPendingChanges]);

  async function login() {
    const response = await fetch("/api/admin-content", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ action: "login", password }),
    });

    const data = await response.json();

    if (data.success) {
      setAuthorized(true);
      await loadContent(password);
    } else {
      alert("Senha incorreta");
    }
  }

  async function save() {
    if (!content) return;

    setSaving(true);

    try {
      const uploaded: Record<string, string> = {};

      // Só envia as imagens que ainda estão em algum campo (as trocadas ou removidas ficam de fora).
      for (const upload of pendingUploads.filter((item) => JSON.stringify(content).includes(`${PENDING_IMAGE_PREFIX}${item.id}`))) {
        const data = await postJson("/api/admin-upload", {
          password,
          fileName: upload.fileName,
          fileBase64: upload.fileBase64,
        });

        if (!data.success) throw new Error(data.message || "Erro ao enviar imagem");

        uploaded[upload.id] = data.path;
      }

      // O marcador acompanha o item quando ele muda de posição; por isso a troca é pelo id, não pelo caminho.
      const contentToSave = publishPendingImages(content, uploaded);
      if (hasPendingImage(contentToSave)) {
        throw new Error("Uma imagem nova não foi enviada. Escolha a imagem de novo e salve.");
      }

      const data = await postJson("/api/admin-content", {
        action: "save",
        password,
        content: contentToSave,
        baseSha,
      });

      if (data.success) {
        setContent(contentToSave);
        setOriginalContent(structuredClone(contentToSave));
        setBaseSha(data.sha || baseSha);
        setPendingUploads([]);
        setImagePreviews({});
        setShowChanges(false);
        notify("Alterações salvas. O site publicado atualiza em cerca de um minuto.");
      } else {
        if (data.stale && data.currentContent) {
          applyLoaded(data.currentContent, data.currentSha);
        }
        notify(data.message || "Erro ao salvar", "erro");
      }
    } catch (error: any) {
      notify(error.message || "Erro ao salvar alterações", "erro");
    } finally {
      setSaving(false);
    }
  }

  function discard() {
    if (!originalContent) return;
    setContent(structuredClone(originalContent));
    setPendingUploads([]);
    setImagePreviews({});
    setShowChanges(false);
    notify("Alterações descartadas.");
  }

  const actions: EditorActions = useMemo(
    () => ({
      previews: imagePreviews,
      reference: (path) => {
        const published = getAt(originalContent, path);
        return Array.isArray(published) ? published : [];
      },
      update: (path, value) => setContent((current) => (current ? setAt(current, path, value) : current)),
      add: (path, template) => setContent((current) => (current ? addItem(current, path, template) : current)),
      remove: (path, index) => setContent((current) => (current ? removeItem(current, path, index) : current)),
      move: (path, from, to) => setContent((current) => (current ? moveItem(current, path, from, to) : current)),
      pickImage: async (path, file) => {
        try {
          const prepared = await prepareImage(file, path[path.length - 1]);
          const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
          const pathKey = path.join(".");

          setPendingUploads((current) => [
            ...current.filter((item) => item.path.join(".") !== pathKey),
            { id, path, fileName: prepared.fileName, fileBase64: prepared.dataUrl },
          ]);
          setImagePreviews((current) => ({ ...current, [id]: prepared.dataUrl }));
          setContent((current) => (current ? setAt(current, path, `${PENDING_IMAGE_PREFIX}${id}`) : current));
        } catch (error: any) {
          notify(error.message || "Erro ao preparar imagem", "erro");
        }
      },
    }),
    [imagePreviews, notify, originalContent],
  );

  // Leva o painel até um campo (clique na prévia ou na lista de alterações).
  const goToField = useCallback((path: string) => {
    const section = path.split(".")[0];
    focusPath.current = path;
    setActiveTab(section);
    setMobileView("editar");
    setShowChanges(false);
  }, []);

  useEffect(() => {
    const path = focusPath.current;
    if (!path) return;

    const frame = requestAnimationFrame(() => {
      focusPath.current = null;
      const root = formRef.current;
      if (!root) return;

      // Procura o campo exato; se não existir, sobe até achar o grupo mais próximo.
      const parts = path.split(".");
      let target: HTMLElement | null = null;
      while (parts.length && !target) {
        target = root.querySelector<HTMLElement>(`[data-field="${CSS.escape(parts.join("."))}"]`);
        parts.pop();
      }
      if (!target) return;

      for (let node = target.parentElement; node && node !== root; node = node.parentElement) {
        if (node instanceof HTMLDetailsElement) node.open = true;
      }

      target.scrollIntoView({ block: "center", behavior: "smooth" });
      target.querySelector<HTMLElement>("input:not([type=file]), textarea")?.focus({ preventScroll: true });
      target.dataset.flash = "";
      window.setTimeout(() => delete target!.dataset.flash, 1600);
    });

    return () => cancelAnimationFrame(frame);
  }, [activeTab, mobileView, content === null]);

  if (!authorized) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            login();
          }}
          className="bg-white rounded-2xl p-8 w-full max-w-md"
        >
          <h1 className="text-3xl font-black mb-6">Admin WM Soluções</h1>

          <input
            type="password"
            placeholder="Digite a senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded-lg p-3 mb-4"
            autoFocus
          />

          <button
            type="submit"
            className="w-full bg-primary text-white font-bold py-3 rounded-lg"
          >
            Entrar
          </button>
        </form>
      </main>
    );
  }

  if (loadingContent || !content) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-fundo text-suave">
        Carregando o conteúdo atual do site…
      </main>
    );
  }

  const sections = sectionKeys(content);
  const saveLabel = saving
    ? "Salvando…"
    : !hasPendingChanges
      ? "Tudo salvo"
      : changes.length === 1
        ? "Salvar 1 alteração"
        : `Salvar ${changes.length} alterações`;

  return (
    <main className="flex h-dvh flex-col bg-fundo text-texto">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-linha px-4 py-3 lg:px-6">
        <div className="flex min-w-0 flex-col">
          <h1 className="display text-xl">Painel WM Solares</h1>
          <p className="text-sm text-suave">Nada vai para o site publicado até você salvar.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-linha px-4 py-2.5 text-sm font-medium text-suave transition-colors hover:text-texto"
          >
            Abrir o site
          </a>
          <button
            type="button"
            onClick={() => setShowChanges((value) => !value)}
            disabled={!hasPendingChanges}
            aria-expanded={showChanges}
            className="rounded-full border border-linha px-4 py-2.5 text-sm font-medium transition-colors hover:bg-white/10 disabled:opacity-40"
          >
            Ver alterações
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving || !hasPendingChanges}
            className="btn btn-primary !min-h-11 !px-6 !py-2 text-sm disabled:opacity-50 disabled:shadow-none"
          >
            {saveLabel}
          </button>
        </div>
      </header>

      {/* Celular e tablet: alterna entre editar e ver a prévia */}
      <div role="group" aria-label="Modo do painel" className="flex border-b border-linha p-2 lg:hidden">
        {(["editar", "previa"] as const).map((view) => (
          <button
            key={view}
            type="button"
            aria-pressed={mobileView === view}
            onClick={() => setMobileView(view)}
            className={`flex-1 rounded-full py-2.5 text-sm font-medium ${mobileView === view ? "bg-texto text-fundo" : "text-suave"}`}
          >
            {view === "editar" ? "Editar" : "Ver prévia"}
          </button>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[13.5rem_minmax(21rem,27rem)_minmax(0,1fr)]">
        <nav
          aria-label="Seções do site"
          className={`${mobileView === "editar" ? "flex" : "hidden"} gap-1 overflow-x-auto border-b border-linha p-2 lg:flex lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r lg:p-3`}
        >
          {sections.map((key) => {
            const changed = changes.some((change) => change.path === key || change.path.startsWith(`${key}.`));
            return (
              <button
                key={key}
                type="button"
                aria-current={activeTab === key ? "page" : undefined}
                onClick={() => setActiveTab(key)}
                className={`flex shrink-0 items-center justify-between gap-2 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                  activeTab === key ? "bg-white/10 text-texto" : "text-suave hover:bg-white/5 hover:text-texto"
                }`}
              >
                {sectionLabel(key)}
                {changed && <span className="h-2 w-2 shrink-0 rounded-full bg-ouro" aria-label="com alterações" />}
              </button>
            );
          })}
        </nav>

        <section
          ref={formRef}
          aria-label={sectionLabel(activeTab)}
          inert={saving}
          className={`${mobileView === "editar" ? "block" : "hidden"} admin-form ${saving ? "pointer-events-none opacity-60" : ""} min-h-0 min-w-0 overflow-y-auto overflow-x-hidden p-4 lg:block lg:border-r lg:border-linha lg:p-5`}
        >
          <h2 className="display mb-5 text-2xl">{sectionLabel(activeTab)}</h2>
          <FieldEditor name={activeTab} value={content[activeTab]} path={[activeTab]} actions={actions} />
        </section>

        <section
          aria-label="Prévia"
          className={`${mobileView === "previa" ? "block" : "hidden"} min-h-0 p-3 lg:block lg:p-4`}
        >
          <PreviewPane content={previewContent} section={activeTab} onEdit={goToField} />
        </section>
      </div>

      {showChanges && hasPendingChanges && (
        <aside
          aria-label="Alterações pendentes"
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-linha bg-s1 shadow-[-30px_0_80px_-30px_rgba(0,0,0,0.9)]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-linha p-4">
            <h2 className="display text-lg">Alterações pendentes ({changes.length})</h2>
            <button
              type="button"
              onClick={() => setShowChanges(false)}
              className="rounded-full border border-linha px-3.5 py-2 text-sm text-suave hover:text-texto"
            >
              Fechar
            </button>
          </div>

          <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-4">
            {changes.slice(0, 120).map((change) => (
              <li key={change.path}>
                <button
                  type="button"
                  onClick={() => goToField(change.path)}
                  className="flex w-full flex-col gap-1.5 rounded-xl border border-linha bg-fundo p-3 text-left text-sm transition-colors hover:border-ouro"
                >
                  <span className="font-medium">{pathLabel(change.path)}</span>
                  <span className="break-words text-suave line-through decoration-suave/50">{change.before || "(vazio)"}</span>
                  <span className="break-words text-texto">{change.after || "(vazio)"}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="flex gap-2 border-t border-linha p-4">
            <button
              type="button"
              onClick={discard}
              disabled={saving}
              className="flex-1 rounded-full border border-linha py-3 text-sm font-medium text-suave hover:text-texto"
            >
              Descartar tudo
            </button>
            <button type="button" onClick={save} disabled={saving} className="btn btn-primary !min-h-11 flex-1 !py-2 text-sm">
              {saving ? "Salvando…" : "Salvar"}
            </button>
          </div>
        </aside>
      )}

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4">
        {toasts.map((toast) => (
          <p
            key={toast.id}
            role={toast.tone === "erro" ? "alert" : "status"}
            className={`pointer-events-auto max-w-md rounded-2xl border px-4 py-3 text-sm shadow-[0_20px_60px_-20px_rgba(0,0,0,0.9)] ${
              toast.tone === "erro" ? "border-red-400/60 bg-[#2a0f12] text-red-100" : "border-linha bg-s2 text-texto"
            }`}
          >
            {toast.text}
          </p>
        ))}
      </div>
    </main>
  );
}
