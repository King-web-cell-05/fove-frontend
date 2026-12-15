"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PAGES = [
  { href: "/admin", label: "Hazards" },
  { href: "/admin/users", label: "Users" },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin" className="mb-8 flex gap-7 border-b border-line">
      {PAGES.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="-mb-px border-b-2 border-transparent py-3 text-[15px] font-semibold text-body hover:text-brand aria-[current=page]:border-brand aria-[current=page]:text-brand"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
