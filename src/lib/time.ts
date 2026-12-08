/** Offset (en minutos) de una zona horaria en una fecha concreta. */
function tzOffsetMinutes(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return (asUtc - date.getTime()) / 60000;
}

/**
 * Próxima fecha (en UTC) para un día de la semana (0 = lunes) y hora "HH:MM"
 * en la zona horaria de la marca. Siempre en el futuro.
 */
export function nextSlot(dayIndex: number, time: string, timeZone: string, from = new Date()): Date {
  const [h, m] = time.split(":").map(Number);
  for (let add = 0; add <= 7; add++) {
    const probe = new Date(from.getTime() + add * 86400000);
    const local = new Date(probe.getTime() + tzOffsetMinutes(probe, timeZone) * 60000);
    const weekday = (local.getUTCDay() + 6) % 7; // lunes = 0
    if (weekday !== dayIndex) continue;
    const wallUtc = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), h, m);
    const candidate = new Date(wallUtc - tzOffsetMinutes(new Date(wallUtc), timeZone) * 60000);
    if (candidate > from) return candidate;
  }
  return new Date(from.getTime() + 7 * 86400000);
}

export function formatDateTime(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat("es-ES", {
    timeZone, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  }).format(date);
}
