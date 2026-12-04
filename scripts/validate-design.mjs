import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import Ajv2020 from 'ajv/dist/2020.js';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const source = JSON.parse(read('tokens/ajds.tokens.json'));
const validateSchema = new Ajv2020({ strict: false }).compile(JSON.parse(read('tokens/ajds.schema.json')));
if (!validateSchema(source)) throw new Error('Token schema violation: ' + JSON.stringify(validateSchema.errors));
const flat = {};
const allowedTypes = ['color','dimension','duration','fontFamily','fontWeight','number','cubicBezier','shadow'];
function visit(node, prefix = '') {
  if ('$value' in node) {
    if (!allowedTypes.includes(node.$type)) throw new Error(`Unsupported token type: ${prefix}`);
    flat[prefix] = node;
    return;
  }
  for (const [key,value] of Object.entries(node)) {
    if (key.startsWith('$')) continue;
    if (key.includes('.') || key.includes('{') || key.includes('}')) throw new Error('Invalid DTCG token name');
    if (!value || typeof value !== 'object') throw new Error('Invalid token group');
    visit(value, prefix ? prefix + '.' + key : key);
  }
}
visit(source);
for (const [name,token] of Object.entries(flat)) {
  const value = token.$value;
  if (typeof value === 'string' && value.startsWith('{')) {
    const target = flat[value.slice(1,-1)];
    if (!target || target.$type !== token.$type) throw new Error(`Missing/mismatched reference: ${name}`);
    continue;
  }
  if (token.$type === 'color' && (value.colorSpace !== 'srgb' || value.alpha !== 1 || value.components.length !== 3 || value.components.some(n => !Number.isFinite(n) || n<0 || n>1))) throw new Error('Invalid sRGB color');
  if (token.$type === 'dimension' && (!Number.isFinite(value.value) || value.unit !== 'px')) throw new Error('Supported dimensions require px');
  if (token.$type === 'duration' && (!Number.isFinite(value.value) || value.value < 0 || value.unit !== 'ms')) throw new Error('Supported durations require nonnegative ms');
  if (token.$type === 'number' && !Number.isFinite(value)) throw new Error('Invalid number token');
  if (token.$type === 'fontWeight' && (!Number.isFinite(value) || value<1 || value>1000)) throw new Error('Invalid font weight');
  if (token.$type === 'fontFamily' && (!Array.isArray(value) || !value.every(v => typeof v==='string' && v.length))) throw new Error('Invalid font family');
  if (token.$type === 'cubicBezier' && (value.length !== 4 || !value.every(Number.isFinite) || value[0]<0 || value[0]>1 || value[2]<0 || value[2]>1)) throw new Error('Invalid easing');
}
execFileSync(process.execPath, [path.join(root,'scripts/generate-tokens.mjs'),'--check'], {stdio:'inherit'});
const mobile = JSON.parse(read('packages/tokens/tokens.mobile.json'));
const native = JSON.parse(read('crates/aj-rune-theme/ajds.theme.json'));
const canonical = new Set((read('DESIGN.md').match(/#[0-9a-fA-F]{6}\b/g) || []).map(v=>v.toUpperCase()));
for (const value of Object.values(native.palette)) if (!canonical.has(value)) throw new Error(`Unapproved primitive ${value}`);
for (const mode of ['dark','light']) for (const [name,value] of Object.entries(mobile.themes[mode])) {
  const kebab = name.replace(/([a-z])([A-Z])/g,'$1-$2').toLowerCase();
  if (native[mode][kebab] !== value) throw new Error(`Native/web drift: ${mode}.${name}`);
}
function luminance(hex) {
  const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return c[0]*.2126+c[1]*.7152+c[2]*.0722;
}
function contrast(a,b) { const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); }
const pairs=[];
for (const mode of ['dark','light']) {
  const t=mobile.themes[mode];
  for (const bg of ['bg','surface','raised']) for (const fg of ['text','textSecondary','link']) pairs.push({mode,pair:`${fg}/${bg}`,ratio:contrast(t[fg],t[bg]),minimum:4.5});
  for (const bg of ['signal','critical','warning','success']) pairs.push({mode,pair:`statusInk/${bg}`,ratio:contrast(t.statusInk,t[bg]),minimum:4.5});
  for (const bg of ['bg','surface']) pairs.push({mode,pair:`controlBorder/${bg}`,ratio:contrast(t.controlBorder,t[bg]),minimum:3});
}
const failures=pairs.filter(p=>p.ratio<p.minimum);
const version = source.$extensions?.['app.ajdigital.provenance']?.version ?? '2.0.0';
const report={version,schema:'Validated supported DTCG 2025.10 subset, not a full external conformance certification',tokens:Object.keys(flat).length,generatedArtifacts:'consistent',webNativeColors:'exact parity',contrast:pairs.map(p=>({...p,ratio:Number(p.ratio.toFixed(3)),pass:p.ratio>=p.minimum})),baselineCaveat:'Canonical decorative borders and muted primitive are not assumed accessible for controls or small text. Light status hues are indicators, not body text.',nativeCompilation:'NOT RUN: Rust/Cargo unavailable on this host'};
if (process.argv.includes('--report')) fs.writeFileSync(path.join(root,'docs/VALIDATION.generated.json'),JSON.stringify(report,null,2)+'\n');
if (failures.length) { console.error(failures);process.exitCode=1; }
else console.log(`${pairs.length} semantic contrast pairs pass; native/web theme colors match.`);
// Drift guard is scoped to AJDS styles; legacy hub drift is documented, not silently rewritten.
for (const name of ['packages/react/styles.css','packages/materials/materials.css','packages/spatial/spatial.css','src/components/design-system/gallery.css','src/components/design-system/workbench-v2.css']) {
  if (fs.existsSync(path.join(root, name)) && /#[0-9a-fA-F]{3,8}\b|linear-gradient\(|radial-gradient\(/.test(read(name))) throw new Error(`Unregistered color/decorative gradient in ${name}`);
}
