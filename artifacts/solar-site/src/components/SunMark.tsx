import { cn } from "@/lib/utils";

const RAYS = Array.from({ length: 18 }, (_, index) => index * 20);

/** Sol decorativo. Gira devagar com a classe spin-slow (parado no modo leve). */
export default function SunMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={cn("pointer-events-none", className)}>
      <g fill="currentColor">
        {RAYS.map((angle) => (
          <rect
            key={angle}
            x="96.5"
            y="2"
            width="7"
            height="34"
            rx="3.5"
            transform={`rotate(${angle} 100 100)`}
          />
        ))}
        <circle cx="100" cy="100" r="52" />
      </g>
    </svg>
  );
}
