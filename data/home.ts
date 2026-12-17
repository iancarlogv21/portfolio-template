// data/home.ts
// The short lists on the home page that have no page of their own: "what i do" and the stack chips.
import { Code, Palette, Smartphone, Sparkles, Wrench, type LucideIcon } from "lucide-react";

export type Service = {
  /** Any icon from https://lucide.dev/icons */
  Icon: LucideIcon;
  name: string;
  /** Two or three tools, on one short line. */
  tools: string;
};

/** "What I do". Five fit on one line on computers. */
export const services: Service[] = [
  { Icon: Sparkles, name: "Generative AI", tools: "LLM APIs, Gemini, Python" },
  { Icon: Code, name: "Websites & Apps", tools: "Next.js, Laravel, Node.js" },
  { Icon: Smartphone, name: "Progressive Web Apps", tools: "PWA, Next.js, Supabase" },
  { Icon: Wrench, name: "Dev Tools", tools: "Python, testing, CLI tools" },
  { Icon: Palette, name: "Design", tools: "UI design, branding" },
];

/**
 * The stack chips: a name from data/tech-stack.ts, and a shorter one for the chip where it helps.
 * The whole stack is on the Stack page.
 */
export const stackChips: [name: string, short?: string][] = [
  ["Next.js"],
  ["React.js", "React"],
  ["TypeScript"],
  ["Tailwind CSS"],
  ["Node.js"],
  ["Laravel"],
  ["Python"],
  ["Supabase"],
  ["MongoDB & NoSQL", "MongoDB"],
  ["Gemini"],
  ["Figma"],
  ["Vercel"],
];
