export function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="rounded-xl bg-surface-2 p-3">
      <p className="font-display text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}
