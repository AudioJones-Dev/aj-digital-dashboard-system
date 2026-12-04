import type { Metadata } from "next";
import { WorkbenchV2 } from "@/components/design-system/WorkbenchV2";

export const metadata: Metadata = {
  title: "AJDS v2.0 — Shared Design System & Spatial Intelligence Workbench",
  description:
    "Interactive AJ Digital Design System v2.0 workbench across 9 Experience Profiles, Liquid Glass & Acrylic materials, Savepoint pitch-black hairline HUD, spring physics, spatial docking, and GLSL Jarvis reactive shaders.",
};

export default function DesignSystemV2Page() {
  return <WorkbenchV2 />;
}
