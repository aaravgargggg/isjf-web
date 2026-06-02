import Link from "next/link";

type PortalShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
  action?: React.ReactNode;
};

export default function PortalShell({
  eyebrow,
  title,
  description,
  children,
  action,
}: PortalShellProps) {
  return (
    <main className="min-h-screen bg-[#08090D] px-4 py-6 text-[#F5F7FA] md:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="flex flex-col gap-5 rounded-[8px] border border-white/[0.08] bg-white/[0.04] p-5 backdrop-blur-xl md:flex-row md:items-end md:justify-between md:p-7">
          <div className="max-w-3xl">
            <Link
              href="/"
              className="mb-8 inline-flex text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37]"
            >
              ISJF.2026
            </Link>
            <p className="text-xs uppercase tracking-[0.22em] text-white/45">{eyebrow}</p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight md:text-5xl">
              {title}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-white/65 md:text-base">
              {description}
            </p>
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </header>
        {children}
      </div>
    </main>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-2 text-xs uppercase tracking-[0.16em] text-white/50">
      <span>{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  "min-h-11 rounded-[8px] border border-white/[0.1] bg-[#0D1118] px-3 py-2 text-sm text-white outline-none transition focus:border-[#D4AF37]/70";

export const buttonClass =
  "inline-flex min-h-11 items-center justify-center rounded-[8px] border border-[#D4AF37]/40 bg-[#D4AF37] px-4 py-2 text-sm font-semibold text-[#08090D] transition hover:bg-[#E7C955] disabled:cursor-not-allowed disabled:opacity-50";

export const ghostButtonClass =
  "inline-flex min-h-11 items-center justify-center rounded-[8px] border border-white/[0.12] bg-white/[0.05] px-4 py-2 text-sm font-semibold text-white transition hover:border-[#D4AF37]/50 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50";

export const panelClass =
  "rounded-[8px] border border-white/[0.08] bg-white/[0.04] p-4 backdrop-blur-xl md:p-5";
