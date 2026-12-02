# Source review and adoption decisions

Initial references were inspected on 2026-12-01. The design-operations follow-up below refreshes specific decisions. Metadata is a point-in-time observation, not a quality/safety guarantee. Exact installed package versions are locked in package-lock.json.

| Source | Decision and reason |
|---|---|
| [Base UI](https://github.com/mui/base-ui) / @base-ui/react 1.9.0 | Adopt for accessible unstyled dialog/popover behavior; preserve AJDS styling |
| [Radix Themes](https://www.radix-ui.com/themes/docs/overview/getting-started) | Evaluate as a pre-styled reference; avoid layering its identity/token system over AJDS |
| [Sonner](https://github.com/emilkowalski/sonner) 2.0.8 | Adopt unstyled local feedback with semantic AJDS variables |
| [Vaul](https://github.com/emilkowalski/vaul) | Do not add for new work: upstream README explicitly marks it unmaintained. Prefer the existing Base UI Drawer when gesture/snap behavior is needed |
| [cmdk](https://github.com/dip/cmdk) 1.1.1 | Adopt for keyboard navigation/search; search/list behavior is hosted by the existing Base UI dialog owner |
| [Number Flow](https://github.com/barvian/number-flow) 0.6.2 | Adopt for a meaningful filtered count; reduced motion disables animation |
| [Emil's skills](https://github.com/emilkowalski/skills) | Follow-up inventory found 19 of 20 upstream skill names already installed locally. Reuse them; no global overwrite. Presence does not prove current upstream contents |
| [Beautiful UI](https://www.beautifului.dev/) | Review approval/records/navigation patterns; no source copied and no license inferred from website access |
| [ShitUI](https://github.com/Codewithswappy/ShitUI) | Research only. Direct LICENSE inspection now establishes MIT plus Commons Clause and attribution conditions; keep out of shared AJDS component redistribution |
| [Magic UI](https://github.com/magicuidesign/magicui) | Research only; decorative effects are outside doctrine even where source license permits reuse |
| [Aceternity](https://github.com/aceternity) | Organization/profile reference, not a specific licensed component artifact; no automatic install |
| [21st](https://github.com/21st-dev) | Organization reference; individual component license/dependency review required before future reuse |
| [Rune](https://github.com/anomalyco/rune/tree/73a372dd63b81b3a5f06264f066bd3d06ba4afd7) | Requested dev clone retained locally under ignored .references/rune; exact API revision pinned for theme prototype |
| [Hex](https://github.com/anomalyco/hex), [OpenCode](https://github.com/anomalyco/opencode) | Native product/framework references; neither brand palette adopted |
| [DTCG format](https://www.designtokens.org/tr/2025.10/format/) | Use typed portable subset with explicit local schema; not a claim of complete standard certification |

## Design-operations follow-up

`motion@14.14.0` (MIT) and `animejs@5.0.0` (MIT) are installed as exact direct
dependencies in the isolated design-operations branch. They are available for
future implementation, not imported into existing routes or rolled into a live
consumer. See [toolkit review, usage rules and platform decisions](DESIGN_OPERATIONS.md)
and [version/skill observation record](DESIGN_TOOLKIT_LOCK.json). The existing
Next.js/tooling audit findings remain unresolved; this installation is not a
production security clearance.

## Brand evidence

Both local and current GitHub Audio Jones DESIGN.md match blob 3c1e7e09f85665b28808b4c70ce0ee33d15ebaea. The file is copied verbatim here for provenance and portability. globals.css confirms signal yellow and Syne/DM typography. Older design-principles and drift-audit files still specify orange and older typography; do not propagate those rules. Reconcile them in the owning repository under separate authorization.

Canva list access confirmed historical kits including Audio Jones and We Are AJ Digital kAGmUWRHEd0. The supplied /d/ short design links/IDs were rejected by Canva read-design validation; subsequent title search resolved accessible design metadata for Aj brand board (DAHJlhl3yhE) and AJ DIGITAL FONTS (DAHGCcroxn4), but returned no extractable design text. No current brand approval was inferred. No brand assets were downloaded, replaced, traced or approved by inference. Canonical production doctrine governs the current slice.
