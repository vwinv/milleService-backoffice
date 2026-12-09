/**
 * État partagé pour l’installation PWA de l’espace superviseur.
 * `beforeinstallprompt` peut arriver avant l’ouverture de Mon compte :
 * on le capture une seule fois au niveau plugin.
 */

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const deferredPrompt = ref<BeforeInstallPromptEvent | null>(null)
const installed = ref(false)
let listening = false

function detectInstalled() {
  if (!import.meta.client) return false
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches
    || (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  installed.value = standalone
  return standalone
}

function onBeforeInstallPrompt(e: Event) {
  e.preventDefault()
  deferredPrompt.value = e as BeforeInstallPromptEvent
}

function onAppInstalled() {
  installed.value = true
  deferredPrompt.value = null
}

export function useSuperviseurPwa() {
  if (import.meta.client && !listening) {
    listening = true
    detectInstalled()
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.addEventListener('appinstalled', onAppInstalled)
  }

  async function ensureServiceWorker() {
    if (!import.meta.client || !('serviceWorker' in navigator)) return false
    try {
      await navigator.serviceWorker.register('/espace-superviseur/sw.js', {
        scope: '/espace-superviseur/',
      })
      await navigator.serviceWorker.ready
      return true
    } catch {
      return false
    }
  }

  async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
    detectInstalled()
    if (installed.value) return 'accepted'
    await ensureServiceWorker()

    // Laisse le temps au navigateur d’émettre beforeinstallprompt après le SW
    if (!deferredPrompt.value) {
      await new Promise((r) => setTimeout(r, 800))
    }

    const evt = deferredPrompt.value
    if (!evt) return 'unavailable'

    await evt.prompt()
    const { outcome } = await evt.userChoice
    deferredPrompt.value = null
    if (outcome === 'accepted') installed.value = true
    return outcome
  }

  return {
    deferredPrompt,
    installed,
    canPrompt: computed(() => Boolean(deferredPrompt.value) && !installed.value),
    detectInstalled,
    ensureServiceWorker,
    promptInstall,
  }
}
