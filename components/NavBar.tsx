"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Radio,
  TrendingUp,
  FolderKanban,
  Users,
  GraduationCap,
  AlertTriangle,
  Briefcase,
  Trophy,
  Mic2,
  ScrollText,
  Search,
  Mail,
} from "lucide-react";
import { PatriotSeal } from "./PatriotSeal";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/command", label: "Command", icon: Radio },
  { href: "/leadership", label: "Leadership", icon: TrendingUp },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/membership", label: "Membership", icon: Users },
  { href: "/academy", label: "Academy", icon: GraduationCap },
  { href: "/issues", label: "Issues", icon: AlertTriangle },
  { href: "/business", label: "Business", icon: Briefcase },
  { href: "/impact", label: "Impact", icon: Trophy },
  { href: "/patriot-hour", label: "Patriot Hour", icon: Mic2 },
  { href: "/manifesto", label: "Manifesto", icon: ScrollText },
];

export function NavBar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-forest text-white">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0">
          <PatriotSeal size={32} />
          <div className="leading-tight hidden sm:block">
            <p className="font-display text-[15px] font-semibold tracking-wide">PATRIOT NATION</p>
            <p className="text-[9px] uppercase tracking-[0.16em] text-gold">The First Virtual Nation</p>
          </div>
        </Link>

        <nav className="flex-1 flex items-center gap-0.5 overflow-x-auto no-scrollbar">
          {NAV.map((item) => {
            const active = pathname?.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
                  active ? "bg-white/15 text-white" : "text-white/70 hover:text-white hover:bg-white/10"
                }`}
              >
                <Icon size={14} strokeWidth={1.75} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button aria-label="Search" className="text-white/70 hover:text-white">
            <Search size={18} />
          </button>
          <button aria-label="Notifications" className="relative text-white/70 hover:text-white">
            <Mail size={18} />
            <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red" />
          </button>
          <div className="h-8 w-8 rounded-full bg-gold text-forest font-display font-semibold flex items-center justify-center text-sm">
            P
          </div>
        </div>
      </div>
    </header>
  );
}
