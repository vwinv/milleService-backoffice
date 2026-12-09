<template>
  <EspaceSuperviseurShell
    :active="active"
    :display-name="displayName"
    :zone-label="zoneLabel"
    :badge-notifications="unreadCount"
    :badge-etats="dashboard?.stats.aRealiser || 0"
    :disponible="disponible"
    :disponibilite-busy="disponibiliteBusy"
    @logout="logout"
    @toggle-disponibilite="toggleDisponibilite"
  >
    <div
      v-if="loading && !dashboard"
      class="flex min-h-[40vh] items-center justify-center text-sm font-semibold text-[#5B6180]"
    >
      Chargement de votre espace…
    </div>
    <slot v-else />
  </EspaceSuperviseurShell>

  <EspaceSuperviseurLiveToast
    :notification="liveToast"
    @voir="openLiveToast"
    @plus-tard="dismissLiveToast"
    @fermer="dismissLiveToast"
  />
</template>

<script setup lang="ts">
import { useSuperviseurEspace } from '~/composables/useSuperviseurEspace'
import { useSuperviseurPush } from '~/composables/useSuperviseurPush'

const route = useRoute()
const {
  dashboard,
  liveToast,
  loading,
  displayName,
  zoneLabel,
  disponible,
  disponibiliteBusy,
  unreadCount,
  loadDashboard,
  toggleDisponibilite,
  dismissLiveToast,
  openLiveToast,
  startNotificationPolling,
  stopNotificationPolling,
  logout,
} = useSuperviseurEspace()
const { setAppBadge, requestPermission } = useSuperviseurPush()

const active = computed(() => {
  const path = route.path.replace(/\/$/, '')
  if (path.endsWith('/notifications')) return 'notifications' as const
  if (path.includes('/etats-des-lieux')) return 'etats' as const
  if (path.includes('/demandes/')) return 'etats' as const
  if (path.endsWith('/compte')) return 'compte' as const
  return 'dash' as const
})

useHead({
  titleTemplate: (title) =>
    title ? `${title}` : 'Espace superviseur — Mille Services',
  meta: [
    { name: 'theme-color', content: '#020B51' },
    { name: 'mobile-web-app-capable', content: 'yes' },
    { name: 'apple-mobile-web-app-capable', content: 'yes' },
    { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
    { name: 'apple-mobile-web-app-title', content: 'Superviseur' },
    {
      name: 'description',
      content: 'Espace superviseur Mille Services — demandes, états des lieux et rapports.',
    },
  ],
  link: [
    {
      rel: 'manifest',
      href: '/pwa/espace-superviseur.webmanifest?v=4',
    },
    { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/pwa/favicon-32.png?v=4' },
    { rel: 'icon', type: 'image/png', sizes: '48x48', href: '/pwa/favicon-48.png?v=4' },
    { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/pwa/icon-192.png?v=4' },
    { rel: 'shortcut icon', type: 'image/png', href: '/pwa/favicon-32.png?v=4' },
    {
      rel: 'apple-touch-icon',
      href: '/pwa/apple-touch-icon.png?v=4',
    },
  ],
})

watch(
  unreadCount,
  (n) => {
    void setAppBadge(n)
  },
  { immediate: true },
)

onMounted(() => {
  void loadDashboard()
  startNotificationPolling()
  void setAppBadge(unreadCount.value)
  // Demande d’autorisation alerts (nécessaire pour bannière + son système)
  void requestPermission()
})

onBeforeUnmount(() => {
  stopNotificationPolling()
})
</script>
