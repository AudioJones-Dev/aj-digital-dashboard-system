"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

export type SpatialDockMode =
  | "docked-right"
  | "docked-left"
  | "docked-bottom"
  | "floating";

export function quantizeToGrid(value: number, step = 8): number {
  return Math.round(value / step) * step;
}

export function clampFloatingOffset(params: {
  readonly offsetX: number;
  readonly offsetY: number;
  readonly stageWidth: number;
  readonly stageHeight: number;
  readonly panelWidth: number;
  readonly panelHeight: number;
  readonly inset?: number;
  readonly step?: number;
}): { readonly x: number; readonly y: number } {
  const inset = params.inset ?? 20;
  const step = params.step ?? 8;
  const minX =
    Math.ceil(-Math.max(0, params.stageWidth - params.panelWidth - inset) / step) *
    step;
  const maxX = Math.floor(inset / step) * step;

  const minY = -Math.floor(inset / step) * step;
  const effectivePanelHeight = Math.min(
    params.panelHeight,
    Math.max(96, params.stageHeight - inset * 2),
  );
  const maxY = Math.max(
    0,
    Math.floor((params.stageHeight - effectivePanelHeight - inset) / step) * step,
  );

  const qx = quantizeToGrid(params.offsetX, step);
  const qy = quantizeToGrid(params.offsetY, step);
  return {
    x: Math.min(maxX, Math.max(minX, qx)),
    y: Math.min(maxY, Math.max(minY, qy)),
  };
}

export function computeMagneticDockSnap(params: {
  readonly offsetX: number;
  readonly offsetY: number;
  readonly stageWidth: number;
  readonly stageHeight: number;
  readonly panelWidth?: number;
  readonly panelHeight?: number;
  readonly inset?: number;
  readonly snapThreshold?: number;
}): SpatialDockMode | null {
  const threshold = params.snapThreshold ?? 16;
  const inset = params.inset ?? 20;
  const leftTravel =
    params.panelWidth !== undefined
      ? Math.max(threshold, params.stageWidth - params.panelWidth - inset - threshold)
      : params.stageWidth * 0.42;
  const leftSnap = Math.max(threshold, Math.min(params.stageWidth * 0.42, leftTravel));

  if (params.offsetX <= -leftSnap) {
    return "docked-left";
  }
  if (params.offsetX >= threshold) {
    return "docked-right";
  }

  const bottomTravel =
    params.panelHeight !== undefined
      ? Math.max(
          threshold * 2,
          params.stageHeight - params.panelHeight - inset - threshold,
        )
      : params.stageHeight * 0.35;
  const bottomSnap = Math.max(
    threshold * 2,
    Math.min(params.stageHeight * 0.35, bottomTravel),
  );
  if (params.offsetY >= bottomSnap) {
    return "docked-bottom";
  }
  return null;
}

export interface SpatialWorkspaceProps {
  readonly main: ReactNode;
  readonly inspectorTitle: string;
  readonly inspectorChildren: ReactNode;
  readonly defaultDock?: SpatialDockMode;
  readonly spatialEnabled?: boolean;
  readonly overlayMaterial?: "matte" | "acrylic" | "glass";
}

export function SpatialWorkspace({
  main,
  inspectorTitle,
  inspectorChildren,
  defaultDock = "docked-right",
  spatialEnabled = true,
  overlayMaterial = "glass",
}: SpatialWorkspaceProps) {
  const [dock, setDock] = useState<SpatialDockMode>(
    spatialEnabled ? defaultDock : "docked-right",
  );
  const [offset, setOffset] = useState<{ readonly x: number; readonly y: number }>({
    x: 0,
    y: 0,
  });
  const [dragging, setDragging] = useState(false);
  const [compactViewport, setCompactViewport] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const inspectorRef = useRef<HTMLElement | null>(null);
  const offsetRef = useRef<{ readonly x: number; readonly y: number }>({ x: 0, y: 0 });
  const dragOriginRef = useRef<{
    readonly pointerX: number;
    readonly pointerY: number;
    readonly baseX: number;
    readonly baseY: number;
  } | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 820px)");
    const sync = () => {
      setCompactViewport(media.matches);
      if (media.matches) {
        dragOriginRef.current = null;
        setDragging(false);
        offsetRef.current = { x: 0, y: 0 };
        setOffset({ x: 0, y: 0 });
      }
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!spatialEnabled) {
      setDock("docked-right");
      offsetRef.current = { x: 0, y: 0 };
      setOffset({ x: 0, y: 0 });
      setDragging(false);
      dragOriginRef.current = null;
    }
  }, [spatialEnabled]);

  const effectiveDock: SpatialDockMode = spatialEnabled ? dock : "docked-right";
  const floatingInteractive =
    spatialEnabled && !compactViewport && effectiveDock === "floating";

  useEffect(() => {
    if (!floatingInteractive) return;
    const stageEl = stageRef.current;
    const panelEl = inspectorRef.current;
    if (!stageEl || !panelEl) return;

    const reclamp = () => {
      if (stageEl.clientWidth <= 0 || panelEl.offsetWidth <= 0) return;
      const next = clampFloatingOffset({
        offsetX: offsetRef.current.x,
        offsetY: offsetRef.current.y,
        stageWidth: stageEl.clientWidth,
        stageHeight: stageEl.clientHeight,
        panelWidth: panelEl.offsetWidth,
        panelHeight: panelEl.offsetHeight,
        inset: 20,
        step: 8,
      });
      if (next.x !== offsetRef.current.x || next.y !== offsetRef.current.y) {
        offsetRef.current = next;
        setOffset(next);
      }
    };

    reclamp();
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(reclamp) : null;
    observer?.observe(stageEl);
    observer?.observe(panelEl);
    window.addEventListener("resize", reclamp);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", reclamp);
    };
  }, [floatingInteractive]);

  function selectDock(next: SpatialDockMode) {
    if (!spatialEnabled) return;
    setDock(next);
    offsetRef.current = { x: 0, y: 0 };
    setOffset({ x: 0, y: 0 });
  }

  function isFloatingActive(): boolean {
    if (!floatingInteractive) return false;
    if (typeof window !== "undefined" && window.innerWidth <= 820) return false;
    return true;
  }

  function resolveClampedOffset(clientX: number, clientY: number) {
    const origin = dragOriginRef.current;
    if (!origin) return offsetRef.current;
    const rawX = origin.baseX + (clientX - origin.pointerX);
    const rawY = origin.baseY + (clientY - origin.pointerY);
    const stageEl = stageRef.current;
    const panelEl = inspectorRef.current;
    if (!stageEl || !panelEl) {
      return {
        x: quantizeToGrid(rawX, 8),
        y: quantizeToGrid(rawY, 8),
      };
    }
    return clampFloatingOffset({
      offsetX: rawX,
      offsetY: rawY,
      stageWidth: stageEl.clientWidth,
      stageHeight: stageEl.clientHeight,
      panelWidth: panelEl.offsetWidth,
      panelHeight: panelEl.offsetHeight,
      inset: 20,
      step: 8,
    });
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLElement>) {
    if (!isFloatingActive()) return;
    if ((event.target as HTMLElement).closest("button, input, select, a")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragOriginRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      baseX: offsetRef.current.x,
      baseY: offsetRef.current.y,
    };
    setDragging(true);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLElement>) {
    if (!dragOriginRef.current || !isFloatingActive()) {
      return;
    }
    const next = resolveClampedOffset(event.clientX, event.clientY);
    offsetRef.current = next;
    setOffset(next);
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLElement>) {
    if (!dragOriginRef.current) {
      return;
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (!isFloatingActive()) {
      dragOriginRef.current = null;
      setDragging(false);
      return;
    }
    const finalOffset = resolveClampedOffset(event.clientX, event.clientY);
    offsetRef.current = finalOffset;
    setOffset(finalOffset);

    const stageEl = stageRef.current;
    const panelEl = inspectorRef.current;
    if (stageEl) {
      const snapped = computeMagneticDockSnap({
        offsetX: finalOffset.x,
        offsetY: finalOffset.y,
        stageWidth: stageEl.clientWidth,
        stageHeight: stageEl.clientHeight,
        panelWidth: panelEl?.offsetWidth,
        panelHeight: panelEl?.offsetHeight,
        inset: 20,
        snapThreshold: 16,
      });
      if (snapped) {
        setDock(snapped);
        offsetRef.current = { x: 0, y: 0 };
        setOffset({ x: 0, y: 0 });
      }
    }
    dragOriginRef.current = null;
    setDragging(false);
  }

  const materialClass =
    overlayMaterial === "matte"
      ? "aj-material-matte"
      : overlayMaterial === "acrylic"
        ? "aj-material-acrylic"
        : "aj-material-glass";

  const inspectorPanel = (
    <aside
      ref={inspectorRef}
      aria-label={inspectorTitle}
      className={`${materialClass} aj-spatial-inspector`}
      data-floating={floatingInteractive ? "true" : "false"}
      data-dragging={dragging ? "true" : "false"}
      data-spatial-enabled={spatialEnabled ? "true" : "false"}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={
        floatingInteractive
          ? { transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }
          : undefined
      }
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
          flexWrap: "wrap",
        }}
      >
        <strong style={{ fontSize: "var(--aj-size-small)" }}>{inspectorTitle}</strong>
        <div className="aj-spatial-dock-bar" role="group" aria-label="Inspector dock position">
          {(
            [
              ["docked-left", "Left"],
              ["docked-right", "Right"],
              ["docked-bottom", "Bottom"],
              ["floating", "Float"],
            ] as const
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              className="aj-spatial-dock-btn"
              disabled={!spatialEnabled}
              aria-pressed={effectiveDock === mode}
              onClick={() => selectDock(mode)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {inspectorChildren}
    </aside>
  );

  return (
    <div
      ref={stageRef}
      className="aj-spatial-stage"
      data-dock={effectiveDock}
      data-spatial-enabled={spatialEnabled ? "true" : "false"}
    >
      {effectiveDock === "docked-left" ? (
        <>
          {inspectorPanel}
          <div style={{ minWidth: 0 }}>{main}</div>
        </>
      ) : (
        <>
          <div style={{ minWidth: 0 }}>{main}</div>
          {inspectorPanel}
        </>
      )}
    </div>
  );
}
