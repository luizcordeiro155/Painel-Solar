export default function NotFound() {
  return (
    <main className="relative flex min-h-[100svh] flex-col items-center justify-center gap-6 overflow-hidden bg-fundo px-5 text-center text-texto">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[90vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-3xl"
        style={{ background: "radial-gradient(circle, var(--c-sol), transparent 65%)" }}
      />
      <p className="display grad-text relative text-[clamp(5rem,22vw,14rem)] leading-none">404</p>
      <h1 className="display t-lg relative">Esta página não existe</h1>
      <p className="relative max-w-[30em] text-suave">
        O endereço pode ter mudado ou sido digitado errado. Volte ao início para ver os sistemas e pedir seu orçamento.
      </p>
      <a href="/" className="btn btn-primary relative">
        Voltar ao início
      </a>
    </main>
  );
}
