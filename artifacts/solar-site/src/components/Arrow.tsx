/** Seta dos botões. */
export default function Arrow({ className = "btn-arrow" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 9h12M10 4l5 5-5 5" />
    </svg>
  );
}
