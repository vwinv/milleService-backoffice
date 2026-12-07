<template>
  <div
    class="min-h-screen"
    :class="isAdminLogin ? '' : 'bg-[#f3f3f3] text-slate-900'"
  >
    <template v-if="isAdminLogin">
      <NuxtPage />
    </template>

    <template v-else>
      <div class="min-h-screen bg-[#F5F6FA] font-[Poppins,system-ui,sans-serif] text-[#020B51]">
        <!-- Barre haute pleine largeur -->
        <header
          class="sticky top-0 z-30 flex h-[62px] items-center justify-between border-b border-[#E4E6F0] bg-white/95 px-5 backdrop-blur-[12px] sm:px-6"
        >
          <div class="flex items-center gap-3">
            <button
              type="button"
              class="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#020B51] hover:bg-[#F3F5FC] lg:hidden"
              aria-label="Ouvrir le menu"
              @click="mobileMenuOpen = true"
            >
              <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
            <img
              src="/images/logo/mille-services-logo-bleu.png"
              alt="1000 Services"
              class="h-[30px] w-auto object-contain"
            >
            <span class="hidden text-[13px] font-semibold text-[#5B6180] sm:inline">
              Dashboard de gestion
            </span>
          </div>
          <div class="flex items-center gap-2.5 sm:gap-3">
            <div
              class="inline-flex max-w-[min(100%,280px)] items-center gap-2.5 rounded-full bg-[#EEF1F8] py-1.5 pl-1.5 pr-3.5 sm:pr-4"
            >
              <span
                class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C8E8D8] text-[12px] font-bold text-[#020B51]"
              >
                {{ adminInitials }}
              </span>
              <div class="min-w-0">
                <p class="truncate text-[13px] font-bold leading-tight text-[#020B51]">
                  {{ adminDisplayName }}
                </p>
                <p class="truncate text-[11px] leading-tight text-[#7A8099]">
                  Administratrice · Mille Services
                </p>
              </div>
            </div>
            <button
              type="button"
              class="inline-flex h-10 items-center gap-2 rounded-full border border-[#E4E6F0] bg-white px-3.5 text-[13px] font-semibold text-[#020B51] transition hover:bg-[#F8F9FC] sm:px-4"
              @click="logoutAdmin"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" />
              </svg>
              <span class="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </header>

        <Teleport to="body">
          <div
            v-if="mobileMenuOpen"
            class="fixed inset-0 z-[70] bg-black/35 lg:hidden"
            @click="closeMobileMenu"
          />
          <aside
            class="fixed inset-y-0 left-0 z-[80] flex w-[280px] max-w-[88vw] flex-col border-r border-[#E8EBF5] bg-white px-3.5 py-5 shadow-2xl transition-transform duration-200 lg:hidden"
            :class="mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'"
          >
            <div class="mb-3 flex items-center justify-between px-1">
              <img
                src="/images/logo/mille-services-logo-bleu.png"
                alt="1000 Services"
                class="h-[38px] w-auto object-contain"
              >
              <button
                type="button"
                class="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
                aria-label="Fermer le menu"
                @click="closeMobileMenu"
              >
                <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <span class="mb-4 ml-1 inline-flex w-fit items-center gap-2 rounded-full border border-[#DDE3FF] bg-white px-3.5 py-[7px] text-[11px] font-semibold text-[#3448C5]">
              <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
              Administration
            </span>
            <div class="relative min-h-0 flex-1">
              <nav
                ref="mobileNavRef"
                class="flex h-full flex-col gap-2 overflow-y-auto px-1 pb-8 text-sm"
                @scroll="updateNavScrollHints"
              >
                <template v-for="item in navItems" :key="`m-${item.label}`">
                  <NuxtLink
                    :to="item.to"
                    class="flex min-h-11 items-center gap-3 rounded-full px-4 py-2.5 text-left transition"
                    :class="isNavActive(item)
                      ? 'bg-[#020B51] font-semibold text-white'
                      : 'font-medium text-[#020B51] hover:bg-[#F3F5FC]'"
                    @click="closeMobileMenu"
                  >
                    <span class="inline-flex h-[19px] w-[19px] shrink-0 items-center justify-center" v-html="item.icon" />
                    <span class="flex-1">{{ item.label }}</span>
                    <span
                      v-if="item.badge"
                      class="inline-flex min-h-6 min-w-6 items-center justify-center rounded-full bg-[#FFC000] px-[7px] text-[11px] font-bold text-[#020B51]"
                    >{{ item.badge }}</span>
                  </NuxtLink>
                </template>

                <NuxtLink
                  to="/admin/parametrages"
                  class="flex min-h-11 items-center gap-3 rounded-full px-4 py-2.5 text-left transition"
                  :class="isParametrages
                    ? 'bg-[#020B51] font-semibold text-white'
                    : 'font-medium text-[#020B51] hover:bg-[#F3F5FC]'"
                  @click="closeMobileMenu"
                >
                  <span class="inline-flex h-[19px] w-[19px] shrink-0 items-center justify-center" v-html="iconSettings" />
                  <span class="flex-1">Paramétrages</span>
                </NuxtLink>
              </nav>
              <div
                v-if="mobileNavCanScroll"
                class="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center bg-gradient-to-t from-white via-white/95 to-transparent pb-1 pt-8"
                aria-hidden="true"
              >
                <span class="inline-flex items-center gap-1 rounded-full bg-[#020B51] px-2.5 py-1 text-[10px] font-semibold text-white shadow-sm">
                  Faire défiler
                  <svg class="h-3 w-3 animate-bounce" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </span>
              </div>
            </div>

            <div class="mt-3 shrink-0 rounded-[22px] bg-[#EEF1F8] p-3.5">
              <div class="flex items-center gap-2.5">
                <span
                  class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C8E8D8] text-[12px] font-bold text-[#020B51]"
                >
                  {{ adminInitials }}
                </span>
                <div class="min-w-0">
                  <p class="truncate text-[13px] font-bold leading-tight text-[#020B51]">
                    {{ adminDisplayName }}
                  </p>
                  <p class="truncate text-[11px] leading-tight text-[#7A8099]">
                    Administratrice · Mille Services
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </Teleport>

        <div
          ref="dashboardExportRef"
          class="relative grid gap-[22px] px-5 pb-10 pt-5 lg:grid-cols-[270px_1fr] lg:px-[26px] lg:pl-5"
          style="min-height: calc(100vh - 62px)"
        >
          <aside
            class="hidden flex-col gap-1 overflow-hidden rounded-[30px] border border-[#E8EBF5] bg-white px-3.5 pb-3.5 pt-5 lg:sticky lg:top-[82px] lg:flex lg:h-[calc(100vh-102px)]"
          >
            <img
              src="/images/logo/mille-services-logo-bleu.png"
              alt="1000 Services"
              class="ml-2.5 h-[38px] w-auto shrink-0 self-start object-contain"
            >
            <span
              class="mb-[18px] ml-2 mt-2.5 inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-[#DDE3FF] bg-white px-3.5 py-[7px] text-[11px] font-semibold text-[#3448C5]"
            >
              <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
              Administration
            </span>

            <div class="relative min-h-0 flex-1">
              <nav
                ref="desktopNavRef"
                class="flex h-full flex-col gap-2 overflow-y-auto px-1 pb-8 text-sm"
                @scroll="updateNavScrollHints"
              >
                <template v-for="item in navItems" :key="item.label">
                  <NuxtLink
                    :to="item.to"
                    class="flex min-h-11 w-full items-center gap-3 rounded-full px-4 py-2.5 text-left transition-colors duration-150"
                    :class="isNavActive(item)
                      ? 'bg-[#020B51] font-semibold text-white'
                      : 'font-medium text-[#020B51] hover:bg-[#F3F5FC]'"
                  >
                    <span class="inline-flex h-[19px] w-[19px] shrink-0 items-center justify-center" v-html="item.icon" />
                    <span class="flex-1">{{ item.label }}</span>
                    <span
                      v-if="item.badge"
                      class="inline-flex min-h-6 min-w-6 items-center justify-center rounded-full bg-[#FFC000] px-[7px] text-[11px] font-bold text-[#020B51]"
                    >{{ item.badge }}</span>
                  </NuxtLink>
                </template>

                <NuxtLink
                  to="/admin/parametrages"
                  class="flex min-h-11 w-full items-center gap-3 rounded-full px-4 py-2.5 text-left transition-colors duration-150"
                  :class="isParametrages
                    ? 'bg-[#020B51] font-semibold text-white'
                    : 'font-medium text-[#020B51] hover:bg-[#F3F5FC]'"
                >
                  <span class="inline-flex h-[19px] w-[19px] shrink-0 items-center justify-center" v-html="iconSettings" />
                  <span class="flex-1">Paramétrages</span>
                </NuxtLink>
              </nav>
              <div
                v-if="desktopNavCanScroll"
                class="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center bg-gradient-to-t from-white via-white/95 to-transparent pb-1 pt-8"
                aria-hidden="true"
              >
                <span class="inline-flex items-center gap-1 rounded-full bg-[#020B51] px-2.5 py-1 text-[10px] font-semibold text-white shadow-sm">
                  Faire défiler
                  <svg class="h-3 w-3 animate-bounce" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </span>
              </div>
            </div>

            <div class="mt-3 shrink-0 rounded-[22px] bg-[#EEF1F8] p-3.5">
              <div class="flex items-center gap-2.5">
                <span
                  class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C8E8D8] text-[12px] font-bold text-[#020B51]"
                >
                  {{ adminInitials }}
                </span>
                <div class="min-w-0">
                  <p class="truncate text-[13px] font-bold leading-tight text-[#020B51]">
                    {{ adminDisplayName }}
                  </p>
                  <p class="truncate text-[11px] leading-tight text-[#7A8099]">
                    Administratrice · Mille Services
                  </p>
                </div>
              </div>
            </div>
          </aside>

          <div class="min-w-0">
            <div
              v-if="!isDashboard"
              class="mb-4 flex flex-wrap items-center justify-between gap-3"
            >
              <label class="relative block min-w-[220px] flex-1 max-w-xl">
                <input
                  v-model="listSearch"
                  type="search"
                  placeholder="Rechercher dans la liste…"
                  class="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-[#020B51]/30"
                >
                <span class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path stroke-linecap="round" d="m20 20-3.5-3.5" />
                  </svg>
                </span>
              </label>
              <button
                type="button"
                class="inline-flex items-center gap-2 rounded-full bg-[#020B51] px-4 py-2.5 text-sm font-semibold text-white shadow-sm"
                :disabled="isExporting"
                @click="exportCurrentTable"
              >
                {{ isExporting ? 'Export…' : 'Exporter' }}
              </button>
            </div>
            <NuxtPage />
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import {
  clearAdminSession,
  hydrateAdminSessionFromStorage,
  setAdminSession,
  getAdminAccessToken,
} from '~/composables/useAdminSession'

const route = useRoute()
const router = useRouter()
const { fetchAdminApi } = useAdminFetch()
const { search: listSearch, clearSearch: clearListSearch } = useAdminListSearch()
watch(
  () => route.path,
  () => {
    clearListSearch()
  },
)

/** Connexion plein écran : normaliser le path (slash final, query hash ignorés pour le path). */
const isAdminLogin = computed(() => {
  const path = (route.path || '/').replace(/\/+$/, '') || '/'
  return path === '/admin/login'
})
const isDashboard = computed(() => {
  const path = (route.path || '/').replace(/\/+$/, '') || '/'
  return path === '/admin'
})
const { displayName: adminDisplayNameCookie } = useAdminSessionCookies()
const dashboardExportRef = ref<HTMLElement | null>(null)
const isExporting = ref(false)
const mobileMenuOpen = ref(false)
const desktopNavRef = ref<HTMLElement | null>(null)
const mobileNavRef = ref<HTMLElement | null>(null)
const desktopNavCanScroll = ref(false)
const mobileNavCanScroll = ref(false)
const navBadges = reactive({
  demandes: 0,
  facturation: 0,
  souscriptions: 0,
})

function navHasMoreBelow(el: HTMLElement | null) {
  if (!el) return false
  return el.scrollHeight - el.scrollTop - el.clientHeight > 8
}

function updateNavScrollHints() {
  desktopNavCanScroll.value = navHasMoreBelow(desktopNavRef.value)
  mobileNavCanScroll.value = navHasMoreBelow(mobileNavRef.value)
}

const iconHome = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m2.25 12 8.954-8.955a1.126 1.126 0 0 1 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"/></svg>`
const iconClients = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"/></svg>`
const iconDemandesMs = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.845 2.01 9 2.973 9 4.108V15.75a.75.75 0 0 0 .75.75h4.5a.75.75 0 0 0 .75-.75V4.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08Z"/></svg>`
const iconNotif = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118.5 14.158V11a6.5 6.5 0 10-13 0v3.159c0 .538-.214 1.055-.595 1.437L3 17h5m8 0a3 3 0 11-6 0m6 0H9"/></svg>`
const iconMetiers = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 7h-4V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2H4a1 1 0 0 0-1 1v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a1 1 0 0 0-1-1ZM9 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2H9V5Z"/></svg>`
const iconOffres = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-2.21 0-4 .895-4 2s1.79 2 4 2 4 .895 4 2-1.79 2-4 2m0-10V6m0 12v-2m9-4a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/></svg>`
const iconSouscriptions = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"/></svg>`
const iconPrestataires = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655-5.653a2.548 2.548 0 0 1-.016-3.286l3.5-4.17a2.548 2.548 0 0 1 3.59-.02l4.17 3.5a2.548 2.548 0 0 1 .02 3.59l-4.17 3.5a2.548 2.548 0 0 1-3.286.016l-5.653-4.655Z"/></svg>`
const iconAbonnements = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z"/></svg>`
const iconWallet = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 12a2.25 2.25 0 0 0-2.25-2.25H15a3 3 0 1 1-6 0H5.25A2.25 2.25 0 0 0 3 12m18 0v6a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18v-6m18 0v-1.5a2.25 2.25 0 0 0-2.25-2.25H15a3 3 0 1 1-6 0H5.25A2.25 2.25 0 0 0 3 10.5V12"/></svg>`
const iconSettings = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75"/></svg>`
const iconRh = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z"/></svg>`
const iconUsers = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"/></svg>`
const iconHistorique = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/></svg>`

type NavItem = { to: string; label: string; icon: string; match?: string[]; badge?: number; exactWallet?: boolean }

const navItems = computed<NavItem[]>(() => [
  { to: '/admin', label: 'Tableau de bord', icon: iconHome, match: ['/admin'] },
  {
    to: '/admin/souscriptions-entreprises',
    label: 'Souscriptions',
    icon: iconSouscriptions,
    match: ['/admin/souscriptions-entreprises'],
    badge: navBadges.souscriptions || undefined,
  },
  {
    to: '/admin/clients',
    label: 'Clients',
    icon: iconClients,
    match: ['/admin/clients'],
  },
  { to: '/admin/notifications', label: 'Notifications', icon: iconNotif },
  {
    to: '/admin/offres',
    label: 'Offres',
    icon: iconOffres,
    match: ['/admin/offres', '/admin/offres-entreprises'],
  },
  { to: '/admin/services', label: 'Métiers', icon: iconMetiers },
  { to: '/admin/prestataires', label: 'Prestataires', icon: iconPrestataires },
  {
    to: '/admin/prestations',
    label: 'Prestations',
    icon: iconDemandesMs,
    match: ['/admin/prestations', '/admin/demandes-mille-services', '/admin/entreprises-demandes'],
  },
  { to: '/admin/abonnements', label: 'Abonnements', icon: iconAbonnements },
  {
    to: '/admin/wallet',
    label: 'Wallet',
    icon: iconWallet,
    match: ['/admin/wallet'],
    exactWallet: true,
  },
  {
    to: '/admin/wallet/demandes',
    label: 'Demandes Wallet',
    icon: iconWallet,
    badge: navBadges.facturation || undefined,
  },
  {
    to: '/admin/ressources-humaines',
    label: 'Ressources humaines',
    icon: iconRh,
    match: ['/admin/ressources-humaines'],
  },
  {
    to: '/admin/utilisateurs',
    label: 'Utilisateurs',
    icon: iconUsers,
    match: ['/admin/utilisateurs'],
  },
  {
    to: '/admin/historique',
    label: 'Historique',
    icon: iconHistorique,
    match: ['/admin/historique'],
  },
])

const isParametrages = computed(() => {
  const path = (route.path || '/').replace(/\/+$/, '') || '/'
  return path === '/admin/parametrages' || path.startsWith('/admin/parametrages/')
})

function isNavActive(item: NavItem) {
  const path = (route.path || '/').replace(/\/+$/, '') || '/'
  if (item.to === '/admin') return path === '/admin'
  if (item.to === '/admin/offres') {
    return (
      path === '/admin/offres' ||
      path.startsWith('/admin/offres/') ||
      path === '/admin/offres-entreprises' ||
      path.startsWith('/admin/offres-entreprises/')
    )
  }
  if (item.to === '/admin/clients') {
    return path === '/admin/clients' || path.startsWith('/admin/clients/')
  }
  if (item.to === '/admin/prestations') {
    return (
      path === '/admin/prestations' ||
      path.startsWith('/admin/prestations/') ||
      path === '/admin/demandes-mille-services' ||
      path.startsWith('/admin/demandes-mille-services/') ||
      path === '/admin/entreprises-demandes' ||
      path.startsWith('/admin/entreprises-demandes/')
    )
  }
  if (item.exactWallet) {
    return path === '/admin/wallet' || path === '/admin/wallet/'
  }
  return (item.match ?? [item.to]).some((prefix) => path === prefix || path.startsWith(`${prefix}/`))
}

const adminDisplayName = computed(() => {
  const raw = adminDisplayNameCookie.value?.trim()
  if (!raw) return 'Admin'
  const base = raw.includes('@') ? raw.split('@')[0] || raw : raw
  return base
    .replace(/[._-]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
})

const adminInitials = computed(() => {
  const parts = adminDisplayName.value.split(/\s+/).filter(Boolean)
  if (!parts.length) return 'AD'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase()
})

async function loadNavBadges() {
  try {
    const response = await fetchAdminApi<{ data?: { badges?: typeof navBadges } } | { badges?: typeof navBadges }>(
      '/admin/dashboard',
      { query: { months: 6 } },
    )
    const payload = (
      response && typeof response === 'object' && 'data' in response
        ? (response as { data?: { badges?: typeof navBadges } }).data
        : response
    ) as { badges?: typeof navBadges } | undefined
    navBadges.demandes = payload?.badges?.demandes ?? 0
    navBadges.facturation = payload?.badges?.facturation ?? 0
    navBadges.souscriptions = payload?.badges?.souscriptions ?? 0
  } catch {
    // silencieux : badges non bloquants
  }
}

function onDashboardBadges(event: Event) {
  const detail = (event as CustomEvent<typeof navBadges>).detail
  if (!detail) return
  navBadges.demandes = detail.demandes ?? 0
  navBadges.facturation = detail.facturation ?? 0
  navBadges.souscriptions = detail.souscriptions ?? 0
}

async function refreshAdminCapabilities() {
  if (isAdminLogin.value) return
  try {
    const response = await fetchAdminApi<{
      data?: {
        isAdministrateur?: boolean
        displayName?: string | null
        email?: string
      }
      isAdministrateur?: boolean
      displayName?: string | null
      email?: string
    }>('/admin/me')
    const me = (response as { data?: typeof response }).data ?? response
    const isAdmin = Boolean(me?.isAdministrateur)
    const token = getAdminAccessToken()
    if (token) {
      setAdminSession({
        accessToken: token,
        displayName:
          me?.displayName?.trim() ||
          me?.email?.trim() ||
          adminDisplayNameCookie.value ||
          'Admin',
        isAdministrateur: isAdmin,
        remember: import.meta.client
          ? localStorage.getItem('admin_session_remember') === '1'
          : false,
      })
    }
    const path = (route.path || '/').replace(/\/+$/, '') || '/'
    const onUtilisateurs =
      path === '/admin/utilisateurs' ||
      path.startsWith('/admin/utilisateurs/') ||
      path === '/admin/parametrages/utilisateurs' ||
      path.startsWith('/admin/parametrages/utilisateurs/')
    if (onUtilisateurs && !isAdmin) {
      await router.replace('/admin')
    }
  } catch {
    // silencieux : capacités non bloquantes hors page utilisateurs
  }
}

onMounted(() => {
  hydrateAdminSessionFromStorage()
  if (!isAdminLogin.value) {
    loadNavBadges().finally(() => {
      nextTick(() => updateNavScrollHints())
    })
    void refreshAdminCapabilities()
  }
  if (import.meta.client) {
    window.addEventListener('admin-dashboard-badges', onDashboardBadges)
    window.addEventListener('resize', updateNavScrollHints)
    nextTick(() => updateNavScrollHints())
  }
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('admin-dashboard-badges', onDashboardBadges)
    window.removeEventListener('resize', updateNavScrollHints)
  }
})

watch(mobileMenuOpen, (open) => {
  if (open) nextTick(() => updateNavScrollHints())
})

watch(
  () => [navBadges.demandes, navBadges.facturation, navBadges.souscriptions],
  () => nextTick(() => updateNavScrollHints()),
)

function logoutAdmin() {
  mobileMenuOpen.value = false
  clearAdminSession()
  router.replace('/admin/login')
}

function closeMobileMenu() {
  mobileMenuOpen.value = false
}

async function exportCurrentTable() {
  if (isExporting.value || !dashboardExportRef.value) return
  isExporting.value = true
  const exportAllRows = useAdminExportAllRows()
  exportAllRows.value = true
  try {
    // Laisse Vue rendre toutes les lignes (pas seulement la page de 10).
    await nextTick()
    await nextTick()
    await exportAdminTablesToXlsx(dashboardExportRef.value, route.path)
  } catch (error) {
    console.error('Erreur export Excel:', error)
    const message =
      error instanceof Error && error.message
        ? error.message
        : 'Export Excel impossible.'
    window.alert(message)
  } finally {
    exportAllRows.value = false
    isExporting.value = false
  }
}

useHead({
  titleTemplate: (titleChunk) =>
    titleChunk ? `${titleChunk} — Admin Mille Services` : 'Admin — Mille Services',
})

watch(
  () => route.fullPath,
  () => {
    mobileMenuOpen.value = false
  },
)
</script>
