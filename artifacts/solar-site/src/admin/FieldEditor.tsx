import { blankLike, isImageKey, isPendingImage, PENDING_IMAGE_PREFIX } from "@/lib/contentOps";
import { isHex } from "@/lib/theme";
import { fieldLabel, HIDDEN_PATHS } from "./labels";

export type EditorActions = {
  update: (path: string[], value: unknown) => void;
  add: (path: string[], template: unknown) => void;
  remove: (path: string[], index: number) => void;
  move: (path: string[], from: number, to: number) => void;
  pickImage: (path: string[], file: File) => void;
  previews: Record<string, string>;
  /** Lista publicada no mesmo caminho: dá o formato de um item novo quando a lista está vazia. */
  reference?: (path: string[]) => unknown[];
};

type FieldEditorProps = {
  name: string;
  value: unknown;
  path: string[];
  actions: EditorActions;
  /** Rótulo já mostrado por quem chamou (item de lista). */
  hideLabel?: boolean;
};

const INPUT =
  "w-full rounded-xl border border-linha bg-fundo px-3.5 py-3 text-[0.95rem] text-texto outline-none transition-colors placeholder:text-suave/60 focus:border-ouro";
const SMALL_BUTTON =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-linha px-2.5 text-sm text-suave transition-colors hover:bg-white/10 hover:text-texto disabled:opacity-30";

function itemTitle(item: unknown, index: number) {
  if (typeof item === "string") return item || `Item ${index + 1}`;
  if (item && typeof item === "object") {
    const record = item as Record<string, unknown>;
    const title = record.title || record.name || record.question || record.label || record.value;
    if (typeof title === "string" && title) return title;
  }
  return `Item ${index + 1}`;
}

export default function FieldEditor({ name, value, path, actions, hideLabel = false }: FieldEditorProps) {
  const pathKey = path.join(".");
  const id = `field-${pathKey}`;

  if (HIDDEN_PATHS.has(pathKey)) return null;

  if (Array.isArray(value)) {
    return (
      <fieldset data-field={pathKey} className="flex min-w-0 flex-col gap-3 rounded-2xl border border-linha p-4">
        <legend className="px-2 text-sm font-semibold text-texto">{fieldLabel(name)}</legend>

        {value.length === 0 && <p className="text-sm text-suave">Lista vazia. Esta parte não aparece no site.</p>}

        {value.map((item, index) => (
          <details key={index} className="group min-w-0 rounded-xl border border-linha bg-s1" open={typeof item === "string"}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3.5 py-2.5 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 truncate text-sm font-medium">{itemTitle(item, index)}</span>
              <span className="flex shrink-0 gap-1">
                <button
                  type="button"
                  className={SMALL_BUTTON}
                  aria-label="Mover para cima"
                  disabled={index === 0}
                  onClick={(event) => {
                    event.preventDefault();
                    actions.move(path, index, index - 1);
                  }}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className={SMALL_BUTTON}
                  aria-label="Mover para baixo"
                  disabled={index === value.length - 1}
                  onClick={(event) => {
                    event.preventDefault();
                    actions.move(path, index, index + 1);
                  }}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className={`${SMALL_BUTTON} hover:!border-red-400 hover:!text-red-300`}
                  // O último item fica: é ele que guarda o formato dos próximos.
                  disabled={value.length <= 1}
                  title={value.length <= 1 ? "A lista precisa de pelo menos um item" : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    actions.remove(path, index);
                  }}
                >
                  Remover
                </button>
              </span>
            </summary>
            <div className="flex flex-col gap-4 border-t border-linha p-3.5">
              <FieldEditor name={name} value={item} path={[...path, String(index)]} actions={actions} hideLabel />
            </div>
          </details>
        ))}

        <button
          type="button"
          className="rounded-xl border border-dashed border-linha py-2.5 text-sm font-medium text-suave transition-colors hover:border-ouro hover:text-texto"
          onClick={() => actions.add(path, blankLike(value, actions.reference?.(path)))}
        >
          Adicionar item
        </button>
      </fieldset>
    );
  }

  if (value && typeof value === "object") {
    const entries = Object.entries(value);
    const fields = entries.map(([key, inner]) => (
      <FieldEditor key={key} name={key} value={inner} path={[...path, key]} actions={actions} />
    ));

    if (hideLabel || path.length === 1) return <div className="flex flex-col gap-4">{fields}</div>;

    return (
      <fieldset data-field={pathKey} className="flex min-w-0 flex-col gap-4 rounded-2xl border border-linha p-4">
        <legend className="px-2 text-sm font-semibold text-texto">{fieldLabel(name)}</legend>
        {fields}
      </fieldset>
    );
  }

  if (typeof value === "number") {
    return (
      <div data-field={pathKey} className="flex flex-col gap-1.5">
        <label htmlFor={id} className="text-sm text-suave">
          {fieldLabel(name)}
        </label>
        <input
          id={id}
          type="number"
          value={value}
          onChange={(event) => actions.update(path, Number(event.target.value))}
          className={INPUT}
        />
      </div>
    );
  }

  if (typeof value !== "string") return null;

  const label = hideLabel ? null : (
    <label htmlFor={id} className="text-sm text-suave">
      {fieldLabel(name)}
    </label>
  );

  // Cores da paleta
  if (path[0] === "theme" && path[1] === "colors") {
    return (
      <div data-field={pathKey} className="flex flex-col gap-1.5">
        {label}
        <div className="flex items-center gap-3">
          <input
            type="color"
            aria-label={`${fieldLabel(name)}: escolher cor`}
            value={isHex(value) ? value : "#000000"}
            onChange={(event) => actions.update(path, event.target.value.toUpperCase())}
            className="h-12 w-14 shrink-0 cursor-pointer rounded-xl border border-linha bg-fundo p-1"
          />
          <input
            id={id}
            value={value}
            maxLength={7}
            spellCheck={false}
            onChange={(event) => actions.update(path, event.target.value)}
            className={`${INPUT} font-mono uppercase`}
            aria-invalid={!isHex(value)}
          />
        </div>
        {!isHex(value) && <p className="text-sm text-red-300">Use o formato #RRGGBB. Enquanto isso o site usa a cor padrão.</p>}
      </div>
    );
  }

  // Imagens
  if (isImageKey(name)) {
    const pending = isPendingImage(value);
    const preview = pending ? actions.previews[value.slice(PENDING_IMAGE_PREFIX.length)] : value;

    return (
      <div data-field={pathKey} className="flex flex-col gap-2">
        {label}
        <div className="flex items-center gap-3">
          <div className="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-linha bg-fundo">
            {preview ? (
              <img src={preview} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="text-xs text-suave">Sem imagem</span>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <label className="inline-flex w-fit cursor-pointer items-center rounded-xl border border-linha bg-white/5 px-4 py-2.5 text-sm font-medium transition-colors hover:bg-white/10 focus-within:border-ouro">
              Trocar imagem
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) actions.pickImage(path, file);
                  event.currentTarget.value = "";
                }}
              />
            </label>
            {pending ? (
              <p className="text-sm text-ouro">Nova imagem pronta. Ela é enviada quando você salvar.</p>
            ) : (
              <input
                id={id}
                value={value}
                onChange={(event) => actions.update(path, event.target.value)}
                className={`${INPUT} !py-2 text-sm`}
                placeholder="Endereço da imagem"
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  const long = value.length > 70 || ["description", "text", "content", "answer", "paragraph1", "paragraph2", "intro", "story", "endText"].includes(name);

  return (
    <div data-field={pathKey} className="flex flex-col gap-1.5">
      {label}
      {long ? (
        <textarea
          id={id}
          value={value}
          rows={Math.min(8, Math.max(3, Math.ceil(value.length / 48)))}
          onChange={(event) => actions.update(path, event.target.value)}
          className={`${INPUT} resize-y leading-relaxed`}
          aria-label={hideLabel ? fieldLabel(name) : undefined}
        />
      ) : (
        <input
          id={id}
          value={value}
          onChange={(event) => actions.update(path, event.target.value)}
          className={INPUT}
          aria-label={hideLabel ? fieldLabel(name) : undefined}
        />
      )}
    </div>
  );
}
