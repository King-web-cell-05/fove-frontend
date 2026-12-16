import {
  Camera,
  Check,
  ClipboardCheck,
  CornerUpRight,
  Map,
  Navigation,
} from "lucide-react";

const categories = [
  "Potholes",
  "Road cracks",
  "Damaged surface",
  "Flooding",
  "Obstructions",
];

const stages = ["Submitted", "Under review", "Verified", "Resolved"];

const upcoming = [
  {
    title: "AI-assisted analysis",
    description:
      "Computer vision that suggests hazard types from photos, with people still making the decision.",
    tag: "Future development",
  },
];

function Categories() {
  return (
    <ul className="flex flex-wrap gap-2">
      {categories.map((c) => (
        <li
          key={c}
          className="rounded-md border border-line px-3 py-1.5 text-[13px] font-medium text-body"
        >
          {c}
        </li>
      ))}
    </ul>
  );
}

function MiniMap() {
  const road = "M-10 52 C 90 12, 190 66, 450 18";
  return (
    <svg
      viewBox="0 0 440 72"
      className="h-[72px] w-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <g fill="none" strokeLinecap="round">
        <path d="M70 -10 C 90 20, 60 50, 80 90" stroke="#e8eee6" strokeWidth="8" />
        <path d="M300 -10 C 280 30, 320 50, 300 90" stroke="#e8eee6" strokeWidth="8" />
        <path d={road} stroke="#dce4da" strokeWidth="14" />
        <path d={road} stroke="#174c35" strokeWidth="1.5" />
      </g>
      <circle cx="104" cy="35" r="7" fill="#dc5d4d" stroke="#fff" strokeWidth="2.5" />
      <circle cx="226" cy="41" r="7" fill="#e59b43" stroke="#fff" strokeWidth="2.5" />
      <circle cx="350" cy="33" r="7" fill="#5c9c66" stroke="#fff" strokeWidth="2.5" />
    </svg>
  );
}

function Stages() {
  return (
    <ol className="grid grid-cols-4">
      {stages.map((stage, i) => {
        const done = i < 3;
        return (
          <li key={stage} className="relative pr-2">
            {i < stages.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute left-0 right-0 top-[9px] h-px ${
                  i < 2 ? "bg-brand" : "bg-[#c9d5c7]"
                }`}
              />
            )}
            <span
              aria-hidden="true"
              className={`relative grid h-[19px] w-[19px] place-items-center rounded-full ${
                done ? "bg-brand text-lime" : "border border-[#c9d5c7] bg-white"
              }`}
            >
              {done && <Check size={11} strokeWidth={3} />}
            </span>
            <span className="mt-2.5 block text-[12px] font-medium leading-[1.35] text-body sm:text-[13px]">
              {stage}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** What the screen looks like on the road, not a real trip */
function NextTurn() {
  return (
    <div className="max-w-[340px] rounded-xl bg-night p-4 text-white" aria-hidden="true">
      <div className="flex items-center gap-3.5">
        <CornerUpRight size={34} strokeWidth={2.4} className="shrink-0 text-lime" />
        <div>
          <p className="text-[21px] font-semibold leading-none">300 m</p>
          <p className="mt-1.5 text-[14px] text-white/85">Turn right</p>
        </div>
      </div>
      <p className="mt-3.5 flex items-center gap-2.5 border-t border-white/15 pt-3 text-[14px] font-semibold">
        <span className="h-2.5 w-2.5 rounded-full bg-danger" />
        Verified pothole in 400 m
      </p>
    </div>
  );
}

const features = [
  {
    icon: Navigation,
    title: "Navigation that knows the road",
    description:
      "Follow your trip live, turn by turn. You hear a warning before each reported hazard on your way, and see your speed, pace and arrival time.",
    detail: <NextTurn />,
  },
  {
    icon: Camera,
    title: "Road hazard reporting",
    description:
      "Describe what you saw, choose a hazard type, and attach a photo and location.",
    detail: <Categories />,
  },
  {
    icon: Map,
    title: "Geospatial road mapping",
    description:
      "See reported hazards on an interactive map and understand where problems concentrate.",
    detail: <MiniMap />,
  },
  {
    icon: ClipboardCheck,
    title: "Hazard verification",
    description:
      "Our team checks the evidence and moves each report through clear stages. You get an email when yours is verified.",
    detail: <Stages />,
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="scroll-mt-16 border-y border-line bg-white py-20 md:py-28"
    >
      <div className="wrap">
        <div className="grid items-end gap-6 lg:grid-cols-[1.45fr_1fr] lg:gap-16">
          <h2 className="text-[clamp(2.1rem,4.4vw,3.6rem)]">
            Everything starts with{" "}
            <span className="accent-serif text-brand">better information.</span>
          </h2>
          <p className="max-w-[460px] text-[16px] leading-[1.7] text-body">
            FOVE brings road reporting, location data and structured condition
            monitoring together in one platform.
          </p>
        </div>

        {/* The 1px gap over the line colour draws the dividers */}
        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2">
          {features.map(({ icon: Icon, title, description, detail }) => (
            <article
              key={title}
              className="flex flex-col bg-white p-6 sm:p-8 lg:p-10"
            >
              <Icon
                size={24}
                strokeWidth={1.6}
                aria-hidden="true"
                className="text-brand"
              />
              <h3 className="mt-6 text-[20px]">{title}</h3>
              <p className="mt-2.5 max-w-[430px] text-[15px] leading-[1.7] text-body">
                {description}
              </p>
              <div className="mt-auto pt-9">{detail}</div>
            </article>
          ))}
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1fr_2.4fr] lg:gap-16">
          <h3 className="text-[20px]">On the roadmap</h3>
          <ul className="border-t border-line">
            {upcoming.map((u) => (
              <li
                key={u.title}
                className="flex flex-col gap-2 border-b border-line py-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8"
              >
                <div>
                  <p className="text-[15px] font-semibold tracking-[-0.01em]">
                    {u.title}
                  </p>
                  <p className="mt-1 max-w-[520px] text-[14px] text-body">
                    {u.description}
                  </p>
                </div>
                <span className="shrink-0 text-[13px] font-medium text-muted">
                  {u.tag}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
