import { requireUser } from "@/lib/auth";
import { PLANS, type PlanId } from "@/lib/plans";
import { billingTestMode, switchPlan } from "./actions";

const FEATURES: Record<PlanId, string> = {
  free: "1 marca · 1 red · 10 ideas IA al mes · 1 automatización",
  pro: "3 redes · ideas IA ilimitadas · piloto automático · 10 automatizaciones",
  business: "Todas las redes · respuestas con IA · 50 automatizaciones",
  agency: "Hasta 10 marcas (una por página) · 50 redes · equipo · informes",
};

export default async function Planes() {
  const user = await requireUser();
  const testMode = await billingTestMode();
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="h1">Planes</h1>
        <p className="mt-1 text-sm text-muted">Para creadores, negocios y agencias. Cancela cuando quieras.</p>
      </div>
      {testMode && <p className="rounded-xl bg-warn-tint px-3 py-2 text-sm text-warn">Modo pruebas: puedes cambiar de plan sin pagar. El cobro con tarjeta se activará al integrar Stripe.</p>}
      {(Object.keys(PLANS) as PlanId[]).map((id) => {
        const p = PLANS[id];
        const current = user.plan === id;
        return (
          <div key={id} className={`card flex flex-col gap-2 ${id === "pro" ? "border-2 border-violet" : ""}`}>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">{p.name}</h2>
              {id === "pro" && <span className="chip bg-violet text-white">Más elegido</span>}
            </div>
            <p><span className="font-display text-3xl font-bold">{p.priceEur} €</span> <span className="text-sm text-muted">{p.priceEur ? "/ mes" : "para siempre"}</span></p>
            <p className="text-sm leading-relaxed text-muted">{FEATURES[id]}</p>
            {current ? (
              <span className="btn bg-surface-2 text-muted">Plan actual</span>
            ) : testMode ? (
              <form action={switchPlan}><input type="hidden" name="plan" value={id} /><button className={id === "pro" ? "btn-violet w-full" : "btn-gold w-full"}>Cambiar a {p.name}</button></form>
            ) : (
              <span className="btn bg-surface-2 text-muted">Muy pronto</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
