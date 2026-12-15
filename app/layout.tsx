import type { Metadata } from "next";
import MotionProvider from "@/components/MotionProvider";
import { sans, serif } from "@/lib/fonts";
import "./globals.css";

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
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body className="font-sans">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
