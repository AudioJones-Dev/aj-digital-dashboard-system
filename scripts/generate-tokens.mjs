import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = JSON.parse(fs.readFileSync(path.join(root, 'tokens/ajds.tokens.json'), 'utf8'));
const validate = new Ajv2020({ strict: false }).compile(JSON.parse(fs.readFileSync(path.join(root, 'tokens/ajds.schema.json'), 'utf8')));
if (!validate(source)) throw new Error('Token schema violation: ' + JSON.stringify(validate.errors));

const version = source.$extensions?.['app.ajdigital.provenance']?.version ?? '2.0.0';

const entries = {};
function visit(node, prefix = []) {
  if ('$value' in node) { entries[prefix.join('.')] = node; return; }
  for (const [key, value] of Object.entries(node)) {
    if (!key.startsWith('$') && value && typeof value === 'object') visit(value, [...prefix, key]);
  }
}
visit(source);

function resolve(name, seen = []) {
  if (!entries[name]) throw new Error(`Missing token reference: ${name}`);
  if (seen.includes(name)) throw new Error(`Cyclic token reference: ${name}`);
  const value = entries[name].$value;
  if (typeof value === 'string' && value.startsWith('{')) return resolve(value.slice(1, -1), [...seen, name]);
  return value;
}

function hex(color) {
  if (color.colorSpace !== 'srgb' || color.components.length !== 3 || color.components.some(n => n < 0 || n > 1)) throw new Error('Unsupported color');
  return '#' + color.components.map(n => Math.round(n * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function css(name) {
  const value = resolve(name), type = entries[name].$type;
  if (type === 'color') return hex(value);
  if (type === 'dimension' || type === 'duration') return `${value.value}${value.unit}`;
  if (type === 'fontFamily') return value.map(font => font.includes(' ') ? `"${font}"` : font).join(', ');
  if (type === 'cubicBezier') return `cubic-bezier(${value.join(', ')})`;
  if (type === 'shadow') {
    const dimension = part => `${part.value}${part.unit}`;
    const channels = value.color.components.map(c => Math.round(c * 255)).join(', ');
    return `${dimension(value.offsetX)} ${dimension(value.offsetY)} ${dimension(value.blur)} ${dimension(value.spread)} rgba(${channels}, ${value.color.alpha})`;
  }
  return name.startsWith('tracking.') ? `${value}em` : String(value);
}

const experienceProfiles = {
  'editorial': {
    id: 'editorial',
    application: 'AudioJones.com',
    label: 'Premium editorial',
    mode: 'persuade',
    density: 'comfortable',
    containerMax: 'var(--aj-container-wide)',
    surfaceMaterial: 'matte',
    overlayMaterial: 'matte',
    grainEnabled: 1,
    spatialDocking: false,
    reactiveShaders: false,
  },
  'operational-intelligence': {
    id: 'operational-intelligence',
    application: 'ResponseOS',
    label: 'Operational intelligence',
    mode: 'operate',
    density: 'comfortable',
    containerMax: 'var(--aj-container-app)',
    surfaceMaterial: 'matte',
    overlayMaterial: 'acrylic',
    grainEnabled: 1,
    spatialDocking: false,
    reactiveShaders: false,
  },
  'field-operations': {
    id: 'field-operations',
    application: 'Worksie',
    label: 'Functional field operations',
    mode: 'operate',
    density: 'comfortable',
    containerMax: 'var(--aj-container-app)',
    surfaceMaterial: 'matte',
    overlayMaterial: 'matte',
    grainEnabled: 0,
    spatialDocking: false,
    reactiveShaders: false,
  },
  'analytical-intelligence': {
    id: 'analytical-intelligence',
    application: 'ReKonr',
    label: 'Analytical intelligence',
    mode: 'operate',
    density: 'compact',
    containerMax: 'var(--aj-container-wide)',
    surfaceMaterial: 'matte',
    overlayMaterial: 'acrylic',
    grainEnabled: 0,
    spatialDocking: true,
    reactiveShaders: false,
  },
  'knowledge-visualization': {
    id: 'knowledge-visualization',
    application: 'ONTOS',
    label: 'Knowledge visualization',
    mode: 'operate',
    density: 'compact',
    containerMax: 'var(--aj-container-wide)',
    surfaceMaterial: 'matte',
    overlayMaterial: 'glass',
    grainEnabled: 1,
    spatialDocking: true,
    reactiveShaders: true,
  },
  'mission-control': {
    id: 'mission-control',
    application: 'AgentOps',
    label: 'Mission control',
    mode: 'operate',
    density: 'compact',
    containerMax: 'var(--aj-container-wide)',
    surfaceMaterial: 'matte',
    overlayMaterial: 'matte',
    grainEnabled: 0,
    spatialDocking: true,
    reactiveShaders: false,
  },
  'audio-reactive': {
    id: 'audio-reactive',
    application: 'PHŌNĒ',
    label: 'Audio-reactive interface',
    mode: 'experience',
    density: 'comfortable',
    containerMax: 'var(--aj-container-app)',
    surfaceMaterial: 'acrylic',
    overlayMaterial: 'glass',
    grainEnabled: 1,
    spatialDocking: false,
    reactiveShaders: true,
  },
  'cinematic-spatial': {
    id: 'cinematic-spatial',
    application: 'ATLAS (Spatial)',
    label: 'Cinematic spatial intelligence',
    mode: 'operate',
    density: 'compact',
    containerMax: 'var(--aj-container-wide)',
    surfaceMaterial: 'acrylic',
    overlayMaterial: 'glass',
    grainEnabled: 1,
    spatialDocking: true,
    reactiveShaders: true,
    zeroRadius: false,
  },
  'savepoint-hud': {
    id: 'savepoint-hud',
    application: 'ATLAS / Savepoint',
    label: 'Pitch-black hairline HUD',
    mode: 'operate',
    density: 'compact',
    containerMax: 'var(--aj-container-full-bleed)',
    surfaceMaterial: 'matte',
    overlayMaterial: 'matte',
    grainEnabled: 0,
    spatialDocking: true,
    reactiveShaders: true,
    zeroRadius: true,
  },
};

const springs = {
  snappy: {
    type: 'spring',
    stiffness: resolve('spring.snappyStiffness'),
    damping: resolve('spring.snappyDamping'),
    mass: resolve('spring.snappyMass'),
  },
  spatial: {
    type: 'spring',
    stiffness: resolve('spring.spatialStiffness'),
    damping: resolve('spring.spatialDamping'),
    mass: resolve('spring.spatialMass'),
  },
  fluid: {
    type: 'spring',
    stiffness: resolve('spring.fluidStiffness'),
    damping: resolve('spring.fluidDamping'),
    mass: resolve('spring.fluidMass'),
  },
};

const kebab = name => name.replace(/([a-z])([A-Z])/g, '$1-$2').replaceAll('.', '-').toLowerCase();
const values = Object.fromEntries(Object.keys(entries).map(name => [name, css(name)]));
const shared = Object.keys(entries).filter(name => !name.startsWith('theme.'));

let stylesheet = '/* Generated from tokens/ajds.tokens.json. Do not edit. */\n';
stylesheet += ':root {\n  --aj-profile-grain-enabled: 1;\n  --aj-profile-blur-scale: 1;\n}\n';
stylesheet += '.ajds, :root[data-ajds-theme] {\n' + shared.map(name => `  --aj-${kebab(name)}: ${css(name)};`).join('\n') + '\n}\n';

const themes = {};
for (const mode of ['dark', 'light']) {
  themes[mode] = Object.fromEntries(Object.keys(source.theme[mode]).map(name => [name, css(`theme.${mode}.${name}`)]));
  stylesheet += `.ajds[data-theme="${mode}"], :root[data-ajds-theme="${mode}"] {\n  color-scheme: ${mode};\n`;
  stylesheet += Object.entries(themes[mode]).map(([name, value]) => `  --aj-${kebab(name)}: ${value};`).join('\n') + '\n}\n';
}

for (const profile of Object.values(experienceProfiles)) {
  const rowHeight = profile.density === 'compact' ? 'var(--aj-density-compact)' : 'var(--aj-density-comfortable)';
  const blurScale = profile.overlayMaterial === 'matte' ? 0 : 1;
  stylesheet += `[data-ajds-profile="${profile.id}"], :root[data-ajds-theme][data-ajds-profile="${profile.id}"], [data-ajds-profile="${profile.id}"] .ajds {\n`;
  stylesheet += `  --aj-profile-row-height: ${rowHeight};\n  --aj-profile-container: ${profile.containerMax};\n  --aj-profile-grain-enabled: ${profile.grainEnabled};\n  --aj-profile-blur-scale: ${blurScale};\n`;
  if (profile.zeroRadius) {
    stylesheet += '  --aj-radius-control: 0px;\n  --aj-radius-card: 0px;\n  --aj-radius-panel: 0px;\n  --aj-radius-pill: 0px;\n  --aj-component-card-radius: 0px;\n  --aj-font-display: var(--aj-font-savepoint-display);\n  --aj-font-body: var(--aj-font-savepoint-ui);\n';
  }
  stylesheet += '}\n';
  if (profile.zeroRadius) {
    stylesheet += `:root[data-ajds-theme="dark"][data-ajds-profile="${profile.id}"], [data-ajds-profile="${profile.id}"][data-theme="dark"], [data-ajds-profile="${profile.id}"] .ajds[data-theme="dark"] {\n`;
    stylesheet += '  --aj-bg: var(--aj-primitive-color-sp-void);\n  --aj-surface: var(--aj-primitive-color-sp-paused);\n  --aj-raised: var(--aj-primitive-color-sp-paused);\n  --aj-border: var(--aj-primitive-color-sp-hairline);\n  --aj-border-strong: var(--aj-primitive-color-sp-ghost);\n  --aj-control-border: var(--aj-primitive-color-sp-ghost);\n  --aj-text: var(--aj-primitive-color-sp-white);\n  --aj-text-secondary: var(--aj-primitive-color-sp-white);\n  --aj-focus: var(--aj-primitive-color-sp-white);\n  --aj-signal: var(--aj-primitive-color-sp-lime);\n  --aj-signal-ink: var(--aj-primitive-color-sp-void);\n}\n';
  }
}

stylesheet += '@media (prefers-reduced-motion: reduce) { .ajds, :root[data-ajds-theme] { --aj-motion-fast: 0ms; --aj-motion-standard: 0ms; } }\n';
stylesheet += '@media (prefers-reduced-transparency: reduce) { :root, .ajds, :root[data-ajds-theme], [data-ajds-profile], [data-ajds-profile] .ajds { --aj-material-acrylic-blur: 0px; --aj-material-glass-blur: 0px; --aj-material-acrylic-opacity: 1; --aj-material-glass-opacity: 1; --aj-profile-grain-enabled: 0; --aj-profile-blur-scale: 0; } }\n';

const palette = Object.fromEntries(Object.keys(source.primitive.color).map(name => [kebab(name), css(`primitive.color.${name}`)]));
const rune = {
  name: 'AJ Digital — Editorial Intelligence Systems',
  blend: { mode: 'srgb', over: 'bg' },
  palette,
  ...Object.fromEntries(['light', 'dark'].map(mode => [mode, Object.fromEntries(Object.entries(themes[mode]).map(([k, v]) => [kebab(k), v]))])),
  numbers: Object.fromEntries(shared.filter(name => ['dimension', 'number', 'fontWeight', 'duration'].includes(entries[name].$type)).map(name => [kebab(name), typeof resolve(name) === 'number' ? resolve(name) : resolve(name).value])),
};

const table = '| Role | Dark | Light |\n|---|---|---|\n' + Object.keys(themes.dark).map(k => `| ${k} | ${themes.dark[k]} | ${themes.light[k]} |`).join('\n');

const agentManifest = {
  schemaVersion: '2.0.0',
  ajdsVersion: version,
  canonicalRepository: 'AudioJones-Dev/aj-digital-dashboard-system',
  canonicalSubdomain: 'design.ajdigital.app',
  flagshipImplementation: 'AudioJones-Dev/atlas',
  packages: [
    '@ajdigital/tokens',
    '@ajdigital/materials',
    '@ajdigital/motion',
    '@ajdigital/profiles',
    '@ajdigital/react',
    '@ajdigital/spatial',
    '@ajdigital/intelligence',
    '@ajdigital/rive',
    '@ajdigital/agent-kit',
  ],
  typography: {
    display: resolve('font.display'),
    body: resolve('font.body'),
    mono: resolve('font.mono'),
  },
  experienceProfiles,
  springs,
  materials: ['matte', 'acrylic', 'glass', 'grain', 'illumination'],
  hardRules: [
    'Never invent raw hex, rgb, hsl, or oklch literals in component CSS; reference --aj-* CSS custom properties.',
    'Reserve --aj-signal (#E8FF5A) for at most one primary focal CTA or active intelligence state per view.',
    'Never use linear-gradient or radial-gradient text or decorative SaaS backgrounds.',
    'Always honor prefers-reduced-motion and prefers-reduced-transparency media queries.',
    'Bind spatial docking and WebGL intelligence shaders only on profiles where spatialDocking or reactiveShaders is true.',
  ],
};

const outputs = {
  'packages/tokens/tokens.css': stylesheet,
  'packages/tokens/tokens.ts': '// Generated. Do not edit.\nexport const ajdsVersion = ' + JSON.stringify(version) + ';\nexport const tokenCount = ' + Object.keys(entries).length + ';\nexport const tokens = ' + JSON.stringify(values, null, 2) + ' as const;\nexport const themes = ' + JSON.stringify(themes, null, 2) + ' as const;\nexport const springs = ' + JSON.stringify(springs, null, 2) + ' as const;\nexport const experienceProfiles = ' + JSON.stringify(experienceProfiles, null, 2) + ' as const;\n',
  'packages/tokens/tokens.mobile.json': JSON.stringify({ version, themes, springs, experienceProfiles, tokens: Object.fromEntries(Object.keys(entries).map(name => [name, resolve(name)])) }, null, 2) + '\n',
  'packages/tailwind/preset.cjs': '// Generated. Do not edit.\nmodule.exports = ' + JSON.stringify({ theme: { extend: { colors: Object.fromEntries(Object.keys(themes.dark).map(name => [`aj-${kebab(name)}`, `var(--aj-${kebab(name)})`])) } } }, null, 2) + ';\n',
  'crates/aj-rune-theme/ajds.theme.json': JSON.stringify(rune, null, 2) + '\n',
  'packages/agent-kit/ajds.manifest.json': JSON.stringify(agentManifest, null, 2) + '\n',
  'docs/TOKENS.generated.md': '# Generated AJDS themes\n\nSource: tokens/ajds.tokens.json. Never edit generated values.\n\n' + table + '\n',
};

let stale = false;
for (const [name, value] of Object.entries(outputs)) {
  const target = path.join(root, name);
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== value) { console.error('Stale generated artifact:', name); stale = true; }
  } else { fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, value); }
}
if (stale) process.exitCode = 1;
else console.log(`${Object.keys(entries).length} tokens; ${Object.keys(outputs).length} generated artifacts ${process.argv.includes('--check') ? 'match' : 'written'}.`);
