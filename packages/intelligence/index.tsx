"use client";

import { useEffect, useRef, useState } from "react";
import {
  JARVIS_CORE_FRAGMENT_GLSL,
  JARVIS_CORE_VERTEX_GLSL,
} from "./shaders";

export type IntelligenceRuntimeState =
  | "idle"
  | "listening"
  | "synthesizing"
  | "awaiting_approval"
  | "prohibited_refusal"
  | "offline";

interface StateVisualSpec {
  readonly label: string;
  readonly energy: number;
  readonly coherence: number;
  readonly accentRgb: readonly [number, number, number];
}

const STATE_SPECS: Record<IntelligenceRuntimeState, StateVisualSpec> = {
  idle: {
    label: "Idle · Standing by",
    energy: 0.16,
    coherence: 0.88,
    accentRgb: [0.91, 1.0, 0.353], // #E8FF5A
  },
  listening: {
    label: "Listening · Operator input",
    energy: 0.62,
    coherence: 0.64,
    accentRgb: [0.91, 1.0, 0.353], // #E8FF5A
  },
  synthesizing: {
    label: "Synthesizing · Querying live adapters",
    energy: 0.88,
    coherence: 0.48,
    accentRgb: [0.91, 1.0, 0.353], // #E8FF5A
  },
  awaiting_approval: {
    label: "Awaiting operator digest confirmation",
    energy: 0.34,
    coherence: 0.96,
    accentRgb: [1.0, 0.702, 0.251], // #FFB340
  },
  prohibited_refusal: {
    label: "Tier 2 hard prohibition enforced",
    energy: 0.45,
    coherence: 0.3,
    accentRgb: [1.0, 0.271, 0.271], // #FF4545
  },
  offline: {
    label: "Workstation offline · Read-only posture",
    energy: 0.04,
    coherence: 1.0,
    accentRgb: [0.659, 0.659, 0.659], // #A8A8A8
  },
};

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export interface JarvisCoreCanvasProps {
  readonly state: IntelligenceRuntimeState;
  readonly audioLevel?: number;
  readonly size?: number;
  readonly forceStatic?: boolean;
}

export function JarvisCoreCanvas({
  state,
  audioLevel = 0,
  size = 180,
  forceStatic = false,
}: JarvisCoreCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spec = STATE_SPECS[state];
  const [webglReady, setWebglReady] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const stateRef = useRef({ state, audioLevel });
  stateRef.current = { state, audioLevel };

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reducedMotion || forceStatic) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
    });
    if (!gl || gl.isContextLost()) {
      setWebglReady(false);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, JARVIS_CORE_VERTEX_GLSL);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, JARVIS_CORE_FRAGMENT_GLSL);
    if (!vs || !fs) {
      setWebglReady(false);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setWebglReady(false);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setWebglReady(false);
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    const uRes = gl.getUniformLocation(program, "u_resolution");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uEnergy = gl.getUniformLocation(program, "u_energy");
    const uCoherence = gl.getUniformLocation(program, "u_coherence");
    const uAccent = gl.getUniformLocation(program, "u_accent");
    const uBase = gl.getUniformLocation(program, "u_base");
    const uFg = gl.getUniformLocation(program, "u_fg");

    let rafId = 0;
    let visible = true;
    const startMs = performance.now();

    const render = (nowMs: number) => {
      if (gl.isContextLost()) {
        rafId = 0;
        setWebglReady(false);
        return;
      }
      if (!visible || document.visibilityState === "hidden") {
        rafId = 0;
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const px = Math.round(size * dpr);
      if (canvas.width !== px || canvas.height !== px) {
        canvas.width = px;
        canvas.height = px;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      const current = STATE_SPECS[stateRef.current.state];
      const clampedAudio = Math.max(0, Math.min(1, stateRef.current.audioLevel));
      const effectiveEnergy = Math.min(1, current.energy + clampedAudio * 0.45);

      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (nowMs - startMs) * 0.001);
      gl.uniform1f(uEnergy, effectiveEnergy);
      gl.uniform1f(uCoherence, current.coherence);
      gl.uniform3f(
        uAccent,
        current.accentRgb[0],
        current.accentRgb[1],
        current.accentRgb[2],
      );
      gl.uniform3f(uBase, 0.031, 0.031, 0.031);
      gl.uniform3f(uFg, 0.949, 0.949, 0.949);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      rafId = window.requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (!rafId && visible && document.visibilityState !== "hidden") {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) startLoop();
      },
      { threshold: 0.05 },
    );
    observer.observe(canvas);

    const onVisibility = () => {
      if (document.visibilityState === "visible") startLoop();
    };
    const onContextLost = (event: Event) => {
      event.preventDefault();
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
      setWebglReady(false);
    };

    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("webglcontextlost", onContextLost);
    startLoop();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [forceStatic, reducedMotion, size]);

  if (reducedMotion || forceStatic || !webglReady) {
    const strokeVar =
      state === "awaiting_approval"
        ? "var(--aj-warning)"
        : state === "prohibited_refusal"
          ? "var(--aj-critical)"
          : state === "offline"
            ? "var(--aj-text-secondary)"
            : "var(--aj-signal)";

    return (
      <svg
        role="img"
        aria-label={`Jarvis core state: ${spec.label}`}
        width={size}
        height={size}
        viewBox="0 0 180 180"
      >
        <circle
          cx="90"
          cy="90"
          r="72"
          fill="var(--aj-bg)"
          stroke="var(--aj-border-strong)"
          strokeWidth="1.5"
        />
        <circle
          cx="90"
          cy="90"
          r="50"
          fill="none"
          stroke={strokeVar}
          strokeWidth="2"
        />
        <circle
          cx="90"
          cy="90"
          r="32"
          fill="none"
          stroke="var(--aj-text-secondary)"
          strokeDasharray="4 6"
          strokeWidth="1.25"
        />
        <circle cx="90" cy="90" r="8" fill={strokeVar} />
      </svg>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Jarvis core state: ${spec.label}`}
      style={{ width: `${size}px`, height: `${size}px`, display: "block" }}
    />
  );
}

export function getIntelligenceStateLabel(state: IntelligenceRuntimeState): string {
  return STATE_SPECS[state].label;
}
