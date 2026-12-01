import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = JSON.parse(fs.readFileSync(path.join(root, 'tokens/ajds.tokens.json'), 'utf8'));
const validate = new Ajv2020({ strict: false }).compile(JSON.parse(fs.readFileSync(path.join(root, 'tokens/ajds.schema.json'), 'utf8')));
if (!validate(source)) throw new Error('Token schema violation: ' + JSON.stringify(validate.errors));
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
const kebab = name => name.replace(/([a-z])([A-Z])/g, '$1-$2').replaceAll('.', '-').toLowerCase();
const values = Object.fromEntries(Object.keys(entries).map(name => [name, css(name)]));
const shared = Object.keys(entries).filter(name => !name.startsWith('theme.'));
let stylesheet = '/* Generated from tokens/ajds.tokens.json. Do not edit. */\n';
stylesheet += '.ajds, :root[data-ajds-theme] {\n' + shared.map(name => `  --aj-${kebab(name)}: ${css(name)};`).join('\n') + '\n}\n';
const themes = {};
for (const mode of ['dark', 'light']) {
  themes[mode] = Object.fromEntries(Object.keys(source.theme[mode]).map(name => [name, css(`theme.${mode}.${name}`)]));
  stylesheet += `.ajds[data-theme="${mode}"], :root[data-ajds-theme="${mode}"] {\n  color-scheme: ${mode};\n`;
  stylesheet += Object.entries(themes[mode]).map(([name, value]) => `  --aj-${kebab(name)}: ${value};`).join('\n') + '\n}\n';
}
stylesheet += '@media (prefers-reduced-motion: reduce) { .ajds, :root[data-ajds-theme] { --aj-motion-fast: 0ms; --aj-motion-standard: 0ms; } }\n';
const palette = Object.fromEntries(Object.keys(source.primitive.color).map(name => [kebab(name), css(`primitive.color.${name}`)]));
const rune = { name: 'AJ Digital — Editorial Intelligence Systems', blend: { mode: 'srgb', over: 'bg' }, palette,
  ...Object.fromEntries(['light', 'dark'].map(mode => [mode, Object.fromEntries(Object.entries(themes[mode]).map(([k, v]) => [kebab(k), v]))])),
  numbers: Object.fromEntries(shared.filter(name => ['dimension','number','fontWeight','duration'].includes(entries[name].$type)).map(name => [kebab(name), typeof resolve(name) === 'number' ? resolve(name) : resolve(name).value])) };
const table = '| Role | Dark | Light |\n|---|---|---|\n' + Object.keys(themes.dark).map(k => `| ${k} | ${themes.dark[k]} | ${themes.light[k]} |`).join('\n');
const outputs = {
  'packages/tokens/tokens.css': stylesheet,
  'packages/tokens/tokens.ts': '// Generated. Do not edit.\nexport const ajdsVersion = "0.1.0";\nexport const tokenCount = ' + Object.keys(entries).length + ';\nexport const tokens = ' + JSON.stringify(values, null, 2) + ' as const;\nexport const themes = ' + JSON.stringify(themes, null, 2) + ' as const;\n',
  'packages/tokens/tokens.mobile.json': JSON.stringify({ version: '0.1.0', themes, tokens: Object.fromEntries(Object.keys(entries).map(name => [name, resolve(name)])) }, null, 2) + '\n',
  'packages/tailwind/preset.cjs': '// Generated. Do not edit.\nmodule.exports = ' + JSON.stringify({ theme: { extend: { colors: Object.fromEntries(Object.keys(themes.dark).map(name => [`aj-${kebab(name)}`, `var(--aj-${kebab(name)})`] )) } } }, null, 2) + ';\n',
  'crates/aj-rune-theme/ajds.theme.json': JSON.stringify(rune, null, 2) + '\n',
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
