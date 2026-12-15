import { Plus_Jakarta_Sans, DM_Serif_Display } from "next/font/google";

// Loaded once in app/layout.tsx. Components use the font-sans and font-serif
// utilities, which read these variables through app/globals.css.
export const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

export const serif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-dm-serif",
});
