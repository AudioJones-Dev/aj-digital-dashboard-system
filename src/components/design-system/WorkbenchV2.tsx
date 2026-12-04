"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Command } from "cmdk";
import { Dialog } from "@base-ui/react/dialog";
import { motion } from "motion/react";
import { toast } from "sonner";
import { AJDS_AGENT_MANIFEST } from "../../../packages/agent-kit";
import {
  JarvisCoreCanvas,
  getIntelligenceStateLabel,
  type IntelligenceRuntimeState,
} from "../../../packages/intelligence";
import {
  MaterialSurface,
  MonochromaticGrainOverlay,
} from "../../../packages/materials";
import { AJDS_SPRINGS, AjdsMotionProvider } from "../../../packages/motion";
import {
  EXPERIENCE_PROFILE_LIST,
  ExperienceProfileProvider,
  useExperienceProfile,
} from "../../../packages/profiles";
import { Button, Status, ThemeProvider, useTheme } from "../../../packages/react";
import {
  AjdsRiveDashedHud,
  AjdsRiveThemeSwitch,
} from "../../../packages/rive";
import { SpatialWorkspace } from "../../../packages/spatial";
import { ajdsVersion, tokenCount } from "../../../packages/tokens/tokens";
import "@fontsource/syne/700.css";
import "@fontsource/syne/800.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/700.css";
import "@fontsource/dm-mono/400.css";
import "@fontsource/dm-mono/500.css";
import "@fontsource/michroma/400.css";
import "@fontsource/saira-semi-condensed/400.css";
import "@fontsource/saira-semi-condensed/500.css";
import "@fontsource/saira-semi-condensed/600.css";
import "@fontsource/saira-semi-condensed/700.css";
import "../../../packages/react/styles.css";
import "../../../packages/materials/materials.css";
import "../../../packages/spatial/spatial.css";
import "./workbench-v2.css";

const RUNTIME_STATES: readonly IntelligenceRuntimeState[] = [
  "idle",
  "listening",
  "synthesizing",
  "awaiting_approval",
  "prohibited_refusal",
  "offline",
];

function WorkbenchBody() {
  const { theme, setTheme } = useTheme();
  const { profileId, profile, setProfileId } = useExperienceProfile();
  const [runtimeState, setRuntimeState] =
    useState<IntelligenceRuntimeState>("synthesizing");
  const [audioLevel, setAudioLevel] = useState<number>(35);
  const [forceStaticCore, setForceStaticCore] = useState<boolean>(false);
  const [springMoved, setSpringMoved] = useState<boolean>(false);
  const [cmdOpen, setCmdOpen] = useState<boolean>(false);
  const [decisionStatus, setDecisionStatus] = useState<
    "pending" | "staged" | "rejected"
  >("pending");

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="aj-v2-shell">
      <MonochromaticGrainOverlay />

      <MaterialSurface material="acrylic" className="aj-v2-topbar">
        <div className="aj-v2-brand">
          <Link href="/design-system/v2" className="aj-v2-brand-mark">
            AJ Digital Design System
          </Link>
          <span className="aj-v2-brand-version">
            v{ajdsVersion} · {tokenCount} tokens · {profile.application}
          </span>
        </div>

        <div className="aj-v2-topbar-controls">
          <Button
            variant="ghost"
            onClick={() => setCmdOpen(true)}
            aria-keyshortcuts="Control+k Meta+k"
          >
            Command Palette (Ctrl+K)
          </Button>
          <Button
            variant="secondary"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? "Switch to Light" : "Switch to Dark"}
          </Button>
          <Link href="/design-system" className="aj-button aj-button-ghost aj-v2-nav-btn">
            v1 Baseline Gallery
          </Link>
        </div>
      </MaterialSurface>

      <main className="aj-v2-main">
        <section className="aj-v2-hero" aria-labelledby="v2-hero-heading">
          <div>
            <h1 id="v2-hero-heading">
              Shared infrastructure for nine distinct operating surfaces.
            </h1>
            <p className="aj-v2-lead">
              Tokens define identity, components define structure, materials
              define depth, motion defines behavior, and reactive shaders make
              runtime state legible at a glance. Switch any AJ Digital product
              profile to inspect how density, translucency, docking, and
              shaders adapt without forking components.
            </p>

            <dl className="aj-v2-kv-list">
              <div className="aj-v2-kv-item">
                <dt>Active application</dt>
                <dd>{profile.application}</dd>
              </div>
              <div className="aj-v2-kv-item">
                <dt>Overlay material</dt>
                <dd>{profile.overlayMaterial}</dd>
              </div>
              <div className="aj-v2-kv-item">
                <dt>Spatial docking</dt>
                <dd>{profile.spatialDocking ? "Enabled" : "Disabled"}</dd>
              </div>
              <div className="aj-v2-kv-item">
                <dt>Reactive shaders</dt>
                <dd>{profile.reactiveShaders ? "Enabled" : "Disabled"}</dd>
              </div>
            </dl>
          </div>

          <div
            className="aj-v2-profile-rail"
            role="group"
            aria-label="Experience profile selector"
          >
            {EXPERIENCE_PROFILE_LIST.map((item) => (
              <button
                key={item.id}
                type="button"
                className="aj-v2-profile-btn"
                aria-pressed={profileId === item.id}
                onClick={() => setProfileId(item.id)}
              >
                <span className="aj-v2-profile-app">{item.application}</span>
                <span className="aj-v2-profile-desc">{item.label}</span>
              </button>
            ))}
          </div>
        </section>

        <section
          className="aj-v2-section"
          aria-labelledby="v2-spatial-heading"
        >
          <div className="aj-v2-section-header">
            <div>
              <h2 id="v2-spatial-heading">
                ATLAS cinematic spatial cockpit reference
              </h2>
              <p className="aj-v2-section-sub">
                Live WebGL2 harmonic field core paired with an 8px-quantized
                spatial inspector. Switch dock positions or float and drag the
                Liquid Glass approval panel across the stage.
              </p>
            </div>
            <Status
              tone={
                runtimeState === "prohibited_refusal"
                  ? "critical"
                  : runtimeState === "awaiting_approval"
                    ? "warning"
                    : "success"
              }
            >
              {getIntelligenceStateLabel(runtimeState)}
            </Status>
          </div>

          <SpatialWorkspace
            defaultDock="docked-right"
            spatialEnabled={profile.spatialDocking}
            overlayMaterial={profile.overlayMaterial}
            inspectorTitle="Tier 1 Digest Approval Inspector"
            main={
              <div className="aj-v2-cockpit-core">
                <MaterialSurface
                  material={profile.reactiveShaders ? "glass" : "matte"}
                  illumination={
                    runtimeState === "synthesizing" ||
                    runtimeState === "listening"
                      ? "signal"
                      : "none"
                  }
                  style={{ padding: "20px" }}
                >
                  <JarvisCoreCanvas
                    state={runtimeState}
                    audioLevel={audioLevel / 100}
                    size={184}
                    forceStatic={forceStaticCore || !profile.reactiveShaders}
                  />
                </MaterialSurface>

                <div>
                  <h3 style={{ margin: 0 }}>Reactive intelligence state</h3>
                  <p
                    style={{
                      margin: "8px 0 0",
                      color: "var(--aj-text-secondary)",
                      maxWidth: "56ch",
                    }}
                  >
                    {profile.reactiveShaders
                      ? "Active profile enables the WebGL2 GLSL harmonic ring shader. Offscreen and reduced-motion sessions automatically substitute the static geometric SVG reticle."
                      : `Active profile (${profile.application}) disables runtime shaders to preserve zero GPU overhead, rendering the crisp static SVG reticle instead.`}
                  </p>

                  <div
                    className="aj-v2-state-grid"
                    role="group"
                    aria-label="Jarvis runtime state"
                  >
                    {RUNTIME_STATES.map((st) => (
                      <button
                        key={st}
                        type="button"
                        className="aj-v2-chip"
                        aria-pressed={runtimeState === st}
                        onClick={() => setRuntimeState(st)}
                      >
                        {st}
                      </button>
                    ))}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: "16px",
                      marginTop: "16px",
                    }}
                  >
                    <label
                      htmlFor="aj-audio-level"
                      style={{
                        fontFamily: "var(--aj-font-mono)",
                        fontSize: "var(--aj-size-label)",
                      }}
                    >
                      Voice / turn energy ({audioLevel}%)
                    </label>
                    <input
                      id="aj-audio-level"
                      type="range"
                      min={0}
                      max={100}
                      value={audioLevel}
                      onChange={(e) => setAudioLevel(Number(e.target.value))}
                    />
                    <Button
                      variant="ghost"
                      aria-pressed={forceStaticCore}
                      onClick={() => setForceStaticCore((v) => !v)}
                    >
                      {forceStaticCore
                        ? "Resume WebGL2 Shader"
                        : "Preview Static Fallback"}
                    </Button>
                  </div>
                </div>
              </div>
            }
            inspectorChildren={
              <>
                <p
                  style={{
                    margin: 0,
                    fontSize: "var(--aj-size-small)",
                    color: "var(--aj-text-secondary)",
                  }}
                >
                  Queue ELENCHOS deterministic scanner pass on{" "}
                  <code>AudioJones-Dev/atlas</code>. Synthetic preview; no
                  upstream command is dispatched from the design bench.
                </p>
                <div className="aj-v2-digest-box">
                  sha256:4b825dc642cb6eb9a060e54bf8d69288fbee4904
                </div>
                <Status
                  tone={
                    decisionStatus === "staged"
                      ? "success"
                      : decisionStatus === "rejected"
                        ? "critical"
                        : "warning"
                  }
                >
                  {decisionStatus === "staged"
                    ? "Verified & staged (synthetic)"
                    : decisionStatus === "rejected"
                      ? "Rejected by operator (synthetic)"
                      : "Fresh AgentOps & ELENCHOS telemetry required"}
                </Status>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <Button
                    variant="primary"
                    onClick={() => {
                      setDecisionStatus("staged");
                      setRuntimeState("awaiting_approval");
                      toast("Synthetic digest bound", {
                        description:
                          "Preview only. Production approvals execute via ATLAS atomic RelayStore.",
                      });
                    }}
                  >
                    Bind Digest
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setDecisionStatus("rejected");
                      setRuntimeState("idle");
                    }}
                  >
                    Reject
                  </Button>
                </div>
              </>
            }
          />
        </section>

        <section
          className="aj-v2-section"
          aria-labelledby="v2-materials-heading"
        >
          <div className="aj-v2-section-header">
            <div>
              <h2 id="v2-materials-heading">
                Material hierarchy over structural grid
              </h2>
              <p className="aj-v2-section-sub">
                Matte anchors dense workspaces, Fluent Acrylic separates docked
                navigation, Apple Liquid Glass elevates transient intelligence
                surfaces, and Paper creates high-contrast editorial moments.
              </p>
            </div>
          </div>

          <div className="aj-v2-material-stage">
            <MaterialSurface material="matte" className="aj-v2-material-tile">
              <h3>Matte charcoal</h3>
              <p>
                Opaque architectural base with crisp 1px hairlines and zero
                backdrop blur overhead.
              </p>
            </MaterialSurface>

            <MaterialSurface
              material="acrylic"
              className="aj-v2-material-tile"
            >
              <h3>Fluent acrylic</h3>
              <p>
                16px backdrop blur at 80% charcoal density for persistent
                navigation rails and toolbars.
              </p>
            </MaterialSurface>

            <MaterialSurface
              material="glass"
              illumination="signal"
              className="aj-v2-material-tile"
            >
              <h3>Liquid glass + signal</h3>
              <p>
                28px saturated translucency with top specular highlight and
                restrained #E8FF5A edge illumination.
              </p>
            </MaterialSurface>

            <MaterialSurface material="paper" className="aj-v2-material-tile">
              <h3>Editorial paper</h3>
              <p>
                Warm broadsheet surface (#F4F1E9 with #080808 ink) for long-form
                reports and AudioJones.com splits.
              </p>
            </MaterialSurface>
          </div>
        </section>

        <section className="aj-v2-section" aria-labelledby="v2-motion-heading">
          <div className="aj-v2-section-header">
            <div>
              <h2 id="v2-motion-heading">
                Governed spring physics &amp; agent manifest
              </h2>
              <p className="aj-v2-section-sub">
                Three deterministic spring curves replace ad-hoc duration
                guesses, exported alongside{" "}
                <code>{AJDS_AGENT_MANIFEST.packages.length}</code> workspace
                packages in <code>ajds.manifest.json</code>.
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={() => setSpringMoved((prev) => !prev)}
            >
              Trigger Spring Comparison
            </Button>
          </div>

          <div className="aj-v2-spring-grid">
            {(
              [
                [
                  "snappy",
                  "Command menus, popovers, and button press physics",
                  AJDS_SPRINGS.snappy,
                ],
                [
                  "spatial",
                  "Drawer slide-overs, docking, and magnetic edge snap",
                  AJDS_SPRINGS.spatial,
                ],
                [
                  "fluid",
                  "Layout reflow and shared-element choreography",
                  AJDS_SPRINGS.fluid,
                ],
              ] as const
            ).map(([name, detail, spring]) => (
              <MaterialSurface
                key={name}
                material="matte"
                className="aj-v2-material-tile"
              >
                <h3>{name}</h3>
                <p>{detail}</p>
                <code style={{ fontSize: "var(--aj-size-label)" }}>
                  stiffness {spring.stiffness} · damping {spring.damping} · mass{" "}
                  {spring.mass}
                </code>
                <div className="aj-v2-spring-track">
                  <motion.div
                    className="aj-v2-spring-puck"
                    animate={{ x: springMoved ? 180 : 0 }}
                    transition={spring}
                  />
                </div>
              </MaterialSurface>
            ))}
          </div>
        </section>

        <section
          className="aj-v2-section"
          aria-labelledby="v2-rive-heading"
        >
          <div className="aj-v2-section-header">
            <div>
              <h2 id="v2-rive-heading">
                Rive state machines &amp; HUD vector graphics (@ajdigital/rive)
              </h2>
              <p className="aj-v2-section-sub">
                Self-hosted Rive WASM runtime driving interactive tactile
                controls (Switcher state machine with Hover + swithTheme boolean
                inputs) and 60fps 3-layer dashed orbital HUD geometry with
                automatic offscreen pause and reduced-motion fallbacks.
              </p>
            </div>
          </div>

          <div className="aj-v2-spring-grid">
            <MaterialSurface material="matte" className="aj-v2-material-tile">
              <h3>Interactive theme state machine</h3>
              <p>
                Binds <code>Hover</code> and <code>swithTheme</code> boolean
                inputs on <code>the-switch.riv</code> directly to the active
                AJDS appearance context while preserving native{" "}
                <code>role=&quot;switch&quot;</code> keyboard semantics.
              </p>
              <div>
                <AjdsRiveThemeSwitch
                  checked={theme === "light"}
                  onCheckedChange={(nextLight) =>
                    setTheme(nextLight ? "light" : "dark")
                  }
                />
              </div>
            </MaterialSurface>

            <MaterialSurface material="matte" className="aj-v2-material-tile">
              <h3>Dashed orbital HUD telemetry</h3>
              <p>
                Runs <code>State Machine 1</code> across three synchronized
                60fps timelines in <code>dashed-lines.riv</code>, gated by{" "}
                <code>IntersectionObserver</code> and{" "}
                <code>prefers-reduced-motion</code>.
              </p>
              <AjdsRiveDashedHud
                size={148}
                forceStatic={!profile.reactiveShaders}
              />
            </MaterialSurface>
          </div>
        </section>
      </main>

      <Dialog.Root open={cmdOpen} onOpenChange={setCmdOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="aj-overlay" />
          <Dialog.Popup className="aj-material-glass aj-v2-cmd-dialog">
            <Dialog.Title className="aj-sr-only">
              AJDS v2.0 Command Palette
            </Dialog.Title>
            <Dialog.Description className="aj-sr-only">
              Switch experience profiles, appearances, or Jarvis runtime states.
            </Dialog.Description>
            <Command label="AJDS v2.0 Command Palette">
              <Command.Input placeholder="Switch profile, appearance, or Jarvis state..." />
              <Command.List>
                <Command.Empty>No matching command.</Command.Empty>
                <Command.Group heading="Experience Profiles">
                  {EXPERIENCE_PROFILE_LIST.map((item) => (
                    <Command.Item
                      key={item.id}
                      value={`${item.application} ${item.label}`}
                      onSelect={() => {
                        setProfileId(item.id);
                        setCmdOpen(false);
                      }}
                    >
                      <span>{item.application}</span>
                      <span className="aj-mono">{item.id}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
                <Command.Group heading="Reactive Intelligence States">
                  {RUNTIME_STATES.map((st) => (
                    <Command.Item
                      key={st}
                      value={`jarvis state ${st}`}
                      onSelect={() => {
                        setRuntimeState(st);
                        setCmdOpen(false);
                      }}
                    >
                      <span>Jarvis state: {st}</span>
                      <span className="aj-mono">GLSL</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              </Command.List>
            </Command>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

export function WorkbenchV2() {
  return (
    <ThemeProvider>
      <AjdsMotionProvider>
        <ExperienceProfileProvider initialProfile="cinematic-spatial">
          <WorkbenchBody />
        </ExperienceProfileProvider>
      </AjdsMotionProvider>
    </ThemeProvider>
  );
}
