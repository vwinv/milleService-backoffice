export type SuperviseurControle = {
  id: string
  typeSource: string
  statut: string
  affecteAt: string | null
  demarreAt?: string | null
  clotureAt?: string | null
  note?: string | null
  photos?: string[]
  rapport?: Record<string, unknown> | null
  createdAt: string
  historiqueSite?: SuperviseurControle[]
  prestation?: {
    id: string
    adresse: string | null
    ville: string | null
    statut?: string
    description?: string | null
    noteParticulier?: string | null
    imageUrl?: string | null
    photos?: string[]
    createdAt?: string
    acceptedAt?: string | null
    startedAt?: string | null
    completedAt: string | null
    prestataireNom: string | null
    prestataireTelephone?: string | null
    prestataireAvatarUrl?: string | null
    prestataireNote?: number | null
    clientNom: string | null
    clientTelephone?: string | null
    clientEmail?: string | null
    serviceLibelle: string | null
    options?: string[]
  } | null
  entrepriseDemande?: {
    id: string
    titre: string
    description?: string | null
    statut?: string
    serviceType: string | null
    options?: string[]
    createdAt?: string
    updatedAt?: string
    entrepriseNom: string | null
    entrepriseTelephone?: string | null
    entrepriseEmail?: string | null
    contactNom?: string | null
    contactFonction?: string | null
    siteNom?: string | null
    siteAdresse: string | null
    siteVille: string | null
    siteContact?: string | null
    siteTelephone?: string | null
    prestataireNom?: string | null
    prestataireTelephone?: string | null
    prestataireAvatarUrl?: string | null
    prestataireMetier?: string | null
    prestataireNote?: number | null
  } | null
}

export type SuperviseurDashboard = {
  superviseur: {
    id: string
    displayName: string
    email?: string | null
    telephone: string | null
    zones: string[]
    actif: boolean
    disponible?: boolean
    startedAt?: string | null
  }
  stats: {
    recus: number
    enAttente: number
    enCours: number
    termines: number
    aRealiser: number
  }
  recent: SuperviseurControle[]
  aRealiser: SuperviseurControle[]
}

export type SuperviseurNotification = {
  id: string
  title: string
  body: string | null
  type: string | null
  data?: Record<string, unknown> | null
  lu: boolean
  createdAt: string
}

const dashboard = ref<SuperviseurDashboard | null>(null)
const notifications = ref<SuperviseurNotification[]>([])
const liveToast = ref<SuperviseurNotification | null>(null)
const loading = ref(false)
const errorMsg = ref('')
const disponibiliteBusy = ref(false)
let loadPromise: Promise<void> | null = null
let knownNotifIds = new Set<string>()
let notifsSeeded = false
let pollTimer: ReturnType<typeof setInterval> | null = null
const POLL_MS = 12000

export function useSuperviseurEspace() {
  const { fetchSuperviseurApi } = useSuperviseurApi()
  const { sessionUser, clearSuperviseurSession } = useSuperviseurSession()

  const displayName = computed(
    () =>
      dashboard.value?.superviseur.displayName ||
      sessionUser.value?.superviseur?.displayName ||
      sessionUser.value?.displayName ||
      'Superviseur',
  )

  const zoneLabel = computed(() => {
    const zones =
      dashboard.value?.superviseur.zones ||
      sessionUser.value?.superviseur?.zones ||
      []
    return zones.filter(Boolean).slice(0, 2).join(' · ')
  })

  const disponible = computed(() => {
    if (dashboard.value?.superviseur.disponible != null) {
      return Boolean(dashboard.value.superviseur.disponible)
    }
    const fromSession = sessionUser.value?.superviseur as
      | { disponible?: boolean }
      | null
      | undefined
    if (fromSession?.disponible != null) return Boolean(fromSession.disponible)
    return true
  })

  const unreadCount = computed(
    () => notifications.value.filter((n) => !n.lu).length,
  )

  function dismissLiveToast() {
    liveToast.value = null
  }

  function showLiveToast(n: SuperviseurNotification) {
    liveToast.value = n
  }

  function syncBadgeFromUnread() {
    if (!import.meta.client) return
    const unread = notifications.value.filter((n) => !n.lu).length
    void import('~/composables/useSuperviseurPush')
      .then(({ useSuperviseurPush }) => useSuperviseurPush().setAppBadge(unread))
      .catch(() => undefined)
  }

  function ingestNotifications(
    list: SuperviseurNotification[],
    { toastNew }: { toastNew: boolean },
  ) {
    notifications.value = list
    const ids = list.map((n) => n.id)
    const unread = list.filter((n) => !n.lu).length

    if (!notifsSeeded) {
      knownNotifIds = new Set(ids)
      notifsSeeded = true
      syncBadgeFromUnread()
      return
    }
    const fresh = list.filter((n) => !knownNotifIds.has(n.id))
    for (const id of ids) knownNotifIds.add(id)
    syncBadgeFromUnread()

    if (toastNew && fresh.length) {
      // Plus récente en tête (API orderBy createdAt desc)
      showLiveToast(fresh[0]!)
      if (import.meta.client) {
        void import('~/composables/useSuperviseurPush')
          .then(({ useSuperviseurPush }) => {
            const { showPushNotification } = useSuperviseurPush()
            return showPushNotification({
              title: fresh[0]!.title || 'Mille Services — Superviseur',
              body: fresh[0]!.body || 'Nouvelle notification',
              badgeCount: Math.max(1, unread),
              url: '/espace-superviseur/notifications',
              tag: `ms-notif-${fresh[0]!.id}`,
              playSound: true,
            })
          })
          .catch(() => undefined)
      }
    }
  }

  async function refreshNotifications(toastNew = true) {
    try {
      const notifs = await fetchSuperviseurApi<SuperviseurNotification[]>(
        '/notifications',
      ).catch(() => [] as SuperviseurNotification[])
      ingestNotifications(Array.isArray(notifs) ? notifs : [], { toastNew })
    } catch {
      /* silencieux en poll */
    }
  }

  function startNotificationPolling() {
    if (!import.meta.client || pollTimer) return
    // Continue aussi en arrière-plan pour bannière / badge / son
    pollTimer = setInterval(() => {
      void refreshNotifications(true)
    }, POLL_MS)
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) void refreshNotifications(false)
    })
  }

  function stopNotificationPolling() {
    if (pollTimer) {
      clearInterval(pollTimer)
      pollTimer = null
    }
  }

  function controleLinkFromNotif(n: SuperviseurNotification | null) {
    if (!n) return '/espace-superviseur/notifications'
    const data = n.data || {}
    const controleId = String(data.controleId || '').trim()
    if (controleId) return `/espace-superviseur/demandes/${controleId}`
    return '/espace-superviseur/etats-des-lieux'
  }

  async function openLiveToast() {
    const n = liveToast.value
    dismissLiveToast()
    if (!n) return
    try {
      await fetchSuperviseurApi(`/notifications/${n.id}/read`, {
        method: 'PATCH',
      }).catch(() => null)
      notifications.value = notifications.value.map((x) =>
        x.id === n.id ? { ...x, lu: true } : x,
      )
    } catch {
      /* ignore */
    }
    await navigateTo(controleLinkFromNotif(n))
  }

  async function loadDashboard(force = false) {
    if (loadPromise && !force) return loadPromise
    loading.value = true
    errorMsg.value = ''
    loadPromise = (async () => {
      try {
        const [dash, notifs] = await Promise.all([
          fetchSuperviseurApi<SuperviseurDashboard>('/superviseur/dashboard'),
          fetchSuperviseurApi<SuperviseurNotification[]>(
            '/notifications',
          ).catch(() => [] as SuperviseurNotification[]),
        ])
        dashboard.value = dash
        ingestNotifications(Array.isArray(notifs) ? notifs : [], {
          toastNew: false,
        })
        startNotificationPolling()
      } catch (e) {
        errorMsg.value =
          e instanceof Error ? e.message : 'Chargement impossible'
      } finally {
        loading.value = false
        loadPromise = null
      }
    })()
    return loadPromise
  }

  async function toggleDisponibilite() {
    if (disponibiliteBusy.value) return
    disponibiliteBusy.value = true
    try {
      const next = !disponible.value
      const res = await fetchSuperviseurApi<{
        disponible: boolean
        message?: string
      }>('/superviseur/disponibilite', {
        method: 'PATCH',
        body: { disponible: next },
      })
      if (dashboard.value) {
        dashboard.value = {
          ...dashboard.value,
          superviseur: {
            ...dashboard.value.superviseur,
            disponible: res.disponible,
          },
        }
      }
      if (sessionUser.value?.superviseur) {
        sessionUser.value = {
          ...sessionUser.value,
          superviseur: {
            ...sessionUser.value.superviseur,
            disponible: res.disponible,
          },
        }
        if (import.meta.client) {
          localStorage.setItem(
            'ms_superviseur_user',
            JSON.stringify(sessionUser.value),
          )
        }
      }
    } finally {
      disponibiliteBusy.value = false
    }
  }

  async function logout() {
    stopNotificationPolling()
    dismissLiveToast()
    clearSuperviseurSession()
    dashboard.value = null
    notifications.value = []
    knownNotifIds = new Set()
    notifsSeeded = false
    await navigateTo('/espace-superviseur/login')
  }

  return {
    dashboard,
    notifications,
    liveToast,
    loading,
    errorMsg,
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
  }
}

export function controleRef(c: SuperviseurControle) {
  const src = c.prestation?.id || c.entrepriseDemande?.id || c.id
  return `CTR-${src.slice(-4).toUpperCase()}`
}

export function controleService(c: SuperviseurControle) {
  return (
    c.prestation?.serviceLibelle ||
    c.entrepriseDemande?.serviceType ||
    c.entrepriseDemande?.titre ||
    (c.typeSource === 'DEMANDE_B2B' ? 'Demande entreprise' : 'Prestation')
  )
}

export function controleClient(c: SuperviseurControle) {
  return (
    c.prestation?.clientNom ||
    c.entrepriseDemande?.entrepriseNom ||
    'Client'
  )
}

export function controleLieu(c: SuperviseurControle) {
  if (c.prestation) {
    return [c.prestation.adresse, c.prestation.ville].filter(Boolean).join(' · ')
  }
  if (c.entrepriseDemande) {
    return [
      c.entrepriseDemande.siteNom,
      c.entrepriseDemande.siteAdresse,
      c.entrepriseDemande.siteVille,
    ]
      .filter(Boolean)
      .join(' · ')
  }
  return ''
}

export function controlePrestataire(c: SuperviseurControle) {
  if (c.prestation?.prestataireNom) {
    return {
      nom: c.prestation.prestataireNom,
      telephone: c.prestation.prestataireTelephone || null,
      avatarUrl: c.prestation.prestataireAvatarUrl || null,
      metier: c.prestation.serviceLibelle || null,
      note: c.prestation.prestataireNote ?? null,
    }
  }
  if (c.entrepriseDemande?.prestataireNom) {
    return {
      nom: c.entrepriseDemande.prestataireNom,
      telephone: c.entrepriseDemande.prestataireTelephone || null,
      avatarUrl: c.entrepriseDemande.prestataireAvatarUrl || null,
      metier: c.entrepriseDemande.prestataireMetier || null,
      note: c.entrepriseDemande.prestataireNote ?? null,
    }
  }
  return null
}

export function statutControleLabel(statut: string) {
  switch (statut) {
    case 'A_VERIFIER':
      return 'À vérifier'
    case 'EN_VISITE':
      return 'En visite'
    case 'VALIDEE':
      return 'Validée'
    case 'ANOMALIE':
      return 'Anomalie'
    default:
      return statut
  }
}

export function statutControleClass(statut: string) {
  switch (statut) {
    case 'A_VERIFIER':
      return 'bg-[#FFF3CC] text-[#8A5A00]'
    case 'EN_VISITE':
      return 'bg-[#E1E7FF] text-[#2149C4]'
    case 'VALIDEE':
      return 'bg-[#E3F6EA] text-[#1E7A4A]'
    case 'ANOMALIE':
      return 'bg-[#FDE8E8] text-[#B42318]'
    default:
      return 'bg-[#EEF0F6] text-[#5B6180]'
  }
}

export function formatSuperviseurDate(iso: string | null | undefined) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatSuperviseurDateShort(iso: string | null | undefined) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
  })
}
