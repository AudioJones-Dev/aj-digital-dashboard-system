# AJDS design operations toolkit

Reviewed December 1, 2026 (America/New_York). This toolkit lives in AJDS, on
`codex/ajds-design-operations`, based on merged main revision `45cfa9f`.
The live AgentOps dashboard, launcher, runtime controls and authentication are
outside this installation. No library is automatically rolled into a consumer.

## Installed foundation

Base UI, Sonner, cmdk and Number Flow already exist in AJDS. Keep their current
owners: Base UI for dialog/popover behavior, Sonner for local feedback, cmdk for
command search inside the Base UI dialog, and Number Flow for meaningful counts.
The versions remain in `package-lock.json`; this task adds only `motion@14.14.0`
and `animejs@5.0.0`, as exact direct dependencies. The existing React 18.3.1 and
Next.js 14 host remain in place.

- [Motion](https://github.com/motiondivision/motion): default for layout,
  enter/exit, springs and gestures. Library license is MIT. Paid Motion products
  are separate; none is purchased or installed here.
- [Anime.js](https://github.com/juliangarnier/anime): optional custom SVG and
  coordinated graphic sequences. MIT. Avoid running it and Motion on the same
  DOM properties. It is available, not imported into existing routes.
- [Base UI Drawer](https://base-ui.com/react/components/drawer): use the existing
  primitive system for new gesture-driven drawers; a positioned Dialog suffices
  when swipe/snap behavior is unnecessary.

Installation uses the npm registry with lifecycle scripts disabled. New libraries
are not yet exposed through the shared React package or added to production UI.
The toolkit smoke command verifies imports, React server rendering and Anime's
JavaScript animation endpoint/revert; it does not claim browser motion validation.

## Sources reviewed without automatic installation

| Source | Decision |
| --- | --- |
| [Radix Themes](https://www.radix-ui.com/themes/docs/overview/getting-started) | Pre-styled alternative. Keep AJDS tokens and Base UI ownership; adding another theme system would duplicate that responsibility. |
| [Vaul](https://raw.githubusercontent.com/emilkowalski/vaul/main/README.md) | Upstream explicitly says unmaintained. Do not add it for new work; use Base UI Drawer. |
| [Beautiful UI](https://www.beautifului.dev/) | Reference for approval, record, task and navigation patterns. No reusable-code license established by the reviewed page; no code copied. |
| [ShitUI license](https://raw.githubusercontent.com/Codewithswappy/ShitUI/main/LICENSE) | MIT plus Commons Clause and attribution conditions. Keep out of shared AJDS code; do not assume permission to redistribute components as a component library. Ordinary app use and reuse in AJDS are different decisions. |
| [Magic UI](https://github.com/magicuidesign/magicui) | MIT repository of copy/paste components. Review individual components for accessibility, tokens, dependencies and motion cost when an actual requirement exists; no blanket registry import. |
| [Aceternity](https://github.com/aceternity) | Organization profile, not one installable artifact. Select a specific component/repository and inspect its license and dependencies before adoption. No account, paid plan or API key configured. |
| [21st](https://github.com/21st-dev) | Organization and component discovery service. Review the exact component and license; no blanket license assumed and no MCP or external agent access added. |
| [Flutter Animate](https://github.com/gskinner/flutter_animate) and [Lottie Flutter](https://github.com/xvrh/lottie-flutter) | Flutter/Dart tools, not dependencies for this React web host. Defer until there is an actual Flutter consumer. |
| [Reanimated](https://github.com/software-mansion/react-native-reanimated) | React Native-specific. Defer until there is a React Native consumer; do not install into Next.js. |
| [Motion Canvas](https://github.com/motion-canvas/motion-canvas) | Authored explainers belong in a separate authoring project when needed; not a general UI animation dependency. |
| [Rive Flutter](https://rive.app/docs/runtimes/flutter/flutter) | Interactive artwork option for a matching consumer. Runtime choice does not establish editor costs or artwork rights. No runtime or authoring subscription installed. |

## Agent skills

The upstream [Emil skills](https://github.com/emilkowalski/skills) tree at
`cdc447ac47ade70daa931b5134a56f9ba0b26e95` lists 20 skills. Local inspection found
19 installed by name across `.agents/skills` and `.codex/skills`, including
`pick-ui-library`, `animate`, `choreograph`, `gestures`, `animation-performance`,
`review-animations`, `break-ui` and `emil-design-eng`. `write-swift` is absent and
outside this React installation. This is a presence inventory, not a claim that
installed contents match that upstream commit. No skills or global instructions
were overwritten. The system skill installer is available for a future needed
skill; do not reinstall a whole bundle over existing local work.

Use `pick-ui-library` before choosing a component dependency, `animate` for a
specific transition, `choreograph` for coordinated sequences, and `gestures` when
input drives movement. Use `review-animations` and `break-ui` to validate actual
implemented behavior. Installed skills are guidance, not evidence of review.

## Motion rules for future components

1. Start with semantic HTML and the existing AJDS component/token authority.
   Simple hover/fade feedback can remain CSS.
2. Animate only to explain state or preserve spatial context. Avoid repeated
   entrance animation, fake progress, perpetual beacon loops and delayed input.
3. With Motion use `MotionConfig reducedMotion="user"`. That setting disables
   transform/layout motion, not every opacity/color animation; use a zero-duration
   fallback too when the experience needs complete motion removal.
4. With Anime use DOM refs scoped to the component, create/cancel/revert scoped
   animation in React effects, and handle `prefers-reduced-motion` changes at
   runtime. Do not animate on the server or leave work running after unmount.
5. Retain keyboard focus, accessible names, readable static values and disabled
   action semantics. Both light and dark appearances must use semantic AJDS
   variables. The Watchtower artwork is a separate brand asset, not a token reset.

## Detailed implementation plan and verification

Phase 1: preserve merged main and create the isolated worktree. Modify only
`package.json`, `package-lock.json`, `README.md`, `docs/SOURCE_DECISIONS.md`, add
`docs/DESIGN_OPERATIONS.md`, `docs/DESIGN_TOOLKIT_LOCK.json` and
`scripts/check-design-toolkit.mjs`. The publication follow-up also wires that
check into `.github/workflows/design-system.yml`. Do not change authentication, tokens, runtime
controls or consumer source. Adding `design:toolkit` to npm scripts makes the
installed package check repeatable without installing CLIs globally.

Phase 2: smoke-check the exact direct versions, Motion's React SSR boundary, and
Anime's non-autoplay JavaScript endpoint and revert. Run `npm run typecheck`,
`npm run tokens:check`, `npm run design:validate`, the existing Node tests and
`npm run build`. Existing browser tests cover the unchanged gallery; they do not
establish browser quality for future Motion/Anime components. Rebuild before
running them against the isolated worktree.

Phase 3: inventory the original and modified lockfiles with `npm audit
--package-lock-only`. Both report the same seven affected package names:
baseline-browser-mapping, browserslist, nanoid, next, postcss,
postcss-selector-parser and source-map-js. No additional affected package name
was introduced by these additions. This is not a clean vulnerability audit:
the existing Next.js finding is critical. The audit proposes a major Next.js
upgrade; plan that migration separately rather than running `npm audit fix
--force`. Do not publish this host as production-ready on the strength of the
toolkit install. Repeat audits when upgrading dependencies.

Rollback: restore the changed tracked files and remove only these task-created
files in this isolated branch, or discard the worktree after preserving needed
work. No global install, database migration or deployed consumer rollback is
required. Do not discard unrelated changes. The publication follow-up authorizes
commit, push, pull request creation and CI fixes. Merge and deployment remain
outside scope, and the live AgentOps dashboard stays unchanged.

## Recommended next tasks (not authorization)

1. Upgrade the existing Next.js/tooling stack in a separate change, to resolve
   the critical baseline dependency finding before public deployment.
2. Build one meaningful state transition in the AJDS gallery, with a static
   reduced-motion equivalent and light/dark keyboard tests.
3. Add a shared Base UI Drawer wrapper only when a consumer needs swipe/snap
   behavior, preserving one owner for focus and dismissal.
4. Prototype a finite Watchtower readiness animation using actual readiness
   state; preserve static/quiet failure and reduced-motion behavior.
5. Audit one candidate Magic UI or discovery-site component against AJDS, to
   establish a repeatable component intake and license record.
