import type { Metadata } from "next";
import {
  Manrope,
  Source_Sans_3,
  Space_Mono,
} from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FOVE Road Sense",
  description:
    "Smarter roads. Safer journeys. Report hazards and access actionable road intelligence.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${manrope.variable} ${sourceSans.variable} ${spaceMono.variable}`}
      >
        {children}
      </body>
    </html>
  );
}