import Link from "next/link";
import { ArrowRight } from "lucide-react";
import InstallButton from "@/components/install/InstallButton";

const road = "M-40 450 C 320 400, 640 470, 920 320 S 1260 60, 1500 90";

export default function CallToAction() {
  return (
    <section
      id="about"
      className="relative scroll-mt-16 overflow-hidden bg-deep text-white"
    >
      {/* Road motif */}
      <svg
        viewBox="0 0 1440 480"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <g fill="none" strokeLinecap="round">
          <path d={road} stroke="#17472f" strokeWidth="64" />
          <path
            d={road}
            stroke="#b7f56a"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeDasharray="16 20"
          />
        </g>
      </svg>

      <div className="wrap relative pb-40 pt-20 md:pb-48 md:pt-28">
        <h2 className="max-w-[780px] text-[clamp(2.2rem,5vw,4.2rem)]">
          Better road information can lead to{" "}
          <span className="accent-serif text-lime">better decisions.</span>
        </h2>
        <p className="mt-6 max-w-[460px] text-[16px] leading-[1.7] text-[#c1d0c5]">
          Help make road conditions more visible, easier to understand and
          easier to monitor.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/register" className="btn btn-lime group">
            Create your account
            <ArrowRight
              size={16}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
          <InstallButton className="border-white/30 text-white hover:border-white" />
        </div>
      </div>
    </section>
  );
}
