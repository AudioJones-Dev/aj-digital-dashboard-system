# AJDS validation report

## Hosted verification update

GitHub Actions [PR run 46734354607](https://github.com/AudioJones-Dev/aj-digital-dashboard-system/actions/runs/46734354607) passed the Windows web job (5 token tests, production build and 9 browser tests) and the Ubuntu Rune job (adapter compilation and 1 theme-loading test) at revision 38b7dd6. This provides hosted compilation evidence; native window/GPU rendering and desktop accessibility remain unverified. The local-only observations below describe the original authoring environment, not the later hosted result.

The access-recovery correction adds 3 rendered-layout regression tests with synthetic Clerk identities: denied gallery access retains the actual account/navigation chrome, an authorized gallery remains isolated, and the authorized hub keeps its controls. These exercise the real layout/chrome modules; they are not a live Clerk sign-in test.

Observed 2026-12-01. Local Windows, Node 26.13.0, Next.js 14.2.35, React 18.3.1, Playwright 1.65.1 / Chromium 159. Screens contain labeled synthetic data only.

- Production Next.js build passes; original hub/project routes still build.
- Five token tests cover valid schema, malformed colors/types, unit ambiguity, malformed shadows, easing coordinates and generated/contrast/native parity.
- 107 typed tokens produce six synchronized artifacts. All 30 intended semantic text/control contrast pairs pass their AA thresholds. Exact measured ratios are in VALIDATION.generated.json. Decorative rules and raw muted/status primitives are not universally contrast-approved.
- Nine browser cases cover both appearances, automated WCAG A/AA checks, persisted appearance, table filters/empty/clear/density, evidence inspector/Escape/focus restoration, keyboard search/destination focus, simulated playback/nav/feedback/release example, mobile overflow/reduced motion and incumbent hub navigation.
- Windows visual baselines are established under tests/browser/gallery.spec.ts-snapshots. Initial creation is not historical regression evidence; a later non-update run verifies them.
- Impeccable first-viewport gates pass at 1440x900 and 390x844; mechanical detector returned no findings. Explicit canonical font/world pins were preserved.
- Targeted EGM Stage 5 identified a token unit/shadow validation gap. Schema and generator were corrected; the reviewer marked that finding resolved by source inspection. Its easing-coordinate nit was subsequently fixed and tested. No full EGM pipeline is claimed.
- Independent Impeccable finish review identified contract, redundant heading labels, keyboard destination focus, numbering and external-link glyph fixes. The reviewer scored all five resolved and returned ship for those fixes; that verdict does not certify the entire ecosystem or native build.

## Native and adoption limits

Rune API source was inspected at the pinned revision. Generated web/mobile/Rune colors match exactly. Native Rust compilation, GPU rendering, font resolution, OS accessibility, platform controls and PHŌNĒ audio integration are NOT RUN. Rust/Cargo are unavailable locally; no toolchain was silently installed. Prepared hosted CI has not run, and local source checks do not imply native or production readiness.

Base UI, Sonner, cmdk and Number Flow are locked dependencies. Source packages remain private/local and require bundler transpilation. Consumer examples do not establish live AgentOps custody, real ATLAS integration or actual playback. Existing authentication/configuration is unchanged. Other production repositories were not migrated by the AJDS slice.

## Views

- [Dark](screenshots/ajds-dark.png)
- [Light](screenshots/ajds-light.png)
- [Mobile light](screenshots/ajds-mobile-light.png)
- [Evidence inspector](screenshots/ajds-inspector-dark.png)
