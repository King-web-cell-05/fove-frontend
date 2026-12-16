import type { ReactNode } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";
import Footer from "@/components/landing/Footer";
import { CONTACT_EMAIL, LEGAL_UPDATED } from "@/lib/site";

export type Section = { id: string; title: string; body: ReactNode };

type Props = { title: string; intro: ReactNode; sections: Section[] };

export function ContactLink() {
  return <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
}

/** The layout of the Terms and Privacy pages */
export default function LegalPage({ title, intro, sections }: Props) {
  return (
    <>
      <header className="border-b border-line">
        <div className="wrap flex h-16 items-center justify-between gap-4 md:h-[72px]">
          <Logo compact />
          <nav aria-label="Legal" className="flex gap-5 text-[14px] font-semibold text-body">
            <Link href="/terms" className="py-2 hover:text-brand">
              Terms
            </Link>
            <Link href="/privacy" className="py-2 hover:text-brand">
              Privacy
            </Link>
          </nav>
        </div>
      </header>

      <main className="wrap py-12 md:py-20">
        <h1 className="text-[clamp(2.2rem,4.6vw,3.4rem)]">{title}</h1>
        <p className="mt-3 text-[14px] text-muted">Last updated {LEGAL_UPDATED}</p>
        <div className="mt-6 max-w-[680px] text-[17px] leading-[1.7] text-body">{intro}</div>

        <div className="mt-12 grid gap-12 lg:grid-cols-[240px_minmax(0,680px)] lg:gap-16">
          <nav aria-label="On this page" className="lg:sticky lg:top-8 lg:self-start">
            <h2 className="text-[14px]">On this page</h2>
            <ol className="mt-3 border-l border-line text-[14px]">
              {sections.map(({ id, title: name }) => (
                <li key={id}>
                  <a href={`#${id}`} className="block py-1.5 pl-4 text-body hover:text-brand">
                    {name}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="space-y-12">
            {sections.map(({ id, title: name, body }) => (
              <section key={id} id={id} className="scroll-mt-8">
                <h2 className="text-[24px]">{name}</h2>
                <div className="mt-4 space-y-4 break-words text-[16px] leading-[1.75] text-body [&_a]:font-semibold [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-4 [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                  {body}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
