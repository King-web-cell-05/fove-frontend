
import Link from "next/link";
import { Route, ArrowUpRight } from "lucide-react";

const footerLinks = {
  platform: [
    { label: "Features", href: "#features" },
    { label: "How it works", href: "#how-it-works" },
    { label: "About FOVE", href: "#about" },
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

export default function Footer() {
  return (
    <footer className="bg-[#0c1711] text-white">
      <div className="container grid gap-12 py-16 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#b7f56a] text-[#103a29]">
              <Route size={23} />
            </span>

            <span>
              <span className="block text-xl font-extrabold tracking-tight">
                FOVE.
              </span>
              <span className="block text-[9px] font-bold tracking-[2.5px] text-[#9aafa0]">
                ROAD SENSE
              </span>
            </span>
          </Link>

          <p className="mt-6 max-w-[350px] text-sm leading-7 text-[#9aaca0]">
            Building a smarter approach to road condition monitoring through
            community reporting, geospatial technology and road intelligence.
          </p>

          <div className="mt-6 flex gap-3">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 text-[#b7c5ba] transition hover:border-[#b7f56a] hover:text-[#b7f56a]"
            >
              <GithubIcon />
            </a>

            <a
              href="https://www.linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 text-[#b7c5ba] transition hover:border-[#b7f56a] hover:text-[#b7f56a]"
            >
              <LinkedinIcon />
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-extrabold">Explore</h3>
          <div className="mt-6 flex flex-col gap-4">
            {footerLinks.platform.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="w-fit text-sm text-[#9aaca0] transition hover:text-[#b7f56a]"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-extrabold">Your account</h3>
          <div className="mt-6 flex flex-col gap-4">
            {footerLinks.account.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="flex w-fit items-center gap-2 text-sm text-[#9aaca0] transition hover:text-[#b7f56a]"
              >
                {link.label}
                <ArrowUpRight size={13} />
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container flex flex-col justify-between gap-3 py-6 text-xs text-[#819488] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} FOVE Road Sense. All rights reserved.
          </p>
          <p>Smarter Roads. Safer Journeys.</p>
        </div>
      </div>
    </footer>
  );
}
