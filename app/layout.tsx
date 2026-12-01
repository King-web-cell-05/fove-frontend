
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FOVE Road Sense | Smarter Roads, Safer Journeys",
  description:
    "FOVE Road Sense is a road intelligence platform designed to help communities report road hazards, monitor road conditions and support safer journeys.",
  applicationName: "FOVE Road Sense",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
