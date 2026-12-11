import { useEffect, useRef, useState } from "react";
import { parsePreviewMessage, type PreviewMessage } from "@/lib/previewBridge";

const DEVICES = {
  celular: { label: "Celular", width: 390, height: 844 },
  tablet: { label: "Tablet", width: 820, height: 1180 },
  computador: { label: "Computador", width: 1440, height: 900 },
} as const;

type DeviceKey = keyof typeof DEVICES;

type PreviewPaneProps = {
  /** Rascunho atual, já com as imagens pendentes resolvidas. */
  content: Record<string, any>;
  /** Seção aberta no painel: a prévia rola até ela. */
  section: string;
  /** Clique em um trecho da prévia. */
  onEdit: (path: string) => void;
};

/** O site de verdade, em um iframe, recebendo o rascunho a cada alteração. */
export default function PreviewPane({ content, section, onEdit }: PreviewPaneProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const latest = useRef({ content, section, onEdit });
  const [ready, setReady] = useState(false);
  const [device, setDevice] = useState<DeviceKey>("celular");
  const [scale, setScale] = useState(1);

  latest.current = { content, section, onEdit };

  function send(message: PreviewMessage) {
    frameRef.current?.contentWindow?.postMessage(message, window.location.origin);
  }

  // Conversa com a prévia: ela avisa quando está pronta e quando alguém clica em um trecho.
  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.source !== frameRef.current?.contentWindow) return;

      const message = parsePreviewMessage(event, window.location.origin);
      if (!message) return;

      if (message.type === "wm-preview:ready") {
        setReady(true);
        send({ type: "wm-preview:content", content: latest.current.content });
        send({ type: "wm-preview:focus", section: latest.current.section });
      } else if (message.type === "wm-preview:edit") {
        latest.current.onEdit(message.path);
      }
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // Cada alteração vai para a prévia (com um respiro para não travar a digitação).
  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => send({ type: "wm-preview:content", content }), 80);
    return () => window.clearTimeout(timer);
  }, [content, ready]);

  useEffect(() => {
    if (ready) send({ type: "wm-preview:focus", section });
  }, [section, ready]);

  // O aparelho escolhido é desenhado no tamanho real e reduzido para caber.
  const size = DEVICES[device];

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const fit = () => {
      const widthScale = (stage.clientWidth - 16) / size.width;
      const heightScale = (stage.clientHeight - 16) / size.height;
      setScale(Math.min(1, widthScale, heightScale));
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [size.width, size.height]);

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Aparelho da prévia" className="flex rounded-full border border-linha p-1">
          {(Object.keys(DEVICES) as DeviceKey[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={device === key}
              onClick={() => setDevice(key)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                device === key ? "bg-texto text-fundo" : "text-suave hover:text-texto"
              }`}
            >
              {DEVICES[key].label}
            </button>
          ))}
        </div>
        <p className="text-sm text-suave">
          {ready ? "Clique em um texto ou imagem da prévia para editar." : "Abrindo a prévia…"}
        </p>
      </div>

      <div ref={stageRef} className="relative min-h-0 flex-1 overflow-hidden rounded-2xl border border-linha bg-black/40">
        <div
          className="absolute left-1/2 top-2 origin-top overflow-hidden rounded-[1.25rem] border border-linha bg-fundo shadow-[0_30px_90px_-30px_rgba(0,0,0,0.9)]"
          style={{
            width: size.width,
            height: size.height,
            transform: `translateX(-50%) scale(${scale})`,
          }}
        >
          <iframe
            ref={frameRef}
            src="/?preview=1"
            title="Prévia do site"
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
