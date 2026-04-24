import type { Metadata } from "next";
import { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { uiCopy } from "@/lib/ui-copy";

import "./globals.css";

export const metadata: Metadata = {
  title: `${uiCopy.appName} | ${uiCopy.pageTitles.playableNow}`,
  description: "Privát helyi játékgyűjtemény és esti programtervező."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="hu" className="dark">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
