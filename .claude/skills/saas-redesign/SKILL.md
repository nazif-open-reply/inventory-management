---
name: saas-redesign
description: Redesign a Vue 3 application's UI into a modern SaaS-style interface with a vertical left sidebar instead of a top nav bar, shared design tokens, consistent spacing, and a polished professional look. Use when asked to redesign the UI, add sidebar navigation, replace the top nav, or give a Vue app a modern SaaS look.
---

# SaaS UI Redesign (Vue 3)

Turns a Vue 3 app with a top navigation bar into a SaaS-style layout: fixed left sidebar, a content column, and one shared set of design tokens. This is a visual change only. Do not change behavior, props, routes, API calls or data flow.

Supporting files in this skill folder:
- `tokens.css`: design tokens to copy into the app.
- `reference/sidebar-layout.md`: app shell and sidebar component pattern, with code.

## Ground rules
- Behavior stays identical. Move markup and restyle; never rewrite logic.
- Keep every existing route, i18n key, emitted event and modal hookup.
- Respect the app's existing design system. If the project documents a palette or rules (for example in `CLAUDE.md`), reuse those values in `tokens.css` and follow its rules, such as "no emojis in UI".
- No new dependencies unless the user asks. Icons are inline SVG.
- If the project has a `vue-expert` subagent or a rule about delegating `.vue` work, delegate creating and substantially editing `.vue` files to it, and run `code-reviewer` afterwards when available.
- Do not commit anything unless asked.

## Workflow

### 1. Audit (read-only)
Find and summarize before editing:
- Root layout (`App.vue`): where the top nav, filter bars, profile and language controls sit.
- Router routes and nav labels, and which i18n keys supply them.
- Style situation: global vs `<style scoped>`, and how many hard-coded colors, px spacings, radii and font sizes exist per file.
- Shared widgets and modals that will need restyling.
- Popovers anchored to the top bar (they must be repositioned).

Show the user a short summary and the files you intend to touch.

### 2. Design tokens
- Copy `tokens.css` into the app (for example `src/styles/tokens.css`) and import it once in the entry file (`main.js`).
- Replace the sample colors with the app's existing palette if it has one.
- Rule from here on: components use `var(--space-*)`, `var(--radius-*)`, `var(--color-*)`, `var(--text-*)`. No new raw hex values and no ad-hoc px spacing outside the 4px scale.

### 3. Shell: sidebar + content column
Follow `reference/sidebar-layout.md`.
- `AppSidebar.vue`: brand at top, nav list in the middle, profile and language controls at the bottom.
- `App.vue`: sidebar on the left, then a content column holding a slim top bar (global filters or page actions) and `<router-view />`.
- Remove the old top nav entirely, including its CSS.
- Active item uses the router's exact-active class. Home must not stay highlighted on other routes.
- Below 900px the sidebar becomes an off-canvas drawer opened by a menu button, with a backdrop.

### 4. Restyle pass
Go view by view, then component by component (modals last):
- Page layout: consistent page padding, section gaps of `--space-6`, card padding of `--space-4` or `--space-6`.
- Cards: white surface, 1px `--color-border`, `--radius-lg`, `--shadow-sm`.
- Tables: consistent cell padding, muted uppercase header, subtle row hover, right-aligned numbers.
- Buttons and inputs: one height scale, `--radius-md`, visible `:focus-visible` ring.
- Status colors only from the semantic tokens.
- Modals: `--radius-lg`, `--shadow-lg`, consistent header, body and footer padding.
- Charts (SVG): take colors from tokens, leave data logic alone.

Work in small passes so each can be reviewed. Never mix a visual change with a logic change in the same edit.

### 5. Verify
- `npm run build` succeeds.
- Start the dev server and check every route at desktop width and at about 800px, using the available browser tooling (for example Playwright MCP).
- Confirm: sidebar on the left, correct active state, no top nav left, no console errors, filters, modals, profile menu and language switching all still work, no horizontal page scroll.
- Grep for leftover raw hex colors and off-scale px values in touched files and fix or justify them.
- Check keyboard focus order and text contrast (4.5:1 for body text).

### 6. Report
Summarize what changed, list files touched, and call out anything you deliberately left alone (for example third-party widgets) or that needs a product decision.

## Accessibility checklist
- Sidebar is a `<nav aria-label="Main">`; icon-only buttons have `aria-label`.
- Decorative icons have `aria-hidden="true"`.
- Focus is visible on every interactive element.
- Drawer closes on route change and on backdrop click.
