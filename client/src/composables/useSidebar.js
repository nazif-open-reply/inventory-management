import { ref, computed, getCurrentInstance, onMounted, onBeforeUnmount } from 'vue'

// Shared sidebar rail state (singleton pattern, like useFilters)
const STORAGE_KEY = 'sidebar-collapsed'

// localStorage can throw (private mode, blocked storage), so every access is guarded
const readStored = () => {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === 'true' ? true : v === 'false' ? false : null
  } catch {
    return null
  }
}

// null = user never toggled, so the viewport decides; true/false = manual choice wins
const manual = ref(readStored())
// True between 900px and 1200px: the auto-collapsed band
const narrowDesktop = ref(false)

const collapsed = computed(() => (manual.value !== null ? manual.value : narrowDesktop.value))

const toggle = () => {
  manual.value = !collapsed.value
  try {
    localStorage.setItem(STORAGE_KEY, String(manual.value))
  } catch {
    // Persistence is best effort; the in-memory choice still applies
  }
}

let mql = null
let listeners = 0
const onChange = (e) => { narrowDesktop.value = e.matches }

// Ref-counted so the single shared listener is removed with the last consumer
const attach = () => {
  if (listeners++ > 0 || typeof window === 'undefined' || !window.matchMedia) return
  mql = window.matchMedia('(min-width: 900px) and (max-width: 1199.98px)')
  narrowDesktop.value = mql.matches
  mql.addEventListener('change', onChange)
}
const detach = () => {
  if (--listeners > 0 || !mql) return
  mql.removeEventListener('change', onChange)
  mql = null
}

export function useSidebar() {
  if (getCurrentInstance()) {
    onMounted(attach)
    onBeforeUnmount(detach)
  }
  return { collapsed, toggle }
}
