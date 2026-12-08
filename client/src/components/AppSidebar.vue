<template>
  <aside id="app-sidebar" class="sidebar" :class="{ open, collapsed }">
    <div class="sidebar-brand">
      <!-- Monogram only shows in the icon rail (CSS); decorative, the full name stays in the title -->
      <span class="brand-monogram" aria-hidden="true" :title="t('nav.companyName')">{{ monogram }}</span>
      <div class="brand-text">
        <span class="brand-name">{{ t('nav.companyName') }}</span>
        <span class="brand-subtitle">{{ t('nav.subtitle') }}</span>
      </div>
    </div>

    <nav class="sidebar-nav" aria-label="Main">
      <router-link
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        class="nav-item"
        :title="collapsed ? item.label : undefined"
        @click="$emit('close')"
      >
        <svg class="nav-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path v-for="d in item.icon" :key="d" :d="d" />
        </svg>
        <span class="nav-label">{{ item.label }}</span>
      </router-link>
    </nav>

    <!-- Desktop-only rail toggle (hidden in the drawer, which is always full width) -->
    <div class="sidebar-toggle-row">
      <button
        class="sidebar-toggle"
        type="button"
        :aria-label="label"
        :title="label"
        aria-controls="app-sidebar"
        :aria-expanded="!collapsed"
        @click="toggle"
      >
        <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 4.5h14v11H3z" />
          <path d="M7.5 4.5v11" />
          <!-- Arrow points toward the direction the panel will move; mirrored via CSS when collapsed -->
          <path class="toggle-arrow" d="M13 8l-2 2 2 2" />
        </svg>
      </button>
    </div>

    <!-- Footer holds LanguageSwitcher + ProfileMenu; their popovers open upward (see their CSS) -->
    <div class="sidebar-footer"><slot name="footer" /></div>
  </aside>
  <div v-if="open" class="sidebar-backdrop" @click="$emit('close')"></div>
</template>

<script setup>
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from '../composables/useI18n'
import { useSidebar } from '../composables/useSidebar'

defineProps({ open: { type: Boolean, default: false } })
const emit = defineEmits(['close'])

// Close the drawer on any route change (also covers non-click navigation)
const route = useRoute()
watch(() => route.path, () => emit('close'))

const { t } = useI18n()
const { collapsed, toggle } = useSidebar()

const label = computed(() => (collapsed.value ? t('nav.expandSidebar') : t('nav.collapseSidebar')))
// First letter of the (translated) company name for the rail brand
const monogram = computed(() => Array.from(t('nav.companyName'))[0] || '')

// Same 6 routes, order and i18n keys as the old top nav. Reports label was
// hard-coded in the old nav and is intentionally kept as is. Icons are 20x20 path data.
const items = computed(() => [
  { to: '/', label: t('nav.overview'), icon: ['M3 9.5L10 3l7 6.5', 'M5 8.5V16h10V8.5', 'M8.5 16v-4.5h3V16'] },
  { to: '/inventory', label: t('nav.inventory'), icon: ['M3 6.5L10 3l7 3.5v7L10 17l-7-3.5z', 'M3 6.5l7 3.5 7-3.5', 'M10 10v7'] },
  { to: '/orders', label: t('nav.orders'), icon: ['M5 3h10v14H5z', 'M8 7h4', 'M8 10h4', 'M8 13h2'] },
  { to: '/spending', label: t('nav.finance'), icon: ['M2.5 6h15v10h-15z', 'M2.5 9.5h15', 'M5 13h3'] },
  { to: '/demand', label: t('nav.demandForecast'), icon: ['M3 16.5h14', 'M3 13l4.5-4.5 3 3L17 5', 'M13 5h4v4'] },
  { to: '/reports', label: 'Reports', icon: ['M4 17V9', 'M8.5 17V4', 'M13 17v-6', 'M17 17H3'] }
])
</script>

<style scoped>
.sidebar {
  width: var(--sidebar-width);
  flex-shrink: 0;
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--color-surface);
  border-right: 1px solid var(--color-border);
  /* Width animates between rail and full; reduced-motion override below */
  transition: width 0.2s ease;
  /* No overflow on the sidebar itself: footer popovers must not be clipped.
     Only the nav list scrolls (see .sidebar-nav). */
}

.brand-monogram,
.sidebar-toggle-row {
  display: none;
}

.brand-text {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.sidebar-brand {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-4) var(--space-6);
  border-bottom: 1px solid var(--color-border);
}

.brand-name {
  font-size: var(--text-lg);
  font-weight: 700;
  color: var(--color-text);
  letter-spacing: -0.025em;
}

.brand-subtitle {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.sidebar-nav {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-3);
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.nav-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  color: var(--color-text-muted);
  font-size: var(--text-base);
  font-weight: 500;
  text-decoration: none;
  transition: background 0.15s ease, color 0.15s ease;
}

.nav-item:hover {
  background: var(--slate-100);
  color: var(--color-text);
}

/* Exact-active so "/" is not highlighted on every other route */
.nav-item.router-link-exact-active {
  background: var(--color-accent-soft);
  color: var(--color-accent);
  font-weight: 600;
}

.nav-item:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
}

.nav-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.sidebar-footer {
  padding: var(--space-3);
  border-top: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

/* Rail + toggle only above the drawer breakpoint (901px, the complement of the
   max-width: 900px drawer rules below) so the drawer never gets the icon rail. */
@media (min-width: 901px) {
  .sidebar-toggle-row {
    display: flex;
    justify-content: flex-end;
    padding: 0 var(--space-3) var(--space-2);
  }

  .sidebar-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    color: var(--color-text-muted);
    cursor: pointer;
  }

  .sidebar-toggle:hover {
    background: var(--slate-100);
    color: var(--color-text);
  }

  .sidebar-toggle:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
  }

  .sidebar.collapsed .toggle-arrow {
    transform: scaleX(-1);
    transform-origin: 10px 10px; /* mirror around the icon centre */
  }

  .sidebar.collapsed {
    width: var(--sidebar-width-collapsed);
  }

  /* nowrap + hidden keeps text from re-wrapping while the width animates */
  .sidebar-brand,
  .nav-item {
    overflow: hidden;
    white-space: nowrap;
  }

  .sidebar.collapsed .sidebar-brand {
    align-items: center;
    padding: var(--space-4) var(--space-2);
  }

  .sidebar.collapsed .brand-text {
    display: none;
  }

  .sidebar.collapsed .brand-monogram {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: var(--radius-md);
    background: var(--color-accent);
    color: var(--color-surface);
    font-size: var(--text-lg);
    font-weight: 700;
  }

  .sidebar.collapsed .sidebar-toggle-row {
    justify-content: center;
  }

  .sidebar.collapsed .nav-item {
    justify-content: center;
    padding: var(--space-2);
  }

  /* Visually hidden (not display:none) so each control keeps its accessible name */
  .sidebar.collapsed .nav-label,
  .sidebar.collapsed .sidebar-footer :deep(.language-label),
  .sidebar.collapsed .sidebar-footer :deep(.profile-name) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .sidebar.collapsed .sidebar-footer {
    padding: var(--space-2);
    align-items: center;
  }

  /* Footer controls shrink to icon/avatar only. Child components are slotted, so :deep
     reaches their classes without changing them (their default look stays untouched). */
  .sidebar.collapsed .sidebar-footer :deep(.language-button),
  .sidebar.collapsed .sidebar-footer :deep(.profile-button) {
    justify-content: center;
    padding: var(--space-1);
  }

  .sidebar.collapsed .sidebar-footer :deep(.language-button) {
    width: 40px;
    height: 40px;
  }

  .sidebar.collapsed .sidebar-footer :deep(.chevron) {
    display: none;
  }

  /* Popovers open to the RIGHT of the rail, bottom-aligned so they grow upward and stay
     on-screen. The sidebar has no overflow set, so nothing clips them. */
  .sidebar.collapsed .sidebar-footer :deep(.dropdown-menu) {
    bottom: 0;
    left: calc(100% + var(--space-2));
    right: auto;
    width: max-content;
    min-width: 200px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sidebar {
    transition: none;
  }
}

@media (max-width: 900px) {
  /* Off-canvas drawer; z-index above the topbar, backdrop sits just below it */
  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 40;
    transform: translateX(-100%);
    transition: transform 0.2s ease;
  }

  .sidebar.open {
    transform: translateX(0);
    /* Shadow only while open; otherwise it bleeds onto the screen edge when the drawer is off-canvas */
    box-shadow: var(--shadow-lg);
  }

  .sidebar-backdrop {
    position: fixed;
    inset: 0;
    z-index: 30;
    background: rgba(15, 23, 42, 0.4);
  }
}
</style>
