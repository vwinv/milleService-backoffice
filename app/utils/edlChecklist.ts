export const EDL_ETATS = [
  { key: 'bon', label: 'Bon état', bg: '#E3F6EA', color: '#1E7A4A' },
  { key: 'moyen', label: 'À surveiller', bg: '#FFF3CC', color: '#8A5A00' },
  { key: 'mauvais', label: 'Mauvais état', bg: '#FDE8E8', color: '#B42318' },
  { key: 'na', label: 'Non concerné', bg: '#EEF0F6', color: '#5B6180' },
] as const

export const EDL_SITE_TYPES = [
  'Bureaux',
  'Commerce',
  'Entrepôt',
  'Hôtel ou restaurant',
  'Établissement de santé',
  'École',
  'Résidence',
  'Autre',
] as const

const CHK: Record<string, string[]> = {
  plomb: [
    'Fuites et robinetterie',
    'Chauffe-eau',
    'Débouchage',
    'Sanitaires',
    'Accès aux canalisations',
  ],
  elec: [
    'Tableau électrique',
    'Prises et interrupteurs',
    'Câblage apparent',
    'Éclairage',
    'Mise à la terre',
  ],
  clim: [
    'Unité intérieure',
    'Unité extérieure',
    'Filtres',
    'Écoulement des condensats',
    'Télécommande et réglages',
  ],
  menage: [
    'Sols',
    'Vitres et surfaces vitrées',
    'Sanitaires',
    'Cuisine et espaces repas',
    'Mobilier et bureaux',
  ],
  peint: [
    'Murs',
    'Plafonds',
    'Boiseries',
    'Humidité et fissures',
    'Protection du mobilier',
  ],
  jardin: [
    'Pelouse et massifs',
    'Haies et arbustes',
    'Arrosage',
    'Bassin ou piscine',
    'Déchets verts',
  ],
  it: [
    'Baie et câblage',
    'Équipements réseau',
    'Caméras et enregistreur',
    'Alimentation électrique',
  ],
  def: [
    'Accès au site',
    'Propreté générale',
    'Équipements concernés',
    'Sécurité de la zone',
  ],
}

export function edlCategoryForService(service: string) {
  const s = service || ''
  if (/Plomb|Débouch/i.test(s)) return 'plomb'
  if (/Clim|Froid/i.test(s)) return 'clim'
  if (/Électri/i.test(s)) return 'elec'
  if (/Ménage|Nettoy|Lessive|CHR/i.test(s)) return 'menage'
  if (/Peint|Staff|papier/i.test(s)) return 'peint'
  if (/Jardin|piscine|phyto/i.test(s)) return 'jardin'
  if (/Réseau|Vidéo|informat/i.test(s)) return 'it'
  return 'def'
}

export function edlChecklistItems(service: string) {
  return CHK[edlCategoryForService(service)] || CHK.def
}

export type EdlPhoto = { src: string; cap: string }

export type EdlRapport = {
  st: 'draft' | 'valid'
  savedAt?: string
  validAt?: string
  gen: {
    date: string
    heure: string
    duree: string
    presents: string
  }
  site: {
    adr: string
    type: string
    acces: string
    contact: string
    tel: string
  }
  items: Record<string, string>
  etat: string
  obs: string
  compl: string
  photos: EdlPhoto[]
  valid: {
    nom: string
    date: string
    ok: boolean
  }
}

export function emptyEdlRapport(opts: {
  service: string
  siteAdr?: string
  siteContact?: string
  siteTel?: string
  superviseurNom?: string
}): EdlRapport {
  const items: Record<string, string> = {}
  for (const k of edlChecklistItems(opts.service)) items[k] = ''
  const today = new Date().toISOString().slice(0, 10)
  return {
    st: 'draft',
    gen: {
      date: today,
      heure: '09:00',
      duree: '2 h',
      presents: opts.siteContact || '',
    },
    site: {
      adr: opts.siteAdr || '',
      type: 'Bureaux',
      acces: '',
      contact: opts.siteContact || '',
      tel: opts.siteTel || '',
    },
    items,
    etat: '',
    obs: '',
    compl: '',
    photos: [],
    valid: {
      nom: opts.superviseurNom || '',
      date: today,
      ok: false,
    },
  }
}
