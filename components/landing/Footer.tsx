import Link from "next/link";
import { Instrument_Serif, Manrope } from "next/font/google";
import { Route, ArrowUpRight, ArrowUp } from "lucide-react";

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  display: "swap",
});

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

function GithubIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.08c-3.09.67-3.74-1.31-3.74-1.31-.51-1.29-1.24-1.63-1.24-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 .1.76 1.98 3.33 1.51.1-.73.39-1.23.71-1.51-2.47-.28-5.07-1.24-5.07-5.5 0-1.22.44-2.21 1.15-2.99-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.11-1.44 3.05-1.14 3.05-1.14.61 1.54.23 2.68.11 2.96.72.78 1.15 1.77 1.15 2.99 0 4.27-2.6 5.21-5.08 5.49.4.35.76 1.03.76 2.08v3.08c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.45 2H3.55C2.69 2 2 2.68 2 3.53v16.94c0 .85.69 1.53 1.55 1.53h16.9c.86 0 1.55-.68 1.55-1.53V3.53c0-.85-.69-1.53-1.55-1.53ZM7.93 18.8H4.98V9.25h2.95v9.55ZM6.46 7.94a1.71 1.71 0 1 1 0-3.42 1.71 1.71 0 0 1 0 3.42Zm12.36 10.86h-2.95v-4.65c0-1.11-.02-2.54-1.55-2.54-1.55 0-1.79 1.21-1.79 2.46v4.73H9.58V9.25h2.83v1.3h.04c.39-.75 1.36-1.55 2.8-1.55 2.99 0 3.57 1.97 3.57 4.54v5.26Z" />
    </svg>
  );
}

const socialClass =
  "grid h-11 w-11 place-items-center rounded-xl border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.04)] text-[#b9cbbd] transition duration-300 hover:-translate-y-0.5 hover:border-[#b7f56a] hover:bg-[rgba(183,245,106,0.08)] hover:text-[#b7f56a]";

const linkClass =
  "group flex w-fit items-center gap-2 text-[14px] font-medium text-[#a9bcae] transition duration-200 hover:text-[#b7f56a]";

export default function Footer() {
  return (
    <footer
      className={`${sans.className} relative isolate overflow-hidden bg-[#0b2a1d] text-white`}
    >
      {/* Glows */}
      <div className="pointer-events-none absolute -left-32 -top-32 -z-10 h-[420px] w-[420px] rounded-full bg-[rgba(183,245,106,0.07)] blur-[110px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 -z-10 h-[420px] w-[420px] rounded-full bg-[rgba(108,187,114,0.12)] blur-[120px]" />

      {/* Top highlight */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(183,245,106,0.35)] to-transparent" />

      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10">
        <div className="grid gap-14 pb-14 pt-20 md:grid-cols-[1.6fr_1fr_1fr] md:gap-12">
          {/* Brand */}
          <div>
            <Link href="/" className="group inline-flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-[#c6fb82] to-[#a6e65a] text-[#0f3626] shadow-[0_10px_24px_-8px_rgba(183,245,106,0.5),inset_0_1px_0_rgba(255,255,255,0.5)] transition duration-300 group-hover:-rotate-3 group-hover:scale-105">
                <Route size={23} strokeWidth={2.3} />
              </span>

              <span className="leading-none">
                <span className="block text-[22px] font-extrabold tracking-[-0.04em]">
                  FOVE<span className="text-[#b7f56a]">.</span>
                </span>
                <span
                  className={`${serif.className} mt-1 block text-[14px] italic tracking-[0.02em] text-[#9db3a2]`}
                >
                  Road Sense
                </span>
              </span>
            </Link>

            <p
              className={`${serif.className} mt-8 max-w-[420px] text-[clamp(1.7rem,2.6vw,2.2rem)] leading-[1.15] tracking-[-0.01em] text-white`}
            >
              Smarter roads.{" "}
              <span className="italic text-[#b7f56a]">Safer journeys.</span>
            </p>

            <p className="mt-5 max-w-[400px] text-[14px] leading-[1.8] text-[#9db3a2]">
              Building a smarter approach to road condition monitoring through
              community reporting, geospatial technology and road intelligence.
            </p>

            <div className="mt-7 flex gap-3">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className={socialClass}
              >
                <GithubIcon />
              </a>

              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className={socialClass}
              >
                <LinkedinIcon />
              </a>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b7f56a]">
              Explore
            </h3>
            <div className="mt-6 flex flex-col gap-4">
              {footerLinks.platform.map((link) => (
                <a key={link.label} href={link.href} className={linkClass}>
                  {link.label}
                  <ArrowUpRight
                    size={13}
                    className="-translate-x-1 opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                  />
                </a>
              ))}
            </div>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b7f56a]">
              Your account
            </h3>
            <div className="mt-6 flex flex-col gap-4">
              {footerLinks.account.map((link) => (
                <Link key={link.label} href={link.href} className={linkClass}>
                  {link.label}
                  <ArrowUpRight
                    size={13}
                    className="-translate-x-1 opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-4 border-t border-[rgba(255,255,255,0.1)] py-6 text-xs text-[#8aa190] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} FOVE Road Sense. All rights reserved.
          </p>

          <a
            href="#home"
            className="group inline-flex w-fit items-center gap-2 rounded-full border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.04)] py-1.5 pl-4 pr-1.5 font-semibold text-[#c3d3c7] transition duration-300 hover:border-[#b7f56a] hover:text-[#b7f56a]"
          >
            Back to top
            <span className="grid h-7 w-7 place-items-center rounded-full bg-[rgba(255,255,255,0.08)] transition duration-300 group-hover:bg-[#b7f56a] group-hover:text-[#0f3626]">
              <ArrowUp size={14} />
            </span>
          </a>
        </div>
      </div>

      {/* Watermark (cropped, fades out at the bottom edge) */}
      <div
        aria-hidden
        className="pointer-events-none relative mx-auto mt-2 h-[clamp(56px,8vw,128px)] w-full max-w-[1240px] select-none overflow-hidden"
      >
        <div
          className={`${sans.className} text-center font-extrabold leading-[0.8] tracking-[-0.06em]`}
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