import Link from "next/link";
import { Route, ArrowUpRight, ArrowUp } from "lucide-react";

const footerLinks = {
  platform: [
    { label: "Features", href: "#features" },
    { label: "How it works", href: "#how-it-works" },
  ],
  account: [
    { label: "Log in", href: "/login" },
    { label: "Create account", href: "/register" },
  ],
};

const linkClass =
  "group flex w-fit items-center gap-2 py-0.5 font-primary text-[14px] font-medium !text-[#a9bcae] transition-colors duration-200 hover:!text-[#b7f56a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7f56a]/60 rounded";

const columnTitleClass =
  "font-heading text-[11px] font-bold uppercase tracking-[0.2em] !text-[#b7f56a]";

const arrowClass =
  "-translate-x-1 opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100";

export default function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-[#0b2a1d] text-white">
      {/* Background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 -z-10 h-[420px] w-[420px] rounded-full bg-[rgba(183,245,106,0.07)] blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 bottom-0 -z-10 h-[420px] w-[420px] rounded-full bg-[rgba(108,187,114,0.12)] blur-[120px]"
      />

      {/* Top highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(183,245,106,0.35)] to-transparent"
      />

      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10">
        {/* Main footer content */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-14 pb-14 pt-20 md:grid-cols-[1.6fr_1fr_1fr] md:gap-x-12 md:pb-16 md:pt-24 lg:gap-x-20">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link
              href="/"
              aria-label="FOVE Road Sense home"
              className="group inline-flex items-center gap-3.5"
            >
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-[#c6fb82] to-[#a6e65a] text-[#0f3626] shadow-[0_10px_24px_-8px_rgba(183,245,106,0.5),inset_0_1px_0_rgba(255,255,255,0.5)] transition duration-300 group-hover:-rotate-3 group-hover:scale-105">
                <Route size={24} strokeWidth={2.3} aria-hidden="true" />
              </span>

              <span className="leading-none">
                <span className="block font-heading text-[22px] font-extrabold tracking-[-0.04em] !text-white">
                  FOVE<span className="!text-[#b7f56a]">.</span>
                </span>
                <span className="mt-1.5 block font-heading text-[12px] font-medium tracking-[0.08em] !text-[#9db3a2]">
                  ROAD SENSE
                </span>
              </span>
            </Link>

            <p className="mt-8 max-w-[420px] font-heading text-[clamp(1.7rem,2.6vw,2.2rem)] font-semibold leading-[1.15] tracking-[-0.04em] !text-white">
              Smarter roads.{" "}
              <span className="italic !text-[#b7f56a]">Safer journeys.</span>
            </p>

            <p className="mt-5 max-w-[400px] font-primary text-[14px] leading-[1.85] !text-[#9db3a2]">
              Building a smarter approach to road condition monitoring through
              community reporting, geospatial technology and road intelligence.
            </p>

            <Link
              href="/register"
              className="group mt-8 inline-flex items-center gap-2.5 rounded-xl bg-[#b7f56a] px-5 py-3 font-heading text-[12px] font-extrabold tracking-[-0.01em] !text-[#10301f] shadow-[0_12px_28px_-12px_rgba(183,245,106,0.5)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#c8ff83]"
            >
              Get started
              <ArrowUpRight
                size={15}
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          {/* Explore */}
          <nav aria-label="Explore">
            <h3 className={columnTitleClass}>Explore</h3>
            <div className="mt-6 flex flex-col gap-4">
              {footerLinks.platform.map((link) => (
                <a key={link.label} href={link.href} className={linkClass}>
                  {link.label}
                  <ArrowUpRight size={13} aria-hidden="true" className={arrowClass} />
                </a>
              ))}
            </div>
          </nav>

          {/* Account */}
          <nav aria-label="Your account">
            <h3 className={columnTitleClass}>Your account</h3>
            <div className="mt-6 flex flex-col gap-4">
              {footerLinks.account.map((link) => (
                <Link key={link.label} href={link.href} className={linkClass}>
                  {link.label}
                  <ArrowUpRight size={13} aria-hidden="true" className={arrowClass} />
                </Link>
              ))}
            </div>
          </nav>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-5 border-t border-[rgba(255,255,255,0.1)] py-7 text-xs !text-[#8aa190] sm:flex-row sm:items-center sm:justify-between">
          <p className="font-primary">© 2026 FOVE Road Sense. All rights reserved.</p>

          <a
            href="#home"
            className="group inline-flex w-fit items-center gap-2.5 rounded-full border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.04)] py-1.5 pl-4 pr-1.5 font-primary font-semibold !text-[#c3d3c7] transition duration-300 hover:border-[#b7f56a] hover:!text-[#b7f56a]"
          >
            Back to top
            <span className="grid h-7 w-7 place-items-center rounded-full bg-[rgba(255,255,255,0.08)] transition duration-300 group-hover:bg-[#b7f56a] group-hover:text-[#0f3626]">
              <ArrowUp size={14} aria-hidden="true" />
            </span>
          </a>
        </div>
      </div>

      {/* FOVE watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative mx-auto mt-4 h-[clamp(56px,8vw,128px)] w-full max-w-[1240px] select-none overflow-hidden"
      >
        <div
          className="text-center font-heading font-extrabold leading-[0.8] tracking-[-0.06em]"
          style={{
            fontSize: "clamp(5rem, 16vw, 14rem)",
            color: "transparent",
            WebkitTextStroke: "1px rgba(183,245,106,0.16)",
            maskImage: "linear-gradient(to bottom, #000 30%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, #000 30%, transparent 100%)",
          }}
        >
          FOVE
        </div>
      </div>
    </footer>
  );
}