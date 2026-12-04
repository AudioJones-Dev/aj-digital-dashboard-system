"use client";

import { useEffect, useRef, useState } from "react";
import {
  Alignment,
  Fit,
  Layout,
  RuntimeLoader,
  useRive,
  useStateMachineInput,
} from "@rive-app/react-canvas";

let configuredKey: string | null = null;

export function configureAjdsRiveWasm(
  wasmUrl = "/rive/rive.wasm",
  fallbackWasmUrl = "/rive/rive_fallback.wasm",
): void {
  const key = `${wasmUrl}|${fallbackWasmUrl}`;
  if (typeof window !== "undefined" && configuredKey !== key) {
    RuntimeLoader.setWasmUrl(wasmUrl);
    RuntimeLoader.setWasmFallbackUrl(fallbackWasmUrl);
    RuntimeLoader.setWasmThreadsUrl(null);
    configuredKey = key;
  }
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  return reduced;
}

function SwitchCanvas(props: {
  readonly src: string;
  readonly wasmUrl: string;
  readonly fallbackWasmUrl: string;
  readonly hovered: boolean;
  readonly checked: boolean;
  readonly onLoadError: () => void;
}) {
  configureAjdsRiveWasm(props.wasmUrl, props.fallbackWasmUrl);
  const onErrorRef = useRef(props.onLoadError);
  onErrorRef.current = props.onLoadError;
  useEffect(() => {
    RuntimeLoader.getInstance(
      () => {},
      () => onErrorRef.current(),
    );
  }, []);

  const { rive, RiveComponent } = useRive({
    src: props.src,
    artboard: "Switcher",
    stateMachines: "State Machine 1",
    autoplay: true,
    onLoadError: () => props.onLoadError(),
    layout: new Layout({
      fit: Fit.Contain,
      alignment: Alignment.Center,
    }),
  });

  const hoverInput = useStateMachineInput(
    rive,
    "State Machine 1",
    "Hover",
    props.hovered,
  );
  const switchInput = useStateMachineInput(
    rive,
    "State Machine 1",
    "swithTheme",
    props.checked,
  );

  useEffect(() => {
    if (hoverInput) hoverInput.value = props.hovered;
  }, [hoverInput, props.hovered]);

  useEffect(() => {
    if (switchInput) switchInput.value = props.checked;
  }, [switchInput, props.checked]);

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: "124px",
        height: "93px",
        transform: "translate(-50%, -50%)",
        pointerEvents: "none",
      }}
    >
      <RiveComponent style={{ width: "100%", height: "100%" }} />
    </div>
  );
}

export interface AjdsRiveThemeSwitchProps {
  readonly checked: boolean;
  readonly onCheckedChange: (nextChecked: boolean) => void;
  readonly src?: string;
  readonly wasmUrl?: string;
  readonly fallbackWasmUrl?: string;
  readonly checkedLabel?: string;
  readonly uncheckedLabel?: string;
  readonly ariaLabel?: string;
}

export function AjdsRiveThemeSwitch({
  checked,
  onCheckedChange,
  src = "/rive/the-switch.riv",
  wasmUrl = "/rive/rive.wasm",
  fallbackWasmUrl = "/rive/rive_fallback.wasm",
  checkedLabel = "Light",
  uncheckedLabel = "Dark",
  ariaLabel,
}: AjdsRiveThemeSwitchProps) {
  const reducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={
        ariaLabel ??
        (checked ? "Switch appearance to Dark" : "Switch appearance to Light")
      }
      className="aj-button aj-button-secondary"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onClick={() => onCheckedChange(!checked)}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "10px",
        padding: "6px 14px 6px 8px",
      }}
    >
      {mounted && !reducedMotion && !loadFailed ? (
        <span
          aria-hidden="true"
          style={{
            position: "relative",
            width: "52px",
            height: "24px",
            overflow: "hidden",
            border: "1px solid var(--aj-control-border)",
            borderRadius: "var(--aj-radius-control)",
            backgroundColor: "var(--aj-primitive-color-sp-void)",
            flexShrink: 0,
          }}
        >
          <SwitchCanvas
            src={src}
            wasmUrl={wasmUrl}
            fallbackWasmUrl={fallbackWasmUrl}
            hovered={hovered}
            checked={checked}
            onLoadError={() => setLoadFailed(true)}
          />
        </span>
      ) : (
        <span
          aria-hidden="true"
          style={{
            width: "10px",
            height: "10px",
            backgroundColor: checked
              ? "var(--aj-signal)"
              : "var(--aj-text-secondary)",
            flexShrink: 0,
          }}
        />
      )}
      <span>{checked ? checkedLabel : uncheckedLabel}</span>
    </button>
  );
}

function DashedHudCanvas(props: {
  readonly src: string;
  readonly wasmUrl: string;
  readonly fallbackWasmUrl: string;
  readonly size: number;
  readonly stateMachine: string;
  readonly artboard: string;
  readonly onLoadError: () => void;
}) {
  configureAjdsRiveWasm(props.wasmUrl, props.fallbackWasmUrl);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const onErrorRef = useRef(props.onLoadError);
  onErrorRef.current = props.onLoadError;
  useEffect(() => {
    RuntimeLoader.getInstance(
      () => {},
      () => onErrorRef.current(),
    );
  }, []);

  const { rive, RiveComponent } = useRive({
    src: props.src,
    artboard: props.artboard,
    stateMachines: props.stateMachine,
    autoplay: true,
    onLoadError: () => props.onLoadError(),
    layout: new Layout({
      fit: Fit.Contain,
      alignment: Alignment.Center,
    }),
  });

  useEffect(() => {
    if (!rive) return;
    const node = wrapRef.current;
    let inView = true;

    const sync = () => {
      if (inView && document.visibilityState === "visible") {
        rive.play(props.stateMachine);
      } else {
        rive.pause(props.stateMachine);
      }
    };

    const observer =
      node && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? true;
              sync();
            },
            { threshold: 0.05 },
          )
        : null;

    if (node && observer) observer.observe(node);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [props.stateMachine, rive]);

  const innerPx = Math.round(props.size * 1.55);

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label="Rive dashed orbital HUD graphic"
      style={{
        position: "relative",
        width: `${props.size}px`,
        height: `${props.size}px`,
        overflow: "hidden",
        border: "1px solid var(--aj-border)",
        borderRadius: "var(--aj-radius-card)",
        backgroundColor: "var(--aj-primitive-color-sp-void)",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: `${innerPx}px`,
          height: `${innerPx}px`,
          transform: "translate(-50%, -50%)",
          pointerEvents: "none",
        }}
      >
        <RiveComponent style={{ width: "100%", height: "100%" }} />
      </div>
    </div>
  );
}

export interface AjdsRiveDashedHudProps {
  readonly size?: number;
  readonly src?: string;
  readonly wasmUrl?: string;
  readonly fallbackWasmUrl?: string;
  readonly forceStatic?: boolean;
}

export function AjdsRiveDashedHud({
  size = 160,
  src = "/rive/dashed-lines.riv",
  wasmUrl = "/rive/rive.wasm",
  fallbackWasmUrl = "/rive/rive_fallback.wasm",
  forceStatic = false,
}: AjdsRiveDashedHudProps) {
  const reducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || reducedMotion || forceStatic || loadFailed) {
    return (
      <svg
        role="img"
        aria-label="Rive dashed orbital HUD graphic (static)"
        width={size}
        height={size}
        viewBox="0 0 160 160"
        style={{
          border: "1px solid var(--aj-border)",
          borderRadius: "var(--aj-radius-card)",
          backgroundColor: "var(--aj-primitive-color-sp-void)",
          flexShrink: 0,
        }}
      >
        <ellipse
          cx="80"
          cy="80"
          rx="54"
          ry="24"
          transform="rotate(-14 80 80)"
          fill="none"
          stroke="var(--aj-primitive-color-sp-white)"
          strokeWidth="1.25"
          strokeDasharray="3 4"
        />
        <ellipse
          cx="80"
          cy="80"
          rx="36"
          ry="15"
          transform="rotate(-14 80 80)"
          fill="none"
          stroke="var(--aj-primitive-color-sp-ghost)"
          strokeWidth="1.25"
          strokeDasharray="2 4"
        />
      </svg>
    );
  }

  return (
    <DashedHudCanvas
      src={src}
      wasmUrl={wasmUrl}
      fallbackWasmUrl={fallbackWasmUrl}
      size={size}
      artboard="Artboard"
      stateMachine="State Machine 1"
      onLoadError={() => setLoadFailed(true)}
    />
  );
}
