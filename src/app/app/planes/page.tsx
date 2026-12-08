import { requireUser } from "@/lib/auth";
import { PLANS, PLAN_COPY, type PlanId } from "@/lib/plans";
import { billingTestMode, switchPlan } from "./actions";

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
      <div className="grid gap-4 sm:grid-cols-2">
      {(Object.keys(PLANS) as PlanId[]).map((id) => {
        const p = PLANS[id];
        const current = user.plan === id;
        return (
          <div key={id} className={`card relative flex flex-col gap-2 p-5 ${id === "pro" ? "border-violet/70 shadow-[0_20px_60px_-25px_rgb(91_61_245/0.7)]" : ""} ${current ? "border-gold/50" : ""}`}>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">{p.name}</h2>
              {id === "pro" && <span className="chip bg-violet text-white">Más elegido</span>}
            </div>
            <p><span className="font-display text-3xl font-bold">{p.priceEur} €</span> <span className="text-sm text-muted">{p.priceEur ? "/ mes" : "para siempre"}</span></p>
            <p className="text-sm text-muted">{PLAN_COPY[id].tagline}</p>
            <ul className="my-2 flex flex-1 flex-col gap-2 text-sm">
              {PLAN_COPY[id].features.map((f) => <li key={f} className="flex gap-2"><span className={id === "pro" ? "text-violet-soft" : "text-gold"} aria-hidden="true">✓</span>{f}</li>)}
            </ul>
            {current ? (
              <span className="btn border border-gold/40 bg-gold/10 text-gold">✓ Tu plan actual</span>
            ) : testMode ? (
              <form action={switchPlan}><input type="hidden" name="plan" value={id} /><button className={id === "pro" ? "btn-violet w-full" : "btn-gold w-full"}>Cambiar a {p.name}</button></form>
            ) : (
              <span className="btn bg-surface-2 text-muted">Muy pronto</span>
            )}
          </div>
        );
      })}
      </div>
    </div>
  );
}
