import Link from "next/link";
import { ArrowUp } from "lucide-react";
import Logo from "@/components/Logo";

const columns = [
  {
    title: "Explore",
    links: [
      { label: "Features", href: "/#features" },
      { label: "How it works", href: "/#how-it-works" },
    ],
  },
  {
    title: "Your account",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Create account", href: "/register" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms", href: "/terms" },
      { label: "Privacy", href: "/privacy" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-night text-white">
      <div className="wrap">
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 py-16 md:grid-cols-[2fr_1fr_1fr_1fr] md:py-20">
          <div className="col-span-2 md:col-span-1">
            <Logo tone="dark" />
            <p className="mt-5 max-w-[360px] text-[14px] leading-[1.75] text-[#a9bcae]">
              Road condition monitoring through community reporting, geospatial
              technology and road intelligence.
            </p>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h3 className="text-[14px] tracking-[-0.01em]">{column.title}</h3>
              <ul className="mt-4 space-y-1">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-block py-1.5 text-[14px] text-[#a9bcae] transition-colors hover:text-lime"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-white/10 py-6 text-[13px] text-[#a9bcae]">
          <p>© 2026 FOVE Road Sense. All rights reserved.</p>
          <a
            href="#top"
            className="inline-flex shrink-0 items-center gap-2 py-1.5 transition-colors hover:text-lime"
          >
            Back to top
            <ArrowUp size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
