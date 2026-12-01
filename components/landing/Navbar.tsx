
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Menu,
  X,
  Route,
} from "lucide-react";

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#e5ebe5] bg-white/90 backdrop-blur-xl">
      <nav className="container flex h-[76px] items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#174c35] text-[#b7f56a]">
            <Route size={23} strokeWidth={2.3} />
          </span>

          <span>
            <span className="block text-xl font-extrabold tracking-tight text-[#14231b]">
              FOVE<span className="text-[#5b9b47]">.</span>
            </span>
            <span className="block text-[9px] font-bold tracking-[2.5px] text-[#718075]">
              ROAD SENSE
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-9 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-semibold text-[#647268] transition hover:text-[#174c35]"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-5 md:flex">
          <Link
            href="/login"
            className="text-sm font-bold text-[#174c35] transition hover:text-[#5b9b47]"
          >
            Log in
          </Link>

          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-[#174c35] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#103a29]"
          >
            Get started
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
          className="grid h-10 w-10 place-items-center rounded-lg border border-[#e5ebe5] text-[#174c35] md:hidden"
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </nav>

      {menuOpen && (
        <div className="border-t border-[#e5ebe5] bg-white px-5 py-5 md:hidden">
          <div className="container flex flex-col gap-5">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-sm font-semibold text-[#405348]"
              >
                {link.label}
              </a>
            ))}

            <div className="flex gap-3 border-t border-[#e5ebe5] pt-4">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="flex-1 rounded-xl border border-[#dce5dc] py-3 text-center text-sm font-bold text-[#174c35]"
              >
                Log in
              </Link>

              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#174c35] py-3 text-sm font-bold text-white"
              >
                Get started
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
