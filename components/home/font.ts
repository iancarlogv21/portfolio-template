// components/home/font.ts
// The typeface of the home page and the top bar (the section pages keep theirs). Any Google font works.
import { Schibsted_Grotesk } from "next/font/google";

export const homeFont = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-home" });
