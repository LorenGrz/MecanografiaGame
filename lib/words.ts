import { chordsFor } from "./keymap";
import type { LayoutId } from "./layouts";

export type Lang = "es" | "en";

const EN = `the be of and a to in he have it that for they with as not on she at by this we you do but from or which one would
all will there say who make when can more if no man out other so what time up go about than into could state only new year some
take come these know see use get like then first any work now may such give over think most even find day also after way many must
look before great back through long where much should well people down own just because good each those feel seem how high too
place little world very still nation hand old life tell write become here show house both between need mean call develop under
last right move thing general school never same another begin while number part turn real leave might want point form off child
few small since against ask late home interest large person end open public follow during present without again hold around
possible head consider word program problem however lead system set order eye plan run keep face fact group play stand increase
early course change help line city water light night story money music friend family`;

const ES = `de la que el en y a los se del las un por con no una su para es al lo como más pero sus le ya o este sí porque esta
entre cuando muy sin sobre también me hasta hay donde quien desde todo nos durante todos uno les ni contra otros ese eso ante ellos
esto antes algunos qué unos yo otro otras otra él tanto esa estos mucho quienes nada muchos cual poco ella estar estas algunas algo
nosotros mi mis tú te tu tus ellas mío tuyo suyo nuestro esos esas estoy estás está estamos están ser fue era año años día días
vez casa vida tiempo mundo hombre mujer niño país ciudad trabajo parte lugar forma caso agua noche mano camino historia momento
cosa ejemplo nombre hacer tener decir poder ir ver dar saber querer llegar pasar deber poner parecer quedar creer hablar llevar
dejar seguir encontrar llamar venir pensar salir volver tomar conocer vivir sentir tratar mirar contar empezar esperar buscar
entrar trabajar escribir perder entender pedir recibir recordar terminar aparecer conseguir servir necesitar leer cambiar crear
abrir ganar traer aceptar explicar bien así ahora después siempre nunca aquí allí hoy mañana mejor gran nuevo grande bueno
primero último mismo cada solo largo pequeño claro fácil español corazón canción música amigo familia mañana`;

const toList = (text: string) => [
  ...new Set(text.split(/\s+/).filter(Boolean)),
];

export const WORDS: Record<Lang, readonly string[]> = {
  en: toList(EN),
  es: toList(ES),
};

const capitalize = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

/**
 * Random words from the language list. With punctuation: sentences of 4 to 10 words,
 * capitalized, ending in "." and with an occasional ",".
 */
export function generateText(
  lang: Lang,
  count: number,
  punctuation: boolean,
  rng: () => number = Math.random,
): string {
  const list = WORDS[lang];
  const words: string[] = [];
  for (let i = 0; i < count; i++) {
    let word = list[Math.floor(rng() * list.length)] ?? "";
    if (word === words.at(-1))
      word = list[(list.indexOf(word) + 1) % list.length] ?? word;
    words.push(word);
  }
  if (!punctuation) return words.join(" ");

  let sentenceStart = 0;
  let sentenceLength = 4 + Math.floor(rng() * 7);
  return words
    .map((word, i) => {
      const pos = i - sentenceStart;
      const last = pos === sentenceLength - 1 || i === words.length - 1;
      let out = pos === 0 ? capitalize(word) : word;
      if (last) {
        out += ".";
        sentenceStart = i + 1;
        sentenceLength = 4 + Math.floor(rng() * 7);
      } else if (pos > 0 && rng() < 0.12) {
        out += ",";
      }
      return out;
    })
    .join(" ");
}

/** Spanish without accents: á → a, ü → u, ñ → n (case kept). */
export const stripAccents = (text: string): string =>
  text.normalize("NFD").replace(/\p{M}/gu, "").normalize("NFC");

const LOOKALIKES: [RegExp, string][] = [
  [/[“”„«»]/g, '"'],
  [/[‘’‚]/g, "'"],
  [/[—–‒−]/g, "-"],
  [/…/g, "..."],
];

/** Pasted text tidied up: typographic quotes and dashes become plain ones, and line breaks and runs of spaces become one space. */
export function normalizeText(raw: string): string {
  let text = raw.normalize("NFC");
  for (const [from, to] of LOOKALIKES) text = text.replace(from, to);
  return text.replace(/\s+/g, " ").trim();
}

/**
 * Text made typeable on a layout: a char with no keys loses its accent (à → a on every layout,
 * á → a on US) and is dropped if it still has none (¿ outside Spanish keyboards, emoji).
 */
export function fitText(text: string, layout: LayoutId): string {
  return [...text]
    .map((ch) => (chordsFor(ch, layout) ? ch : stripAccents(ch)))
    .filter((ch) => ch.length === 1 && chordsFor(ch, layout))
    .join("")
    .replace(/ +/g, " ")
    .trim();
}
