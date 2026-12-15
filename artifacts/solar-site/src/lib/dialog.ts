const FOCUSABLE = "a[href], button:not([disabled])";

/**
 * Mantém o Tab dentro de uma janela aberta: do último controle volta ao primeiro
 * e vice-versa. Use no keydown, passando a raiz da janela.
 */
export function keepFocusInside(event: KeyboardEvent, root: HTMLElement | null) {
  if (event.key !== "Tab" || !root) return;

  const items = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((item) => item.offsetParent !== null);
  if (!items.length) return;

  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;

  if (event.shiftKey && (active === first || !root.contains(active))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (active === last || !root.contains(active))) {
    event.preventDefault();
    first.focus();
  }
}
