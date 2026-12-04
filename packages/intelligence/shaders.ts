export const JARVIS_CORE_VERTEX_GLSL = `#version 300 es
in vec2 a_position;
out vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const JARVIS_CORE_FRAGMENT_GLSL = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_energy;
uniform float u_coherence;
uniform vec3 u_accent;
uniform vec3 u_base;
uniform vec3 u_fg;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 centered = (v_uv - 0.5) * 2.0;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  centered.x *= aspect;

  float r = length(centered);
  float theta = atan(centered.y, centered.x);

  // Outer architectural containment ring
  float outerRing = 1.0 - smoothstep(0.0, 0.014, abs(r - 0.78));

  // Harmonic FUI phase rings modulated by runtime coherence and audio/turn energy
  float waveA = sin(theta * 6.0 - u_time * (1.2 + u_energy * 2.4)) * (0.035 * (1.15 - u_coherence) + 0.018 * u_energy);
  float waveB = cos(theta * 12.0 + u_time * (0.8 + u_energy * 1.8)) * (0.016 * u_energy);
  float activeRadius = 0.54 + waveA + waveB;
  float primaryFilament = 1.0 - smoothstep(0.002, 0.022, abs(r - activeRadius));

  // Inner telemetry ticks (36 angular divisions)
  float tickMask = step(0.82, cos(theta * 36.0 + u_time * 0.35 * u_energy));
  float innerTicks = (1.0 - smoothstep(0.0, 0.012, abs(r - 0.36))) * (0.35 + 0.65 * tickMask);

  // Core aperture
  float corePulse = (1.0 - smoothstep(0.0, 0.22 + 0.04 * u_energy, r)) * (0.14 + 0.28 * u_energy);

  // Subtle monochromatic grain
  float grain = (hash21(v_uv * u_resolution + fract(u_time)) - 0.5) * 0.03;

  vec3 col = u_base;
  col = mix(col, u_fg, outerRing * 0.28 + innerTicks * 0.32);
  col = mix(col, u_accent, clamp(primaryFilament * (0.65 + 0.35 * u_coherence) + corePulse, 0.0, 1.0));
  col += grain;

  float vignette = 1.0 - smoothstep(0.80, 0.98, r);
  outColor = vec4(clamp(col, 0.0, 1.0), vignette);
}
`;
