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
