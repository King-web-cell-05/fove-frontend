
import {
  Camera,
  MapPinned,
  BarChart3,
  ShieldCheck,
} from "lucide-react";

const stats = [
  {
    icon: Camera,
    value: "01",
    label: "Report",
    description: "Submit road condition observations.",
  },
  {
    icon: MapPinned,
    value: "02",
    label: "Locate",
    description: "Connect observations to real locations.",
  },
  {
    icon: BarChart3,
    value: "03",
    label: "Understand",
    description: "Organise information into useful insights.",
  },
  {
    icon: ShieldCheck,
    value: "04",
    label: "Improve",
    description: "Support informed road safety decisions.",
  },
];

export default function Stats() {
  return (
    <section className="border-y border-[#e5ebe5] bg-white py-9">
      <div className="container grid grid-cols-2 gap-7 md:grid-cols-4 md:gap-5">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.value} className="flex items-start gap-3">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#eff7eb] text-[#4e914a]">
                <Icon size={20} />
              </div>

              <div>
                <p className="text-[10px] font-extrabold tracking-widest text-[#78a96b]">
                  {item.value}
                </p>
                <h3 className="mt-1 text-sm font-extrabold text-[#1a3023]">
                  {item.label}
                </h3>
                <p className="mt-1 max-w-[170px] text-xs leading-5 text-[#849087]">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
