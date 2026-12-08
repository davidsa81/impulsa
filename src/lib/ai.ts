import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import type { Brand } from "@prisma/client";

const MODEL = "claude-opus-5-5";

const IdeaSchema = z.object({
  format: z.enum(["reel", "carrusel", "post", "historia"]),
  title: z.string().describe("Título interno corto de la idea"),
  hook: z.string().describe("Primera frase o primeros 2 segundos: lo que hace que la gente se pare"),
  caption: z.string().describe("Texto completo de la publicación, listo para publicar, con llamada a la acción para seguir la cuenta"),
  hashtags: z.array(z.string()).describe("Entre 3 y 8 hashtags relevantes, sin el símbolo #"),
  platforms: z.array(z.enum(["instagram", "facebook"])),
  suggestedDay: z.number().int().describe("Día de la semana: 0 = lunes ... 6 = domingo"),
  suggestedTime: z.string().describe("Hora local en formato HH:MM"),
  why: z.string().describe("Por qué esta idea ayuda a ganar seguidores, en una frase"),
});

const IdeasSchema = z.object({ ideas: z.array(IdeaSchema) });

export type GeneratedIdea = z.infer<typeof IdeaSchema>;

const SYSTEM = `Eres el estratega de contenido de Impulsa, una app que ayuda a creadores, pequeños negocios y agencias a ganar seguidores reales en redes sociales.

Generas ideas de publicaciones listas para publicar. Cada idea debe:
- Estar pensada para que gente nueva del nicho descubra la cuenta y la siga (contenido útil, guardable o compartible; ganchos fuertes en la primera línea).
- Sonar como la marca, con el tono indicado, en español natural.
- Terminar con una llamada a la acción clara (seguir la cuenta, guardar, comentar una palabra clave).
- Ser realista para la marca: no inventes datos, precios, premios ni testimonios; si hace falta un dato concreto, escribe un hueco entre corchetes como [PRECIO].
- Variar el formato a lo largo de la semana y repartir los días.
Propón horas habituales de mayor actividad para el público de la marca.`;

export type IdeasResult = { ideas: GeneratedIdea[]; demo: boolean; notice?: string };

export async function generateIdeas(brand: Brand, count: number, recentTitles: string[]): Promise<IdeasResult> {
  const brief = [
    `Marca: ${brand.name}`,
    `Tipo de cuenta: ${brand.kind}`,
    `Nicho: ${brand.niche || "sin indicar"}`,
    `Descripción: ${brand.description || "sin indicar"}`,
    `Tono: ${brand.tone}`,
    `Objetivo: +${brand.goal} seguidores en 90 días`,
    recentTitles.length ? `Ideas recientes (no las repitas):\n- ${recentTitles.join("\n- ")}` : "",
    `Genera exactamente ${count} ideas para la próxima semana.`,
  ].filter(Boolean).join("\n");

  try {
    const client = new Anthropic();
    const response = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: betaZodOutputFormat(IdeasSchema) },
      system: SYSTEM,
      messages: [{ role: "user", content: brief }],
    });
    if (response.stop_reason === "refusal") {
      return { ideas: [], demo: false, notice: "La IA no ha podido generar ideas para esta descripción. Revisa el perfil de la marca." };
    }
    if (!response.parsed_output) {
      return { ideas: [], demo: false, notice: "La respuesta de la IA llegó incompleta. Inténtalo de nuevo." };
    }
    return { ideas: response.parsed_output.ideas.slice(0, count), demo: false };
  } catch (error) {
    const noCredentials =
      error instanceof Anthropic.AuthenticationError ||
      (error instanceof Anthropic.AnthropicError && !(error instanceof Anthropic.APIError));
    if (noCredentials) {
      return {
        ideas: demoIdeas(brand).slice(0, count),
        demo: true,
        notice: "Modo demo: configura ANTHROPIC_API_KEY para generar ideas reales con IA.",
      };
    }
    if (error instanceof Anthropic.RateLimitError) {
      return { ideas: [], demo: false, notice: "La IA está saturada en este momento. Prueba en un minuto." };
    }
    throw error;
  }
}

function demoIdeas(brand: Brand): GeneratedIdea[] {
  const n = brand.niche || "tu sector";
  return [
    { format: "reel", title: `3 errores típicos en ${n}`, hook: `El error nº 2 lo comete casi todo el mundo en ${n}.`, caption: `3 errores que vemos cada semana en ${n} (y cómo evitarlos).\n\n1. [ERROR 1]\n2. [ERROR 2]\n3. [ERROR 3]\n\nSíguenos para más trucos cada semana.`, hashtags: ["consejos", "tips", n.replace(/\s+/g, "")], platforms: ["instagram", "facebook"], suggestedDay: 1, suggestedTime: "19:30", why: "Los reels de errores comunes se comparten mucho y llegan a gente nueva." },
    { format: "carrusel", title: "Guía rápida guardable", hook: "Guárdalo para cuando lo necesites.", caption: `Guía rápida de ${n} en 5 pasos. Desliza 👉\n\n¿Te ha servido? Guárdalo y síguenos para la parte 2.`, hashtags: ["guia", "aprende", "trucos"], platforms: ["instagram"], suggestedDay: 3, suggestedTime: "13:00", why: "Los carruseles útiles se guardan y el algoritmo los empuja a no seguidores." },
    { format: "post", title: "Comenta y te lo envío", hook: "¿Quieres nuestra guía gratis?", caption: `Comenta GUIA y te enviamos por privado nuestra guía de ${n}.\n\nSíguenos para no perderte la próxima.`, hashtags: ["gratis", "guia"], platforms: ["instagram", "facebook"], suggestedDay: 5, suggestedTime: "11:00", why: "Activa la automatización comentario→DM y dispara los comentarios." },
    { format: "historia", title: "Detrás de las cámaras", hook: "Así es un día normal con nosotros.", caption: "Un vistazo a cómo trabajamos. ¿Qué te gustaría ver la próxima vez?", hashtags: ["detrasdecamaras"], platforms: ["instagram"], suggestedDay: 0, suggestedTime: "09:00", why: "Humaniza la cuenta y aumenta la conexión con los nuevos seguidores." },
  ];
}
