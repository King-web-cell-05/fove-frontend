import type { Metadata, Viewport } from "next";
import AppSetup from "@/components/install/AppSetup";
import MotionProvider from "@/components/MotionProvider";
import { sans, serif } from "@/lib/fonts";
import { STARTUP_IMAGES } from "@/lib/startupImages";
import "./globals.css";

export const metadata: Metadata = {
  title: "FOVE Road Sense",
  description:
    "Smarter roads. Safer journeys. Report hazards and access actionable road intelligence.",
  appleWebApp: { title: "FOVE", startupImage: STARTUP_IMAGES },
};

export const viewport: Viewport = { themeColor: "#f7f9f6" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body className="font-sans">
        <AppSetup />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
