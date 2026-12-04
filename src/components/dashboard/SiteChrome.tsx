"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { TopNav } from "./TopNav";
import { Footer } from "./Footer";

/** Keep account recovery available when the operator-only gate denies access. */
export function SiteChrome({ children, isolateGallery }: { children: ReactNode; isolateGallery: boolean }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/design-system") && isolateGallery) return <>{children}</>;
  return <><TopNav /><div className="flex-1">{children}</div><Footer /></>;
}
