import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden="true">
      <g fill="currentColor">
        <path d="M256 88 52 182l204 94 204-94L256 88Z" />
        <path
          d="M140 226v64c0 32 52 58 116 58s116-26 116-58v-64l-116 54-116-54Z"
          opacity="0.92"
        />
      </g>
      <g stroke="#fbbf24" fill="#fbbf24">
        <path d="M452 188v100" strokeWidth="26" strokeLinecap="round" />
        <circle cx="452" cy="312" r="28" />
      </g>
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
        <LogoMark className="h-5 w-5 text-white" />
      </span>
      <span className="text-xl font-bold tracking-tight text-white">
        Study <span className="text-amber-300">IQ</span>
      </span>
    </span>
  );
}