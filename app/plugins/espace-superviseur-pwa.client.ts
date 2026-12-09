/**
 * Rend l’espace superviseur installable comme une application (PWA).
 * Manifest + service worker + capture anticipée de beforeinstallprompt.
 */
export default defineNuxtPlugin(() => {
  if (!import.meta.client) return

  const route = useRoute()
  const { ensureServiceWorker, detectInstalled } = useSuperviseurPwa()
  let registered = false

  async function ensurePwa() {
    const onEspace = route.path.startsWith('/espace-superviseur')
    if (!onEspace) return

    detectInstalled()

    let link = document.querySelector<HTMLLinkElement>(
      'link[data-ms-superviseur-manifest]',
    )
    if (!link) {
      link = document.createElement('link')
      link.rel = 'manifest'
      link.href = '/pwa/espace-superviseur.webmanifest?v=4'
      link.setAttribute('data-ms-superviseur-manifest', '1')
      document.head.appendChild(link)
    }

    // Remplace les favicons globaux par l’icône 1000 (barre d’onglets)
    if (!document.querySelector('link[data-ms-superviseur-favicon]')) {
      document
        .querySelectorAll('link[rel="icon"], link[rel="shortcut icon"]')
        .forEach((el) => {
          const node = el as HTMLLinkElement
          if (
            !node.hasAttribute('data-ms-superviseur-favicon')
            && !node.hasAttribute('data-ms-badge-favicon')
          ) {
            node.parentElement?.removeChild(node)
          }
        })
      const fav = document.createElement('link')
      fav.rel = 'icon'
      fav.type = 'image/png'
      fav.sizes = '32x32'
      fav.href = '/pwa/favicon-32.png?v=4'
      fav.setAttribute('data-ms-superviseur-favicon', '1')
      document.head.appendChild(fav)
      const fav2 = document.createElement('link')
      fav2.rel = 'icon'
      fav2.type = 'image/png'
      fav2.sizes = '192x192'
      fav2.href = '/pwa/icon-192.png?v=4'
      fav2.setAttribute('data-ms-superviseur-favicon', '1')
      document.head.appendChild(fav2)
    }

    if (registered || !('serviceWorker' in navigator)) return
    const ok = await ensureServiceWorker()
    registered = ok
  }

  watch(
    () => route.path,
    () => {
      void ensurePwa()
    },
    { immediate: true },
  )
})
