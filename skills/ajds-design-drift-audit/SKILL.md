---
name: ajds-design-drift-audit
description: Validate AJDS-generated tokens and audit new AJ Digital UI against the pinned canonical doctrine, measured contrast and actual rendered behavior. Repository proposal; not globally installed.
version: 0.1.0
---

# AJDS design drift audit

Authority: AJDS canonical token/component standards. This package grants no write, publish, runtime or release authority. AgentOps may distribute a reviewed pinned package; ELENCHOS may independently execute verification. Existing policy and user authorization always govern.

1. Verify the canonical DESIGN.md source blob and current token provenance. Preserve user-approved client branding and explicit exceptions.
2. Run `npm run tokens:check` and `npm run design:validate` in the owning AJDS source. Never silently regenerate a drifted output merely to pass review.
3. Check new UI styles for unregistered colors, decorative gradients, glows, glass content cards, uncontrolled rounding and non-overlay shadows. Signal yellow marks the primary action/state; legacy orange rules are superseded by the verified design source.
4. Check Syne display, DM Sans body and DM Mono labels/data, canonical spacing/radii and documented compact-density extensions. Native controls remain available for conversion-critical paths.
5. Measure actual text/control contrast in both appearances. Status colors require text, not color-only meaning. Do not assume a canonical primitive is accessible in every pairing.
6. Render desktop/mobile, then exercise keyboard search, focus, dialogs, filters, empty/error/loading states, theme persistence and reduced motion. Source inspection is not visual evidence.
7. Verify generated CSS/TS/mobile/Rune parity. State whether native compilation, rendering, screen-reader and platform behavior were actually tested.
8. Report pass/fail/not-run with exact revision, scope, source, screenshots and limitations. Proposed UI examples do not prove live operational authority or production adoption. Stop before publication/deployment unless separately authorized.
