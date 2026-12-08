# Sidebar shell pattern (Vue 3)

Reference for step 3 of the `saas-redesign` skill. Adapt names, routes and i18n keys to the target app. Move existing markup and handlers; do not rewrite their logic.

## App shell (`App.vue`)

```vue
<template>
  <div class="app-shell">
    <AppSidebar :open="sidebarOpen" @close="sidebarOpen = false">
      <!-- Existing controls move here unchanged (language switcher, profile menu). -->
      <template #footer>
        <LanguageSwitcher />
        <ProfileMenu @show-profile-details="..." @show-tasks="..." />
      </template>
    </AppSidebar>

    <div class="app-main">
      <header class="app-topbar">
        <button class="menu-button" aria-label="Open navigation" @click="sidebarOpen = true">
          <!-- inline SVG menu icon -->
        </button>
        <!-- Global filter bar or page-level actions go here. -->
      </header>
      <main class="app-content"><router-view /></main>
    </div>
  </div>
</template>

<style>
.app-shell { display: flex; min-height: 100vh; background: var(--color-bg); font-family: var(--font-sans); color: var(--color-text); }
.app-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.app-topbar { display: flex; align-items: center; gap: var(--space-4); padding: var(--space-3) var(--space-6); background: var(--color-surface); border-bottom: 1px solid var(--color-border); }
.app-content { flex: 1; padding: var(--space-6); max-width: var(--content-max-width); width: 100%; margin: 0 auto; }
.menu-button { display: none; }

@media (max-width: 900px) {
  .menu-button { display: inline-flex; }
  .app-content { padding: var(--space-4); }
}
</style>
```

`min-width: 0` on `.app-main` stops wide tables and SVG charts from stretching the page.

## Sidebar component (`AppSidebar.vue`)

```vue
<template>
  <aside class="sidebar" :class="{ open }">
    <div class="sidebar-brand"><slot name="brand">App name</slot></div>

    <nav class="sidebar-nav" aria-label="Main">
      <router-link v-for="item in items" :key="item.to" :to="item.to" class="nav-item" @click="$emit('close')">
        <span class="nav-icon" aria-hidden="true"><!-- inline SVG --></span>
        <span class="nav-label">{{ item.label }}</span>
      </router-link>
    </nav>

    <div class="sidebar-footer"><slot name="footer" /></div>
  </aside>
  <div v-if="open" class="sidebar-backdrop" @click="$emit('close')"></div>
</template>

<style scoped>
.sidebar { width: var(--sidebar-width); flex-shrink: 0; position: sticky; top: 0; height: 100vh; display: flex; flex-direction: column; background: var(--color-surface); border-right: 1px solid var(--color-border); }
.sidebar-brand { padding: var(--space-4) var(--space-6); font-size: var(--text-lg); font-weight: 600; border-bottom: 1px solid var(--color-border); }
.sidebar-nav { flex: 1; overflow-y: auto; padding: var(--space-3); display: flex; flex-direction: column; gap: var(--space-1); }
.nav-item { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2) var(--space-3); border-radius: var(--radius-md); color: var(--color-text-muted); font-size: var(--text-base); text-decoration: none; }
.nav-item:hover { background: var(--slate-100); color: var(--color-text); }
.nav-item.router-link-exact-active { background: var(--color-accent-soft); color: var(--color-accent); font-weight: 600; }
.nav-item:focus-visible { outline: none; box-shadow: var(--focus-ring); }
.nav-icon { width: 20px; height: 20px; flex-shrink: 0; }
.sidebar-footer { padding: var(--space-3); border-top: 1px solid var(--color-border); display: flex; flex-direction: column; gap: var(--space-2); }

@media (max-width: 900px) {
  .sidebar { position: fixed; z-index: 40; transform: translateX(-100%); transition: transform 0.2s ease; box-shadow: var(--shadow-lg); }
  .sidebar.open { transform: translateX(0); }
  .sidebar-backdrop { position: fixed; inset: 0; z-index: 30; background: rgba(15, 23, 42, 0.4); }
}
</style>
```

Notes:
- Use `router-link-exact-active` for `/` so the home item does not stay highlighted on every route.
- Nav items come from the existing router routes and the existing i18n keys; keep the same labels and order.
- Popover menus (profile, language) that previously opened downward from the top bar must open upward or sideways from the sidebar footer. Check their positioning CSS.
- Icons are inline SVG with `aria-hidden="true"`. No emoji, no new icon library unless the user asks.
