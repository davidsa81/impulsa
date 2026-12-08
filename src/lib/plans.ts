export type PlanId = "free" | "pro" | "business" | "agency";

export const PLANS: Record<PlanId, {
  name: string;
  priceEur: number;
  maxBrands: number;
  maxAccounts: number;
  platforms: string[];
  ideasPerMonth: number;
  automations: number;
  aiReplies: boolean;
}> = {
  free: { name: "Gratis", priceEur: 0, maxBrands: 1, maxAccounts: 1, platforms: ["instagram", "facebook"], ideasPerMonth: 10, automations: 1, aiReplies: false },
  pro: { name: "Pro", priceEur: 15, maxBrands: 1, maxAccounts: 3, platforms: ["instagram", "facebook", "tiktok", "linkedin"], ideasPerMonth: 1000, automations: 10, aiReplies: false },
  business: { name: "Business", priceEur: 39, maxBrands: 1, maxAccounts: 10, platforms: ["instagram", "facebook", "tiktok", "linkedin", "youtube"], ideasPerMonth: 1000, automations: 50, aiReplies: true },
  agency: { name: "Agencia", priceEur: 99, maxBrands: 10, maxAccounts: 50, platforms: ["instagram", "facebook", "tiktok", "linkedin", "youtube"], ideasPerMonth: 5000, automations: 200, aiReplies: true },
};

export function plan(id: string) {
  return PLANS[(id in PLANS ? id : "free") as PlanId];
}

export const PLAN_COPY: Record<PlanId, { tagline: string; features: string[] }> = {
  free: { tagline: "Para empezar a probar", features: ["1 marca y 1 red social", "10 ideas con IA al mes", "1 automatización de DMs", "Analítica básica"] },
  pro: { tagline: "Para creadores que van en serio", features: ["3 redes sociales", "Ideas con IA ilimitadas", "Piloto automático", "10 automatizaciones de DMs"] },
  business: { tagline: "Para negocios con varias redes", features: ["Hasta 10 redes", "Respuestas a comentarios con IA", "50 automatizaciones de DMs", "Analítica avanzada"] },
  agency: { tagline: "Para agencias y freelances", features: ["Hasta 10 marcas de clientes", "50 redes sociales", "Equipo y aprobación de clientes", "Informes por marca"] },
};
