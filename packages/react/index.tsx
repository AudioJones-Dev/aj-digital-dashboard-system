"use client";

import { createContext, useContext, useEffect, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Popover } from "@base-ui/react/popover";
import { Toaster } from "sonner";

type Appearance = "dark" | "light";
const ThemeContext = createContext<{ theme: Appearance; setTheme: (theme: Appearance) => void }>({ theme: "dark", setTheme: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, update] = useState<Appearance>("dark");
  useEffect(() => {
    try { if (localStorage.getItem("ajds-appearance") === "light") update("light"); } catch { /* Storage can be disabled. */ }
    return () => { delete document.documentElement.dataset.ajdsTheme; };
  }, []);
  useEffect(() => { document.documentElement.dataset.ajdsTheme = theme; }, [theme]);
  function setTheme(value: Appearance) { update(value); try { localStorage.setItem("ajds-appearance", value); } catch { /* Theme still works without persistence. */ } }
  return <ThemeContext.Provider value={{ theme, setTheme }}><div className="ajds" data-theme={theme}>{children}<Toaster theme={theme} position="bottom-right" toastOptions={{ unstyled: true, classNames: { toast: "aj-toast", title: "aj-toast-title", description: "aj-toast-description", closeButton: "aj-toast-close" } }} closeButton /></div></ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

export function Button({ variant = "secondary", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  return <button type="button" className={`aj-button aj-button-${variant} ${className}`} {...props} />;
}
export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`aj-input ${className}`} {...props} />;
}
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`aj-card ${className}`}>{children}</div>;
}
export function Status({ tone = "neutral", children }: { tone?: "success" | "warning" | "critical" | "neutral"; children: ReactNode }) {
  return <span className="aj-status" data-tone={tone}><span className="aj-status-mark" aria-hidden="true" />{children}</span>;
}
export function Inspector({ trigger, title, children }: { trigger: string; title: string; children: ReactNode }) {
  return <Dialog.Root><Dialog.Trigger className="aj-button aj-button-secondary">{trigger}</Dialog.Trigger><Dialog.Portal><Dialog.Backdrop className="aj-overlay" /><Dialog.Popup className="aj-dialog"><div className="aj-dialog-heading"><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="aj-button aj-button-ghost" aria-label="Close inspector">Close</Dialog.Close></div><Dialog.Description className="aj-description">Synthetic component example. No live operational authority.</Dialog.Description>{children}</Dialog.Popup></Dialog.Portal></Dialog.Root>;
}
export function EvidencePopover() {
  return <Popover.Root><Popover.Trigger className="aj-button aj-button-ghost">Token provenance</Popover.Trigger><Popover.Portal><Popover.Positioner sideOffset={8}><Popover.Popup className="aj-popover"><Popover.Title>One canonical source</Popover.Title><Popover.Description>Generated from ajds.tokens.json, verified against Audio Jones DESIGN.md blob 3c1e7e09. Colors are not independent theme copies.</Popover.Description><Popover.Close className="aj-button aj-button-secondary">Understood</Popover.Close></Popover.Popup></Popover.Positioner></Popover.Portal></Popover.Root>;
}
export function Timeline({ events }: { events: { title: string; detail: string; time: string }[] }) {
  return <ol className="aj-timeline">{events.map((event, i) => <li key={`${event.title}-${i}`}><span className="aj-timeline-point" aria-hidden="true" /><div><strong>{event.title}</strong><p>{event.detail}</p></div><span className="aj-mono">{event.time}</span></li>)}</ol>;
}
export function ApprovalPanel({ onReview }: { onReview: () => void }) {
  return <Card className="aj-approval"><div><h3>Review evidence before release.</h3><p>A status indicator is not authorization. Bind the repository, revision, artifact and environment before granting a scoped action.</p><Status tone="warning">Awaiting review · synthetic</Status></div><Button onClick={onReview}>Inspect requirements</Button></Card>;
}
