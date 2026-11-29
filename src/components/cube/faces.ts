import {
  siBunnydotnet,
  siCapacitor,
  siDocker,
  siExpo,
  siExpress,
  siFramer,
  siGithub,
  siGooglegemini,
  siGraphql,
  siJavascript,
  siLivekit,
  siMongodb,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siNuxt,
  siPostgresql,
  siPrisma,
  siReact,
  siReactquery,
  siRedis,
  siSocketdotio,
  siStripe,
  siSupabase,
  siTailwindcss,
  siTypescript,
  siUpstash,
  siVercel,
  siVuedotjs,
  siZod,
  siZoho,
} from "simple-icons";

/** What's printed on one sticker. Brands missing from simple-icons use `text`. */
export type Sticker =
  | { kind: "icon"; path: string }
  | { kind: "text"; text: string }
  | { kind: "label"; text: string }
  | { kind: "blank" };

const icon = (i: { path: string }): Sticker => ({ kind: "icon", path: i.path });
const text = (t: string): Sticker => ({ kind: "text", text: t });

/** Face directions, in cube-local space. */
export type FaceDir = "+x" | "-x" | "+y" | "-y" | "+z" | "-z";

/**
 * One tech category per face. The centre sticker of each face carries the
 * category name; 8 tools fill the ring around it (blanks only if a face runs short).
 * Only tools that appear in the portfolio's projects / about copy.
 */
export const FACES: Record<FaceDir, { label: string; items: Sticker[] }> = {
  "+z": {
    label: "Frontend",
    items: [
      icon(siReact),
      icon(siNextdotjs),
      icon(siTypescript),
      icon(siJavascript),
      icon(siTailwindcss),
      icon(siVuedotjs),
      icon(siNuxt),
      icon(siFramer),
    ],
  },
  "+x": {
    label: "Backend",
    items: [
      icon(siNodedotjs),
      icon(siNestjs),
      icon(siExpress),
      icon(siSocketdotio),
      icon(siGraphql),
      text("BullMQ"),
      icon(siZod),
      text("Serverless"),
    ],
  },
  "+y": {
    label: "Data",
    items: [
      icon(siPostgresql),
      icon(siSupabase),
      icon(siMongodb),
      icon(siRedis),
      icon(siPrisma),
      icon(siUpstash),
      icon(siReactquery),
      text("RLS"),
    ],
  },
  "-x": {
    label: "Infra",
    items: [
      text("AWS"),
      icon(siDocker),
      icon(siVercel),
      icon(siGithub),
      icon(siCapacitor),
      icon(siExpo),
      icon(siLivekit),
      icon(siBunnydotnet),
    ],
  },
  "-y": {
    label: "AI",
    items: [
      text("OpenAI"),
      icon(siGooglegemini),
      text("HeyGen"),
      text("Multimodal"),
      text("Web Speech"),
      text("Chatbots"),
      text("AI Triage"),
      text("Transcription"),
    ],
  },
  "-z": {
    label: "Payments",
    items: [
      icon(siStripe),
      text("Paystack"),
      text("Flutterwave"),
      icon(siZoho),
      text("Subscriptions"),
      text("Idempotency"),
      text("ACID"),
      text("Virtual Accts"),
    ],
  },
};

// Fill edges before corners so sparse faces stay balanced around the label.
const PLACEMENT = [1, 7, 3, 5, 0, 8, 2, 6];

/** Returns the 9 stickers of a face in row-major order (index 4 = centre label). */
export function faceGrid(dir: FaceDir): Sticker[] {
  const { label, items } = FACES[dir];
  const grid: Sticker[] = Array.from({ length: 9 }, () => ({ kind: "blank" }));
  grid[4] = { kind: "label", text: label };
  items.slice(0, 8).forEach((item, i) => (grid[PLACEMENT[i]] = item));
  return grid;
}
