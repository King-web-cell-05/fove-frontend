
import Link from "next/link";
import { ArrowUpRight, Route, ShieldCheck } from "lucide-react";

export default function CallToAction() {
  return (
    <section id="about" className="bg-white px-4 py-20 md:py-28">
      <div className="container relative overflow-hidden rounded-[30px] bg-[#103a29] px-7 py-16 text-center md:px-16 md:py-20">
        <div className="pointer-events-none absolute -left-20 -top-32 h-80 w-80 rounded-full bg-[#b7f56a]/10 blur-[80px]" />
        <div className="pointer-events-none absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-[#6cbb72]/15 blur-[90px]" />

        <div className="relative mx-auto max-w-[700px]">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-white/15 bg-white/10 text-[#b7f56a]">
            <Route size={27} />
          </div>

          <p className="mt-7 text-xs font-extrabold tracking-[2px] text-[#b7f56a]">
            BE PART OF THE CHANGE
          </p>

          <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-white md:text-5xl">
            Better road information can lead to better decisions.
          </h2>

          <p className="mx-auto mt-6 max-w-[550px] text-sm leading-8 text-[#c1d0c5] md:text-base">
            Join a growing effort to make road conditions more visible,
            understandable and easier to monitor.
          </p>

          <Link
            href="/register"
            className="mt-9 inline-flex items-center gap-3 rounded-xl bg-[#b7f56a] px-7 py-4 text-sm font-extrabold text-[#163522] transition hover:-translate-y-1 hover:bg-[#c8ff83]"
          >
            Get started with FOVE
            <ArrowUpRight size={17} />
          </Link>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-[#c1d0c5]">
            <span className="flex items-center gap-2">
              <ShieldCheck size={15} className="text-[#b7f56a]" />
              Community participation
            </span>
            <span className="flex items-center gap-2">
              <Route size={15} className="text-[#b7f56a]" />
              Smarter road monitoring
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
