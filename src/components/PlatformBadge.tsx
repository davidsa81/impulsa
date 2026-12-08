const STYLE: Record<string, { bg: string; short: string; name: string }> = {
  instagram: { bg: "#E1306C", short: "IG", name: "Instagram" },
  facebook: { bg: "#1877F2", short: "f", name: "Facebook" },
  tiktok: { bg: "#111111", short: "TT", name: "TikTok" },
  linkedin: { bg: "#0A66C2", short: "in", name: "LinkedIn" },
  youtube: { bg: "#E62117", short: "YT", name: "YouTube" },
};

export function platformName(p: string) {
  return STYLE[p]?.name ?? p;
}

export function PlatformBadge({ platform, size = 40 }: { platform: string; size?: number }) {
  const s = STYLE[platform] ?? { bg: "#333", short: "?" };
  return (
    <span className="flex shrink-0 items-center justify-center rounded-xl font-bold text-white" style={{ width: size, height: size, background: s.bg, fontSize: size * 0.34 }} aria-hidden="true">
      {s.short}
    </span>
  );
}
