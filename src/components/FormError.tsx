export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return <p role="alert" className="rounded-xl bg-warn-tint px-3 py-2 text-sm text-warn">{message}</p>;
}
