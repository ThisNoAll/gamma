import Link from "next/link";
import { ReactNode } from "react";

import { uiCopy } from "@/lib/ui-copy";

type AppShellProps = {
  children: ReactNode;
};

const navItems = [
  { href: "/", label: uiCopy.nav.playableNow },
  { href: "/library", label: uiCopy.nav.library },
  { href: "/vote", label: uiCopy.nav.vote },
  { href: "/sessions", label: uiCopy.nav.sessions },
  { href: "/admin/add-game", label: uiCopy.nav.admin },
  { href: "/settings", label: uiCopy.nav.settings }
];

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="relative min-h-screen">
      <div className="noise-overlay" />
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-4 md:px-6">
        <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] w-64 shrink-0 rounded-2xl border border-border bg-card/80 p-4 shadow-soft lg:block">
          <p className="text-xs uppercase tracking-[0.2em] text-primary">{uiCopy.appName}</p>
          <h1 className="mt-1 text-lg font-semibold">{uiCopy.appSubtitle}</h1>
          <nav className="mt-6 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block rounded-xl px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        <div className="w-full">
          <header className="mb-4 rounded-2xl border border-border bg-card/70 px-4 py-3 lg:hidden">
            <p className="text-xs uppercase tracking-[0.2em] text-primary">{uiCopy.appName}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg border border-border px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </header>
          <main>{children}</main>
        </div>
      </div>
    </div>
  );
}
