import { NavBar } from "@/components/NavBar";
import { ScopeBar } from "@/components/ScopeBar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <NavBar />
      <ScopeBar />
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-7">{children}</main>
      <footer className="border-t border-rule py-6 text-center text-xs text-slate">
        The Patriot Nation — The First Virtual Nation · Radical transparency, by design.
      </footer>
    </div>
  );
}
