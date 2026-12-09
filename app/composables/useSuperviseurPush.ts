/**
 * Notifications navigateur + badge (icône PWA / favicon) pour l’espace superviseur.
 */

let audioEl: HTMLAudioElement | null = null
let faviconBaseHref: string | null = null

function playChime() {
  if (!import.meta.client) return
  try {
    if (!audioEl) {
      audioEl = new Audio('/pwa/notif.wav')
      audioEl.preload = 'auto'
      audioEl.volume = 0.85
    }
    audioEl.currentTime = 0
    void audioEl.play().catch(() => {
      // Fallback WebAudio si le fichier est bloqué
      const Ctx =
        window.AudioContext
        || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctx) return
      const ctx = new Ctx()
      const now = ctx.currentTime
      ;[880, 1174].forEach((freq, i) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = freq
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.exponentialRampToValueAtTime(0.14, now + 0.02 + i * 0.08)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3 + i * 0.1)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(now + i * 0.08)
        osc.stop(now + 0.38 + i * 0.1)
      })
      setTimeout(() => ctx.close().catch(() => undefined), 900)
    })
  } catch {
    /* ignore */
  }
}

async function getSwRegistration() {
  if (!import.meta.client || !('serviceWorker' in navigator)) return null
  try {
    const existing = await navigator.serviceWorker.getRegistration('/espace-superviseur/')
    if (existing) {
      await navigator.serviceWorker.ready
      return existing
    }
    const reg = await navigator.serviceWorker.register('/espace-superviseur/sw.js', {
      scope: '/espace-superviseur/',
    })
    await navigator.serviceWorker.ready
    return reg
  } catch {
    return null
  }
}

function ensureFaviconLink(): HTMLLinkElement | null {
  let link = document.querySelector<HTMLLinkElement>('link[data-ms-badge-favicon]')
  if (link) return link
  const current = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  faviconBaseHref = '/pwa/icon-192.png?v=4'
  link = document.createElement('link')
  link.rel = 'icon'
  link.type = 'image/png'
  link.sizes = '192x192'
  link.setAttribute('data-ms-badge-favicon', '1')
  document.head.appendChild(link)
  return link
}

async function paintFaviconBadge(count: number) {
  if (!import.meta.client) return
  const link = ensureFaviconLink()
  if (!link) return
  const base = faviconBaseHref || '/pwa/icon-192.png?v=4'
  // Toujours partir de l’icône 1000 officielle
  faviconBaseHref = '/pwa/icon-192.png?v=4'
  if (count <= 0) {
    link.href = base
    return
  }

  await new Promise<void>((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const size = 128
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve()
        return
      }
      ctx.clearRect(0, 0, size, size)
      ctx.drawImage(img, 0, 0, size, size)
      const label = count > 99 ? '99+' : String(count)
      const r = 22
      const cx = size - r - 6
      const cy = r + 6
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.fillStyle = '#E53935'
      ctx.fill()
      ctx.lineWidth = 4
      ctx.strokeStyle = '#fff'
      ctx.stroke()
      ctx.fillStyle = '#fff'
      ctx.font = `bold ${label.length > 2 ? 22 : 28}px Poppins, Arial, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(label, cx, cy + 1)
      link.href = canvas.toDataURL('image/png')
      resolve()
    }
    img.onerror = () => resolve()
    img.src = base
  })
}

export function useSuperviseurPush() {
  const permission = ref<NotificationPermission>(
    import.meta.client && 'Notification' in window ? Notification.permission : 'default',
  )

  async function requestPermission(): Promise<NotificationPermission> {
    if (!import.meta.client || !('Notification' in window)) return 'denied'
    if (Notification.permission === 'granted') {
      permission.value = 'granted'
      return 'granted'
    }
    if (Notification.permission === 'denied') {
      permission.value = 'denied'
      return 'denied'
    }
    const res = await Notification.requestPermission()
    permission.value = res
    return res
  }

  async function setAppBadge(count: number) {
    if (!import.meta.client) return
    const n = Math.max(0, Math.floor(count))

    // 1) Badge API (Dock / écran d’accueil pour PWA installée)
    try {
      const nav = navigator as Navigator & {
        setAppBadge?: (c?: number) => Promise<void>
        clearAppBadge?: () => Promise<void>
      }
      if (typeof nav.setAppBadge === 'function') {
        if (n > 0) await nav.setAppBadge(n)
        else if (typeof nav.clearAppBadge === 'function') await nav.clearAppBadge()
      }
    } catch {
      /* ignore */
    }

    // 2) Service worker (certains Chromium appliquent le badge via SW)
    try {
      const reg = await getSwRegistration()
      reg?.active?.postMessage({
        type: n > 0 ? 'SET_BADGE' : 'CLEAR_BADGE',
        count: n,
      })
    } catch {
      /* ignore */
    }

    // 3) Favicon badgé (onglet navigateur — toujours visible)
    void paintFaviconBadge(n)

    // 4) Titre d’onglet
    try {
      const base = 'Espace superviseur — Mille Services'
      document.title = n > 0 ? `(${n}) ${base}` : base
    } catch {
      /* ignore */
    }
  }

  async function showPushNotification(opts: {
    title: string
    body: string
    badgeCount?: number
    url?: string
    tag?: string
    playSound?: boolean
  }) {
    if (!import.meta.client) return { ok: false as const, reason: 'ssr' as const }

    const badgeCount = Math.max(1, opts.badgeCount ?? 1)
    await setAppBadge(badgeCount)

    if (opts.playSound !== false) playChime()

    const perm = await requestPermission()
    if (perm !== 'granted') {
      return { ok: false as const, reason: 'permission' as const }
    }

    const payload = {
      title: opts.title,
      body: opts.body,
      badgeCount,
      url: opts.url || '/espace-superviseur/notifications',
      tag: opts.tag || `ms-notif-${Date.now()}`,
    }

    const focused = document.hasFocus() && !document.hidden

    const reg = await getSwRegistration()
    if (reg) {
      try {
        // Ferme l’ancienne notif du même tag pour forcer la bannière
        const existing = await reg.getNotifications({ tag: payload.tag })
        existing.forEach((n) => n.close())

        await reg.showNotification(payload.title, {
          body: payload.body,
          icon: '/pwa/icon-192.png?v=4',
          badge: '/pwa/icon-192.png?v=4',
          tag: payload.tag,
          renotify: true,
          requireInteraction: !focused,
          silent: false,
          vibrate: [200, 100, 200],
          data: { url: payload.url, badgeCount },
        })
        return { ok: true as const }
      } catch {
        /* fallback */
      }
    }

    try {
      const n = new Notification(payload.title, {
        body: payload.body,
        icon: '/pwa/icon-192.png?v=4',
        tag: payload.tag,
        silent: false,
        requireInteraction: !focused,
        data: { url: payload.url, badgeCount },
      })
      n.onclick = () => {
        window.focus()
        n.close()
      }
      return { ok: true as const }
    } catch {
      return { ok: false as const, reason: 'show' as const }
    }
  }

  return {
    permission,
    requestPermission,
    setAppBadge,
    showPushNotification,
    playChime,
  }
}
