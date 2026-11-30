"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/Icon";

export function AdminNav({ items }: { items: { href: string; label: string; icon: IconName }[] }) {
  const pathname = usePathname();
  return (
    <nav className="no-scrollbar -mx-4 overflow-x-auto px-4" aria-label="Backoffice">
      <ul className="flex gap-2">
        {items.map((it) => {
          const active = it.href === "/admin" ? pathname === "/admin" : pathname.startsWith(it.href);
          return (
            <li key={it.href} className="flex-none">
              <Link
                href={it.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ${active ? "bg-sun text-navy" : "bg-white/10 text-white hover:bg-white/20"}`}
              >
                <Icon name={it.icon} size={17} /> {it.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
