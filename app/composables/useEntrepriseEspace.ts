export type EntrepriseEspace = {
  id: string
  nom: string
  slug: string
  representant?: string
  fonction?: string
  emailContact?: string
  telephone?: string
  adresse?: string
  offre?: {
    name: string
    code: string
    priceLabel: string
    price: number | null
  } | null
  quota?: { used: number; max: number | null }
  stats?: {
    sites: number
    demandes: number
    enAttente: number
    enCours: number
    terminees?: number
    ceMois?: number
  }
  activiteMensuelle?: Array<{ key: string; label: string; count: number }>
  finances?: {
    facturesEnAttente: number
    montantDu: number
    facturesEnRetard: number
    montantPaye: number
    paiementsCount: number
  }
  billing?: {
    servicesSuspended: boolean
    paymentRequired?: boolean
    canCreateDemandes?: boolean
    openFactures?: number
    daysLeft: number | null
    showRenewalBanner: boolean
    bannerMessage: string | null
    bannerTone: 'warning' | 'danger' | null
  }
  demandesRecentes?: Array<{
    id: string
    titre: string
    serviceType: string
    siteNom: string | null
    statut: string
    createdAt: string
  }>
}

export function useEntrepriseEspace() {
  const { fetchEntreprisesApi } = useEntreprisesApi()
  const { clearEntrepriseSession, sessionUser } = useEntrepriseSession()
  const token = computed(() => getEntrepriseAccessToken())
  // État partagé pour éviter le flash au changement d’onglet sidebar
  const espace = useState<EntrepriseEspace | null>('entreprise-espace', () => null)
  const errorMsg = useState('entreprise-espace-error', () => '')
  const loading = useState('entreprise-espace-loading', () => false)
  const loadedSlug = useState<string>('entreprise-espace-slug', () => '')

  async function loadEspace(slug: string, opts?: { force?: boolean }) {
    if (!opts?.force && espace.value && loadedSlug.value === slug) {
      return espace.value
    }
    // Pas de flash loader si on a déjà des données (navigation interne)
    const silent = Boolean(espace.value && loadedSlug.value === slug)
    if (!silent) loading.value = true
    errorMsg.value = ''
    try {
      const next = await fetchEntreprisesApi<EntrepriseEspace>('/entreprises/me', {
        token: token.value,
      })
      espace.value = next
      loadedSlug.value = slug
    } catch (e: unknown) {
      const err = e as { statusCode?: number; status?: number }
      if (err?.statusCode === 401 || err?.status === 401) {
        espace.value = null
        loadedSlug.value = ''
        clearEntrepriseSession()
        await navigateTo(
          slug ? `/espace-entreprise/${slug}/login` : '/espace-entreprise/login',
        )
        return null
      }
      if (!espace.value) errorMsg.value = 'Impossible de charger l’espace entreprise.'
    } finally {
      loading.value = false
    }
    return espace.value
  }

  function logout(slug: string) {
    espace.value = null
    loadedSlug.value = ''
    errorMsg.value = ''
    const demandes = useState<unknown[]>('entreprise-demandes-items', () => [])
    demandes.value = []
    clearEntrepriseSession()
    void navigateTo(slug ? `/espace-entreprise/${slug}/login` : '/espace-entreprise/login')
  }

  const facturesOpenCount = useState<number>('entreprise-factures-open-count-v3', () => 0)

  const shellProps = computed(() => {
    const billing = espace.value?.billing
    const openFromApi = espace.value?.finances?.facturesEnAttente
    const openFactures =
      typeof openFromApi === 'number'
        ? openFromApi
        : typeof billing?.openFactures === 'number'
          ? billing.openFactures
          : facturesOpenCount.value

    // Bannière / blocage uniquement s’il reste des factures ouvertes
    const paymentRequired = Boolean(
      (typeof billing?.paymentRequired === 'boolean'
        ? billing.paymentRequired
        : openFactures > 0) && openFactures > 0,
    )
    const canCreateDemandes = !paymentRequired

    return {
      entrepriseNom: espace.value?.nom || sessionUser.value?.entreprise?.nom || 'Entreprise',
      representant:
        espace.value?.representant ||
        sessionUser.value?.email ||
        '',
      offerName: espace.value?.offre?.name || '',
      quotaUsed: espace.value?.quota?.used ?? espace.value?.stats?.ceMois ?? 0,
      quotaMax: espace.value?.quota?.max ?? null,
      badgeDemandes: espace.value?.stats?.enAttente ?? 0,
      badgeFactures: openFactures,
      showBillingBanner: paymentRequired,
      billingBannerMessage: paymentRequired
        ? (billing?.bannerMessage ||
          'Payer votre abonnement pour commencer à utiliser nos services. Votre facture est disponible dans Facturation.')
        : '',
      billingBannerTone: billing?.bannerTone || 'danger',
      servicesSuspended: paymentRequired,
      paymentRequired,
      canCreateDemandes,
      userId: sessionUser.value?.id || '',
    }
  })

  return {
    espace,
    errorMsg,
    loading,
    loadEspace,
    logout,
    shellProps,
    sessionUser,
  }
}

export function formatFcfa(n: number) {
  return new Intl.NumberFormat('fr-FR').format(Math.round(n || 0))
}

export function statutLabel(statut: string) {
  switch (statut) {
    case 'EN_ATTENTE':
      return 'En attente'
    case 'EN_COURS':
      return 'Acceptée'
    case 'TERMINEE':
      return 'Terminée'
    case 'ANNULEE':
      return 'Annulée'
    default:
      return statut
  }
}

export function statutTone(statut: string) {
  switch (statut) {
    case 'EN_ATTENTE':
      return { background: '#FFF3CC', color: '#8A5A00' }
    case 'EN_COURS':
      return { background: '#E1E7FF', color: '#2149C4' }
    case 'TERMINEE':
      return { background: '#E3F6EA', color: '#1E7A4A' }
    case 'ANNULEE':
      return { background: '#FDE8E8', color: '#B42318' }
    default:
      return { background: '#EEF0F6', color: '#5B6180' }
  }
}

/** Icônes métiers stylisées (proche du prototype). */
export function serviceIconHtml(name: string, size = 32) {
  const n = (name || '').toLowerCase()
  const key =
    n.includes('ménage') || n.includes('menage') || n.includes('nettoyage')
      ? 'menage'
      : n.includes('plomb')
        ? 'plomb'
        : n.includes('peint')
          ? 'peint'
          : n.includes('vidéo') || n.includes('video') || n.includes('surveillance') || n.includes('caméra') || n.includes('camera')
            ? 'camera'
            : n.includes('serrur')
              ? 'serr'
              : n.includes('réseau') || n.includes('reseau') || n.includes('informat')
                ? 'reseau'
                : n.includes('chr') || n.includes('cuisine')
                  ? 'chr'
                  : n.includes('électri') || n.includes('electri')
                    ? 'elec'
                    : n.includes('jardin')
                      ? 'jardin'
                      : n.includes('clim') || n.includes('froid')
                        ? 'clim'
                        : 'file'

  const arts: Record<string, string> = {
    menage: `<rect x="18" y="10" width="28" height="36" rx="6" fill="#4A7DF2"/><rect x="24" y="18" width="16" height="6" rx="2" fill="#fff" opacity=".9"/><circle cx="32" cy="36" r="8" fill="#FFC000"/>`,
    plomb: `<path d="M20 18h24v8H36v22h-8V26H20z" fill="#4A7DF2"/><circle cx="32" cy="14" r="6" fill="#FFC000"/><path d="M28 48h8v6h-8z" fill="#020B51"/>`,
    peint: `<rect x="26" y="8" width="12" height="28" rx="3" fill="#4A7DF2"/><path d="M18 36h28l-4 16H22z" fill="#FFC000"/><rect x="28" y="12" width="8" height="10" rx="1" fill="#fff" opacity=".85"/>`,
    reseau: `<rect x="14" y="18" width="36" height="24" rx="4" fill="#4A7DF2"/><rect x="18" y="22" width="28" height="12" rx="2" fill="#E8EEFF"/><circle cx="24" cy="48" r="3" fill="#FFC000"/><circle cx="32" cy="48" r="3" fill="#FFC000"/><circle cx="40" cy="48" r="3" fill="#FFC000"/>`,
    chr: `<rect x="16" y="20" width="32" height="28" rx="6" fill="#4A7DF2"/><rect x="22" y="12" width="20" height="10" rx="3" fill="#FFC000"/><circle cx="32" cy="34" r="6" fill="#fff"/>`,
    elec: `<path d="M30 8l-10 24h10l-4 24 18-28H34l6-20z" fill="#FFC000"/><path d="M30 8l-6 16h8l-2 12 10-16h-8z" fill="#4A7DF2"/>`,
    clim: `<rect x="10" y="16" width="44" height="22" rx="6" fill="#4A7DF2"/><rect x="16" y="28" width="32" height="4" rx="2" fill="#C2CCDF"/><circle cx="48" cy="22" r="2.5" fill="#FFC000"/><path d="M18 44q4 6 0 12M32 44q4 6 0 12M46 44q4 6 0 12" stroke="#4A7DF2" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    jardin: `<path d="M32 52V28" stroke="#2F6B3A" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="22" r="12" fill="#4CAF50"/><circle cx="22" cy="28" r="8" fill="#7BC67E"/><circle cx="42" cy="28" r="8" fill="#7BC67E"/><circle cx="32" cy="16" r="5" fill="#FFC000"/>`,
    camera: `<rect x="10" y="20" width="34" height="24" rx="6" fill="#4A7DF2"/><circle cx="27" cy="32" r="8" fill="#E8EEFF"/><circle cx="27" cy="32" r="4" fill="#FFC000"/><path d="M44 28l12-6v20l-12-6z" fill="#020B51"/>`,
    serr: `<rect x="22" y="28" width="20" height="24" rx="4" fill="#4A7DF2"/><path d="M26 28v-6a6 6 0 0112 0v6" fill="none" stroke="#FFC000" stroke-width="4"/><circle cx="32" cy="40" r="3" fill="#fff"/>`,
    file: `<rect x="16" y="10" width="32" height="44" rx="6" fill="#4A7DF2"/><path d="M32 10v14h14" fill="#FFC000"/><rect x="22" y="30" width="20" height="4" rx="2" fill="#fff" opacity=".9"/><rect x="22" y="38" width="14" height="4" rx="2" fill="#fff" opacity=".7"/>`,
  }

  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${arts[key]}</svg>`
}

export function formatShortDate(iso?: string) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}
