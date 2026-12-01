"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { TopNav } from "./TopNav";
import { Footer } from "./Footer";

/** Isolate the gallery; preserve the existing hub chrome on all other routes. */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/design-system") return <>{children}</>;
  return <><TopNav /><div className="flex-1">{children}</div><Footer /></>;
}
