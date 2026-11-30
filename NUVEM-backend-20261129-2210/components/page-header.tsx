export function PageHeader({
  eyebrow, title, sub, action,
}: { eyebrow?: string; title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-6">
      <div>
        {eyebrow && <p className="text-[11px] uppercase tracking-[.16em] text-muted">{eyebrow}</p>}
        <h1 className="text-2xl font-bold tracking-tight mt-1">{title}</h1>
        {sub && <p className="text-[13px] text-muted mt-1">{sub}</p>}
      </div>
      {action}
    </div>
  );
}
