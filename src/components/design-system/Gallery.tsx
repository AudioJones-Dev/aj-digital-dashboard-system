"use client";

import { useEffect, useRef, useState } from "react";
import { Command } from "cmdk";
import { Dialog } from "@base-ui/react/dialog";
import NumberFlow from "@number-flow/react";
import { toast } from "sonner";
import { ApprovalPanel, Button, Card, EvidencePopover, Input, Inspector, Status, ThemeProvider, Timeline, useTheme } from "../../../packages/react";
import { themes, tokenCount } from "../../../packages/tokens/tokens";
import "@fontsource/syne/800.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/700.css";
import "@fontsource/dm-mono/400.css";
import "../../../packages/react/styles.css";
import "./gallery.css";

const sections = [
  ["overview", "System overview", "01"], ["patterns", "Operational patterns", "02"],
  ["components", "Components", "03"], ["tokens", "Token registry", "04"],
  ["native", "Native bridge", "05"], ["integrations", "Source decisions", "06"],
];
const records = [
  { id: "SYN-001", resource: "Registry projection", repo: "agentops / dashboard", agent: "Codex", scope: "Read-only", state: "Active", time: "12 sec ago", tone: "success" as const },
  { id: "SYN-002", resource: "Contract alignment", repo: "ontos / schemas", agent: "Claude Code", scope: "Review only", state: "Under review", time: "1 min ago", tone: "neutral" as const },
  { id: "SYN-003", resource: "Release evidence", repo: "atlas / control-plane", agent: "Operator", scope: "Human decision", state: "Awaiting evidence", time: "4 min ago", tone: "warning" as const },
  { id: "SYN-004", resource: "Workspace handoff", repo: "agentops / worktree", agent: "Unresolved", scope: "Not established", state: "Reconcile", time: "18 min ago", tone: "critical" as const },
];

function ThemeControl() {
  const { theme, setTheme } = useTheme();
  return <div className="aj-theme-switch" role="group" aria-label="Color appearance">{(["dark", "light"] as const).map(value => <button key={value} aria-pressed={theme === value} onClick={() => setTheme(value)}>{value === "dark" ? "Dark" : "Light"}</button>)}</div>;
}

function Playback() {
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(7);
  const [muted, setMuted] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setElapsed(value => Math.min(value + 1, 65)), 1000);
    return () => clearInterval(timer);
  }, [playing]);
  useEffect(() => { if (elapsed === 65) setPlaying(false); }, [elapsed]);
  const time = (value: number) => `${Math.floor(value / 60).toString().padStart(2, "0")}:${(value % 60).toString().padStart(2, "0")}`;
  return <Card className="aj-playback"><div className="aj-section-caption"><span className="aj-eyebrow">PHŌNĒ / Playback</span><Status>UI simulation</Status></div><h3>Your next decision, clearly.</h3><p>No audio is emitted. This demonstrates shared controls and playback state.</p><div className="aj-playback-track"><label htmlFor="playback-position" className="aj-sr-only">Preview playback position</label><input id="playback-position" type="range" min="0" max="65" value={elapsed} onChange={event => setElapsed(Number(event.target.value))} /><div className="aj-mono"><span>{time(elapsed)}</span><span>01:05</span></div></div><div className="aj-actions"><Button aria-label={playing ? "Pause preview" : "Play preview"} onClick={() => { if (elapsed === 65) setElapsed(0); setPlaying(!playing); }}>{playing ? "Pause preview" : "Play preview"}</Button><Button variant="ghost" aria-pressed={muted} onClick={() => setMuted(!muted)}>{muted ? "Unmute preview" : "Mute preview"}</Button></div></Card>;
}

function GalleryContent() {
  const { theme } = useTheme();
  const destination = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState("overview");
  const [commandOpen, setCommandOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All states");
  const [compact, setCompact] = useState(false);
  const [rules, setRules] = useState(false);
  const [atlasTab, setAtlasTab] = useState("Overview");
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update(); media.addEventListener("change", update);
    const key = (event: KeyboardEvent) => { if ((event.metaKey || event.ctrlKey) && event.key === "k") { event.preventDefault(); setCommandOpen(value => !value); } };
    window.addEventListener("keydown", key);
    return () => { media.removeEventListener("change", update); window.removeEventListener("keydown", key); };
  }, []);
  const filtered = records.filter(record => `${record.resource} ${record.repo} ${record.agent}`.toLowerCase().includes(query.toLowerCase()) && (status === "All states" || record.state === status));
  function navigate(id: string) { const heading = document.getElementById(id)?.querySelector<HTMLElement>("h1, h2"); if (heading) { heading.tabIndex = -1; destination.current = heading; } setActive(id); setCommandOpen(false); }
  return <>
    <a className="aj-skip" href="#main-gallery">Skip to design system</a>
    <div className="aj-layout">
      <aside className="aj-sidebar"><a href="/" className="aj-wordmark" aria-label="AJ Digital dashboard home">AJ<span>DS</span><span className="aj-version">0.1</span></a><p className="aj-side-caption">AJ Digital<br />Shared Design System</p><div className="aj-side-rule" /><span className="aj-eyebrow">The system</span><nav aria-label="Design system sections">{sections.map(([id, label, number]) => <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined} onClick={() => setActive(id)}><span className="aj-mono">{number}</span>{label}</a>)}</nav><div className="aj-sidebar-bottom"><span className="aj-eyebrow">Design authority</span><p>Editorial Intelligence<br />Systems.</p><span className="aj-mono">All Signal. No Noise.</span><a href="https://github.com/AudioJones-Dev/aj-digital-dashboard-system" target="_blank" rel="noreferrer">View repository</a></div></aside>
      <div className="aj-workspace"><header className="aj-toolbar"><div className="aj-breadcrumb"><span>AJ Digital</span><span aria-hidden="true">/</span><strong>Design system</strong></div><div className="aj-toolbar-actions"><Button variant="ghost" onClick={() => setCommandOpen(true)} aria-keyshortcuts="Control+k Meta+k">Search <kbd>⌘ K</kbd></Button><ThemeControl /></div></header>
      <main id="main-gallery" className="aj-main"><section id="overview" className="aj-intro"><div className="aj-section-caption"><span className="aj-fixture-label">Synthetic examples · no live operations</span></div><h1>One language.<br /><span>Every surface.</span></h1><p>Precision for the systems that move your work.<br className="aj-desktop-break" /> One canonical foundation, from browser to native desktop.</p><div className="aj-intro-bottom"><div className="aj-intro-meta"><span>Canonical source</span><code>3c1e7e09</code><span className="aj-meta-separator" /><span>Appearance</span><strong>{theme === "dark" ? "Dark" : "Light"}</strong></div><EvidencePopover /></div></section>
      <div className="aj-summary-grid"><Card><span className="aj-eyebrow">Foundation</span><div className="aj-stat">{tokenCount}<span>tokens</span></div><p>One versioned source of truth</p></Card><Card><span className="aj-eyebrow">Appearance</span><div className="aj-stat">02<span>themes</span></div><p>Dark first. Light by intent.</p></Card><Card><span className="aj-eyebrow">Platform reach</span><div className="aj-stat">Web<span>+ Rune</span></div><p>Native prototype · build unverified</p></Card></div>
      <section id="patterns" className="aj-section"><div className="aj-section-heading"><div><h2>Clarity under pressure.</h2></div><span className="aj-eyebrow">AgentOps / Status table</span></div><Card className="aj-table-card"><div className="aj-table-heading"><div><h3>Custody &amp; accountability</h3><p>Synthetic records. Runtime activity never establishes authority.</p></div><Status tone="warning">1 unresolved handoff</Status></div><div className="aj-table-filters"><Input aria-label="Filter custody records" placeholder="Filter by resource, repository or agent…" value={query} onChange={event => setQuery(event.target.value)} /><label className="aj-sr-only" htmlFor="custody-state">Custody state</label><select id="custody-state" className="aj-select" value={status} onChange={event => setStatus(event.target.value)}><option>All states</option>{records.map(record => <option key={record.id}>{record.state}</option>)}</select><Button aria-pressed={compact} onClick={() => setCompact(!compact)}>{compact ? "Comfortable rows" : "Compact rows"}</Button></div><div role="region" aria-label="Synthetic custody status table" tabIndex={0} className="aj-table-scroll"><table className="aj-table" data-density={compact ? "compact" : "comfortable"}><thead><tr><th scope="col">Resource / repository</th><th scope="col">Custodian</th><th scope="col">Scope</th><th scope="col">Status</th><th scope="col">Last observed</th><th scope="col"><span className="aj-sr-only">Details</span></th></tr></thead><tbody>{filtered.map(record => <tr key={record.id}><td><strong>{record.resource}</strong><span className="aj-mono">{record.repo}</span></td><td>{record.agent}</td><td>{record.scope}</td><td><Status tone={record.tone}>{record.state}</Status></td><td className="aj-mono">{record.time}</td><td><Inspector trigger={`Inspect ${record.id}`} title={record.resource}><dl><dt>Custody reference</dt><dd>{record.id} · synthetic</dd><dt>Scope</dt><dd>{record.scope}</dd><dt>Reported status</dt><dd>{record.state}</dd><dt>Granted authority</dt><dd>None. This gallery cannot authorize operations.</dd><dt>Evidence freshness</dt><dd>Illustrative timestamp, not a live observation.</dd></dl></Inspector></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="aj-empty"><h3>No matching records</h3><p>Try another resource or state.</p><Button onClick={() => { setQuery(""); setStatus("All states"); }}>Clear filters</Button></div>}</div><div className="aj-table-footer"><span><NumberFlow value={filtered.length} animated={!reduced} /> of {records.length} example records</span><span>Source: labeled gallery fixture</span></div></Card>
      <div className="aj-pattern-grid"><Playback /><Card><div className="aj-section-caption"><span className="aj-eyebrow">ATLAS / Navigation</span><Status>Shared pattern</Status></div><div className="aj-tabs" role="group" aria-label="ATLAS preview navigation">{["Overview", "Evidence", "Approvals"].map(tab => <button key={tab} aria-pressed={atlasTab === tab} onClick={() => setAtlasTab(tab)}>{tab}</button>)}</div><div className="aj-atlas-content" aria-live="polite"><h3>{atlasTab === "Overview" ? "A view of the whole system." : atlasTab === "Evidence" ? "Trace every important state." : "Human decisions stay scoped."}</h3><p>{atlasTab === "Overview" ? "Connected work, clear ownership and honest uncertainty." : atlasTab === "Evidence" ? "Show the source, revision and freshness before interpreting a result." : "Bind a decision to the exact action, artifact and environment."}</p></div><div className="aj-mini-facts"><span className="aj-eyebrow">Enforcement</span><strong>Not implied by UI state</strong></div></Card></div>
      <ApprovalPanel onReview={() => setRules(true)} /><Card className="aj-audit-preview"><span className="aj-eyebrow">Audit / Custody timeline</span><Timeline events={[{ title: "Claim requested", detail: "Scope and requesting principal recorded. Synthetic event.", time: "14:02" }, { title: "Evidence checkpoint", detail: "Worktree state preserved; independent review still required.", time: "14:08" }, { title: "Operator review pending", detail: "No release is authorized by this demonstration.", time: "14:12" }]} /></Card></section>
      <section id="components" className="aj-section"><div className="aj-section-heading"><div><h2>Familiar. Deliberate.</h2></div><span className="aj-eyebrow">Accessible by construction</span></div><div className="aj-component-grid"><Card><h3>Actions &amp; feedback</h3><p>Signal marks one primary action. Every outcome is explicit.</p><div className="aj-actions"><Button variant="primary" onClick={() => toast("Preview saved", { description: "Local gallery feedback only. No operational state changed." })}>Show feedback</Button><Button onClick={() => setCommandOpen(true)}>Find a component</Button><Button disabled>Unavailable action</Button></div></Card><Card><h3>Input &amp; status</h3><label className="aj-field-label" htmlFor="component-name">Component name</label><Input id="component-name" placeholder="e.g. Evidence inspector" /><div className="aj-actions"><Status tone="success">Verified</Status><Status tone="warning">Needs review</Status><Status tone="critical">Blocked</Status></div><p className="aj-small">Meaning is never carried by color alone.</p></Card></div></section>
      <section id="tokens" className="aj-section"><div className="aj-section-heading"><div><h2>One source. Zero drift.</h2></div><span className="aj-mono">ajds.tokens.json</span></div><div className="aj-token-grid">{(["bg", "surface", "text", "textSecondary", "signal", "link", "critical", "warning", "success"] as const).map(role => <Card key={role} className="aj-token"><span className="aj-swatch" style={{ background: themes[theme][role] }} aria-hidden="true" /><div><strong>{role}</strong><code>{themes[theme][role]}</code></div></Card>)}</div><p className="aj-small aj-token-note">Light-theme links use ink and an underline. Canonical status colors remain indicators with readable ink labels; they are not assumed to pass as text on paper.</p></section>
      <section id="native" className="aj-section"><div className="aj-section-heading"><div><h2>Same principles. Native craft.</h2></div><Status tone="warning">Native build unverified</Status></div><Card className="aj-native"><div><h3>AJ Digital × Rune</h3><p>Generated theme data targets Rune’s inspected <code>Theme::from_json</code> API. The adapter is pinned to a specific dev revision; no OpenCode brand palette is inherited.</p><p className="aj-small">Rust and Cargo are unavailable on this host. Compilation, GPU rendering, desktop accessibility and native interaction testing remain pending.</p></div><pre><code>{'use aj_rune_theme::theme;\n\nlet dark = theme(true)?;\nlet light = theme(false)?;\nlet text = dark.authored("text");'}</code></pre></Card></section>
      <section id="integrations" className="aj-section"><div className="aj-section-heading"><div><h2>Borrow behavior. Keep identity.</h2></div></div><div className="aj-source-list">{[["Base UI", "Unstyled accessible behavior", "Dialog and popover primitives"], ["Sonner + cmdk", "Focused product interactions", "Feedback and keyboard command search"], ["Number Flow", "State transitions with intent", "Filtered record count; reduced motion respected"], ["Radix Themes", "Evaluated reference", "Pre-styled system not layered over AJDS"], ["Vaul", "Evaluated reference", "Drawer deferred; existing inspector uses one primitive owner"], ["Beautiful UI / Magic UI / Aceternity / 21st / ShitUI", "Pattern research only", "No decorative effects, remote registry installs or unreviewed component copies"]].map(([name, role, detail]) => <div key={name}><strong>{name}</strong><span>{role}</span><p>{detail}</p></div>)}</div></section>
      <footer className="aj-gallery-footer"><strong>AJ Digital</strong><span>All Signal. No Noise.</span><span className="aj-mono">AJDS 0.1.0 / {theme}</span></footer></main></div>
    </div>
    <Dialog.Root open={commandOpen} onOpenChange={setCommandOpen}><Dialog.Portal><Dialog.Backdrop className="aj-overlay" /><Dialog.Popup className="aj-command-dialog" finalFocus={() => { const target = destination.current; destination.current = null; if (target) { target.scrollIntoView({ behavior: reduced ? "instant" : "smooth" }); return target; } return true; }}><Dialog.Title className="aj-sr-only">Search design system</Dialog.Title><Dialog.Description className="aj-sr-only">Search sections, then use arrow keys and Enter to navigate. Escape closes this menu.</Dialog.Description><Command label="Search design system"><Command.Input placeholder="Find a component or pattern…" /><Command.List><Command.Empty>No matching components.</Command.Empty><Command.Group heading="Design system">{sections.map(([id, label, number]) => <Command.Item key={id} value={label} onSelect={() => navigate(id)}><span>{label}</span><span className="aj-mono">{number}</span></Command.Item>)}</Command.Group></Command.List></Command></Dialog.Popup></Dialog.Portal></Dialog.Root>
    <Dialog.Root open={rules} onOpenChange={setRules}><Dialog.Portal><Dialog.Backdrop className="aj-overlay" /><Dialog.Popup className="aj-dialog"><div className="aj-dialog-heading"><Dialog.Title>Scoped release requirements</Dialog.Title><Dialog.Close className="aj-button aj-button-ghost">Close</Dialog.Close></div><Dialog.Description className="aj-description">This is a design-system example, not a release approval.</Dialog.Description><dl>{["Repository and commit SHA", "Artifact digest and environment", "Policy version and exact action", "Test and independent verification evidence", "Approving principal and expiration"].map(item => <div key={item}><dt>Required binding</dt><dd>{item}</dd></div>)}</dl><p>No deployment or authorization action is available in this gallery.</p></Dialog.Popup></Dialog.Portal></Dialog.Root>
  </>;
}

export function Gallery() { return <ThemeProvider><GalleryContent /></ThemeProvider>; }
