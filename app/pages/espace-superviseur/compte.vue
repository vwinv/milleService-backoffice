<template>
  <div>
    <div class="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <p class="text-[13px] font-semibold text-[#5B6180]">Profil</p>
        <h1 class="mt-1 text-[28px] font-extrabold tracking-tight text-[#020B51] sm:text-[34px]">
          Mon
          <span class="rounded-[12px] bg-[#E1E7FF] px-2 py-0.5 text-[#2149C4]">compte</span>
        </h1>
      </div>
      <button
        type="button"
        class="inline-flex h-11 items-center gap-2 rounded-full border border-[#E2E5EF] bg-white px-5 text-sm font-semibold text-[#020B51] hover:bg-[#F8F9FD]"
        @click="logout"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M16 17l5-5-5-5M21 12H9" />
        </svg>
        Se déconnecter
      </button>
    </div>

    <section class="superviseur-compte-banner" aria-label="Résumé du profil">
      <div class="superviseur-compte-banner__blob" aria-hidden="true" />
      <div class="superviseur-compte-banner__row">
        <div class="superviseur-compte-banner__identity">
          <span class="superviseur-compte-banner__avatar">{{ initials }}</span>
          <div class="superviseur-compte-banner__copy">
            <p class="superviseur-compte-banner__role">Superviseur Mille Services</p>
            <p class="superviseur-compte-banner__name">{{ displayName }}</p>
            <p class="superviseur-compte-banner__meta">{{ bannerMeta }}</p>
          </div>
        </div>
        <div class="superviseur-compte-banner__stats">
          <div
            v-for="card in statCards"
            :key="card.label"
            class="superviseur-compte-banner__stat"
          >
            <span class="superviseur-compte-banner__stat-label">{{ card.label }}</span>
            <span class="superviseur-compte-banner__stat-value">{{ card.value }}</span>
          </div>
        </div>
      </div>
    </section>

    <div class="mt-4 grid gap-4 xl:grid-cols-3">
      <!-- Informations personnelles -->
      <section class="rounded-[28px] border border-[#E8EBF5] bg-white p-5 sm:p-6">
        <h2 class="text-[17px] font-extrabold text-[#020B51]">Informations personnelles</h2>
        <form class="mt-5 space-y-3.5" @submit.prevent="saveProfil">
          <label class="block">
            <span class="mb-1.5 block text-[12px] font-semibold text-[#8B8EA3]">Nom complet</span>
            <input
              :value="displayName"
              type="text"
              disabled
              class="h-11 w-full cursor-not-allowed rounded-[14px] border border-[#E2E5EF] bg-[#F5F6FB] px-3.5 text-sm font-semibold text-[#5B6180]"
            >
          </label>
          <label class="block">
            <span class="mb-1.5 block text-[12px] font-semibold text-[#8B8EA3]">Zone supervisée</span>
            <input
              :value="zoneLabel || '—'"
              type="text"
              disabled
              class="h-11 w-full cursor-not-allowed rounded-[14px] border border-[#E2E5EF] bg-[#F5F6FB] px-3.5 text-sm font-semibold text-[#5B6180]"
            >
          </label>
          <p class="text-[12px] text-[#8B8EA3]">
            Le nom et la zone sont gérés par l’administration.
          </p>
          <label class="block">
            <span class="mb-1.5 block text-[12px] font-semibold text-[#8B8EA3]">Téléphone</span>
            <input
              v-model="profil.telephone"
              type="tel"
              autocomplete="tel"
              class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]"
              placeholder="+221 …"
            >
          </label>
          <label class="block">
            <span class="mb-1.5 block text-[12px] font-semibold text-[#8B8EA3]">E-mail</span>
            <input
              v-model="profil.email"
              type="email"
              autocomplete="email"
              required
              class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]"
            >
          </label>
          <p v-if="profilErr" class="text-sm font-medium text-red-600">{{ profilErr }}</p>
          <p v-if="profilOk" class="text-sm font-medium text-emerald-700">{{ profilOk }}</p>
          <button
            type="submit"
            class="inline-flex h-11 items-center justify-center rounded-full bg-[#020B51] px-5 text-sm font-semibold text-white disabled:opacity-50"
            :disabled="profilBusy"
          >
            {{ profilBusy ? 'Enregistrement…' : 'Enregistrer' }}
          </button>
        </form>
      </section>

      <!-- Mot de passe -->
      <section class="rounded-[28px] border border-[#E8EBF5] bg-white p-5 sm:p-6">
        <h2 class="text-[17px] font-extrabold text-[#020B51]">Mot de passe</h2>
        <form class="mt-5 space-y-3.5" @submit.prevent="changePassword">
          <label class="block">
            <span class="mb-1.5 block text-[12px] font-semibold text-[#8B8EA3]">Mot de passe actuel</span>
            <input
              v-model="pwd.current"
              type="password"
              autocomplete="current-password"
              required
              class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]"
            >
          </label>
          <label class="block">
            <span class="mb-1.5 block text-[12px] font-semibold text-[#8B8EA3]">Nouveau mot de passe</span>
            <input
              v-model="pwd.next"
              type="password"
              autocomplete="new-password"
              minlength="8"
              required
              class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]"
            >
          </label>
          <label class="block">
            <span class="mb-1.5 block text-[12px] font-semibold text-[#8B8EA3]">
              Confirmer le nouveau mot de passe
            </span>
            <input
              v-model="pwd.confirm"
              type="password"
              autocomplete="new-password"
              minlength="8"
              required
              class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]"
            >
          </label>
          <p v-if="pwdErr" class="text-sm font-medium text-red-600">{{ pwdErr }}</p>
          <p v-if="pwdOk" class="text-sm font-medium text-emerald-700">{{ pwdOk }}</p>
          <button
            type="submit"
            class="inline-flex h-11 items-center justify-center rounded-full bg-[#020B51] px-5 text-sm font-semibold text-white disabled:opacity-50"
            :disabled="pwdBusy"
          >
            {{ pwdBusy ? 'Modification…' : 'Modifier le mot de passe' }}
          </button>
        </form>
      </section>

      <!-- Paramètres -->
      <section class="rounded-[28px] border border-[#E8EBF5] bg-white p-5 sm:p-6">
        <h2 class="text-[17px] font-extrabold text-[#020B51]">Paramètres du compte</h2>

        <div class="mt-5">
          <p class="text-[12px] font-bold uppercase tracking-wide text-[#8B8EA3]">Notifications</p>
          <ul class="mt-3 space-y-3">
            <li
              v-for="item in notifItems"
              :key="item.key"
              class="flex items-center justify-between gap-3"
            >
              <span class="text-sm font-semibold text-[#020B51]">{{ item.label }}</span>
              <button
                type="button"
                role="switch"
                class="relative h-7 w-12 shrink-0 rounded-full transition"
                :class="prefs[item.key] ? 'bg-[#020B51]' : 'bg-[#D8DCE8]'"
                :aria-checked="prefs[item.key]"
                @click="togglePref(item.key)"
              >
                <span
                  class="absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition"
                  :class="prefs[item.key] ? 'left-[22px]' : 'left-0.5'"
                />
              </button>
            </li>
          </ul>
        </div>

        <div class="mt-6 border-t border-[#F1F2F7] pt-5">
          <p class="text-[12px] font-bold uppercase tracking-wide text-[#8B8EA3]">Canaux</p>
          <ul class="mt-3 space-y-4">
            <li class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="text-sm font-semibold text-[#020B51]">Recevoir aussi par e-mail</p>
                <p class="mt-0.5 truncate text-[12px] text-[#8B8EA3]">
                  {{ profil.email || '—' }}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                class="relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition"
                :class="prefs.canalEmail ? 'bg-[#020B51]' : 'bg-[#D8DCE8]'"
                :aria-checked="prefs.canalEmail"
                @click="togglePref('canalEmail')"
              >
                <span
                  class="absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition"
                  :class="prefs.canalEmail ? 'left-[22px]' : 'left-0.5'"
                />
              </button>
            </li>
            <li class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="text-sm font-semibold text-[#020B51]">Recevoir aussi par SMS</p>
                <p class="mt-0.5 truncate text-[12px] text-[#8B8EA3]">
                  {{ profil.telephone || '—' }}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                class="relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition"
                :class="prefs.canalSms ? 'bg-[#020B51]' : 'bg-[#D8DCE8]'"
                :aria-checked="prefs.canalSms"
                @click="togglePref('canalSms')"
              >
                <span
                  class="absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition"
                  :class="prefs.canalSms ? 'left-[22px]' : 'left-0.5'"
                />
              </button>
            </li>
          </ul>
        </div>

        <div class="mt-6 border-t border-[#F1F2F7] pt-5">
          <label class="block">
            <span class="mb-1.5 block text-[12px] font-bold uppercase tracking-wide text-[#8B8EA3]">
              Langue de l’interface
            </span>
            <select
              v-model="prefs.langue"
              class="h-11 w-full rounded-[14px] border border-[#E2E5EF] bg-white px-3.5 text-sm font-semibold text-[#020B51] outline-none focus:border-[#020B51]"
              @change="persistPrefs"
            >
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>
          </label>
        </div>

        <div class="mt-6 border-t border-[#F1F2F7] pt-5">
          <p class="text-[12px] font-bold uppercase tracking-wide text-[#8B8EA3]">
            Application
          </p>
          <div class="mt-3 flex gap-3 rounded-[18px] bg-[#F5F7FE] p-4">
            <span
              class="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border border-[#E2E5EF] bg-white"
            >
              <img src="/pwa/icon-192.png?v=4" alt="" class="h-full w-full object-contain">
            </span>
            <div class="min-w-0 flex-1">
              <p class="text-sm font-extrabold text-[#020B51]">Mille Services — Superviseur</p>
              <p class="mt-0.5 text-[12px] leading-relaxed text-[#5B6180]">
                Ajoutez une icône sur votre bureau ou téléphone : l’espace s’ouvre comme une appli, sans barre du navigateur.
              </p>
            </div>
          </div>
          <div class="mt-3.5 flex flex-wrap gap-2.5">
            <button
              v-if="!appInstalled"
              type="button"
              class="inline-flex h-11 items-center gap-2 rounded-full bg-[#020B51] px-5 text-sm font-semibold text-white disabled:opacity-50"
              :disabled="shortcutBusy"
              @click="installSuperviseurApp"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v12M7 10l5 5 5-5M5 21h14" />
              </svg>
              {{
                shortcutBusy
                  ? 'Installation…'
                  : canPromptInstall
                    ? 'Installer l’application'
                    : 'Comment installer l’application'
              }}
            </button>
            <template v-else>
              <span
                class="inline-flex h-11 items-center gap-2 rounded-full bg-[#E3F6EA] px-4 text-[13px] font-semibold text-[#1E7A4A]"
              >
                <span class="h-1.5 w-1.5 rounded-full bg-current" />
                Application installée
              </span>
              <button
                type="button"
                class="inline-flex h-11 items-center gap-2 rounded-full border border-[#F0B4B4] bg-[#FDECEC] px-5 text-sm font-semibold text-[#B42318]"
                @click="openUninstallHelp"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M9 7V5h6v2M8 7l1 12h6l1-12" />
                </svg>
                Désinstaller
              </button>
            </template>
          </div>

          <p v-if="shortcutMsg" class="mt-2 text-sm font-medium text-emerald-700">{{ shortcutMsg }}</p>
          <p v-if="shortcutErr" class="mt-2 text-sm font-medium text-red-600">{{ shortcutErr }}</p>
        </div>
      </section>
    </div>

    <Teleport to="body">
      <div
        v-if="installHelpOpen"
        class="fixed inset-0 z-[120] flex items-end justify-center bg-[#020B51]/55 p-4 sm:items-center"
        @click.self="installHelpOpen = false"
      >
        <div class="w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[12px] font-bold uppercase tracking-wide text-[#8B8EA3]">
                {{ helpMode === 'uninstall' ? 'Désinstallation' : 'Installation' }}
              </p>
              <h3 class="mt-1 text-[18px] font-extrabold text-[#020B51]">
                {{
                  helpMode === 'uninstall'
                    ? 'Retirer l’application Superviseur'
                    : 'Ajouter Superviseur comme une app'
                }}
              </h3>
            </div>
            <button
              type="button"
              class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F3F5FC] text-[#020B51]"
              aria-label="Fermer"
              @click="installHelpOpen = false"
            >
              ×
            </button>
          </div>

          <p
            v-if="helpMode === 'uninstall'"
            class="mt-3 text-[13px] leading-relaxed text-[#5B6180]"
          >
            Le navigateur n’autorise pas la désinstallation automatique. Suivez ces étapes sur votre appareil :
          </p>

          <ol class="mt-5 space-y-3 text-[14px] leading-relaxed text-[#020B51]">
            <li
              v-for="(step, i) in helpSteps"
              :key="i"
              class="flex gap-3 rounded-[16px] bg-[#F8F9FD] px-3.5 py-3"
            >
              <span
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-white"
                :class="helpMode === 'uninstall' ? 'bg-[#B42318]' : 'bg-[#020B51]'"
              >
                {{ i + 1 }}
              </span>
              <span>{{ step }}</span>
            </li>
          </ol>

          <button
            type="button"
            class="mt-5 inline-flex h-11 w-full items-center justify-center rounded-full text-sm font-semibold text-white"
            :class="helpMode === 'uninstall' ? 'bg-[#B42318]' : 'bg-[#020B51]'"
            @click="installHelpOpen = false"
          >
            J’ai compris
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import {
  formatSuperviseurDate,
  useSuperviseurEspace,
} from '~/composables/useSuperviseurEspace'
import { useSuperviseurApi } from '~/composables/useSuperviseurApi'
import {
  getSuperviseurAccessToken,
  setSuperviseurSession,
  useSuperviseurSession,
} from '~/composables/useSuperviseurSession'
import { useSuperviseurPwa } from '~/composables/useSuperviseurPwa'

definePageMeta({ layout: 'espace-superviseur' })

type PrefKey =
  | 'notifNouvelles'
  | 'notifAffectations'
  | 'notifStatut'
  | 'notifClotures'
  | 'canalEmail'
  | 'canalSms'

type Prefs = Record<PrefKey, boolean> & { langue: string }

const DEFAULT_PREFS: Prefs = {
  notifNouvelles: true,
  notifAffectations: true,
  notifStatut: true,
  notifClotures: true,
  canalEmail: true,
  canalSms: false,
  langue: 'fr',
}

const notifItems: { key: PrefKey; label: string }[] = [
  { key: 'notifNouvelles', label: 'Nouvelles demandes' },
  { key: 'notifAffectations', label: 'Affectations à mon profil' },
  { key: 'notifStatut', label: 'Changements de statut' },
  { key: 'notifClotures', label: 'Fins et clôtures de prestation' },
]

const {
  dashboard,
  displayName,
  zoneLabel,
  loadDashboard,
  logout,
} = useSuperviseurEspace()
const { sessionUser } = useSuperviseurSession()
const { fetchSuperviseurApi } = useSuperviseurApi()

const profil = reactive({ telephone: '', email: '' })
const profilBusy = ref(false)
const profilErr = ref('')
const profilOk = ref('')

const pwd = reactive({ current: '', next: '', confirm: '' })
const pwdBusy = ref(false)
const pwdErr = ref('')
const pwdOk = ref('')

const prefs = reactive<Prefs>({ ...DEFAULT_PREFS })

const {
  installed: appInstalled,
  canPrompt: canPromptInstall,
  detectInstalled,
  promptInstall,
} = useSuperviseurPwa()

const shortcutBusy = ref(false)
const shortcutMsg = ref('')
const shortcutErr = ref('')
const installHelpOpen = ref(false)
const helpMode = ref<'install' | 'uninstall'>('install')

const initials = computed(() => {
  const parts = displayName.value.trim().split(/\s+/).filter(Boolean)
  return (
    parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'S'
  )
})

const stats = computed(() => ({
  recus: dashboard.value?.stats.recus ?? 0,
  termines: dashboard.value?.stats.termines ?? 0,
  enCours: dashboard.value?.stats.enCours ?? 0,
}))

const depuisLabel = computed(() =>
  formatSuperviseurDate(dashboard.value?.superviseur.startedAt),
)

const bannerMeta = computed(() => {
  const zones = (dashboard.value?.superviseur.zones || []).filter(Boolean)
  const parts: string[] = []
  if (zones.length) parts.push(zones.join(' · '))
  if (depuisLabel.value) parts.push(`depuis le ${depuisLabel.value}`)
  return parts.join(' · ') || '—'
})

const statCards = computed(() => [
  { label: 'Demandes', value: stats.value.recus },
  { label: 'Rapports', value: stats.value.termines },
  { label: 'En cours', value: stats.value.enCours },
])

function prefsKey() {
  return `ms_superviseur_prefs_${sessionUser.value?.id || 'anon'}`
}

function loadPrefs() {
  if (!import.meta.client) return
  try {
    const raw = localStorage.getItem(prefsKey())
    if (!raw) return
    const parsed = JSON.parse(raw) as Partial<Prefs>
    Object.assign(prefs, { ...DEFAULT_PREFS, ...parsed })
  } catch {
    /* ignore */
  }
}

function persistPrefs() {
  if (!import.meta.client) return
  localStorage.setItem(prefsKey(), JSON.stringify({ ...prefs }))
}

function togglePref(key: PrefKey) {
  prefs[key] = !prefs[key]
  persistPrefs()
}

function isIosDevice() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

const installHelpSteps = computed(() => {
  if (isIosDevice()) {
    return [
      'Ouvrez cette page dans Safari (pas Chrome).',
      'Touchez le bouton Partager (carré avec une flèche vers le haut).',
      'Choisissez « Sur l’écran d’accueil », puis Ajouter.',
      'L’icône « Superviseur » apparaît sur votre écran : touchez-la pour ouvrir l’app.',
    ]
  }
  if (/Android/i.test(navigator.userAgent || '')) {
    return [
      'Touchez le menu ⋮ en haut à droite de Chrome.',
      'Choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».',
      'Validez : l’icône « Superviseur » s’ajoute à votre téléphone.',
    ]
  }
  return [
    'Sur Chrome ou Edge, regardez la barre d’adresse : une icône d’installation (écran / ⊕) peut apparaître à droite.',
    'Sinon ouvrez le menu ⋮ (trois points) → « Installer Mille Services — Superviseur » ou « Applications » → Installer.',
    'Une fenêtre s’ouvre : cliquez Installer. L’app apparaît dans le Dock / le menu Démarrer.',
  ]
})

const uninstallHelpSteps = computed(() => {
  if (isIosDevice()) {
    return [
      'Sur l’écran d’accueil, maintenez l’icône « Superviseur ».',
      'Touchez « Supprimer l’app » (ou l’icône −).',
      'Confirmez la suppression.',
    ]
  }
  if (/Android/i.test(navigator.userAgent || '')) {
    return [
      'Maintenez l’icône « Superviseur » sur l’écran d’accueil.',
      'Choisissez « Désinstaller » ou glissez vers « Désinstaller ».',
      'Ou : Paramètres Android → Applications → Superviseur → Désinstaller.',
    ]
  }
  const isMac = /Mac/i.test(navigator.platform || navigator.userAgent || '')
  if (isMac) {
    return [
      'Ouvrez le Finder → Applications (ou le Launchpad).',
      'Trouvez « Mille Services — Superviseur » ou « Superviseur ».',
      'Glissez l’app vers la Corbeille, ou clic droit → Déplacer dans la Corbeille.',
      'Vous pouvez aussi : Chrome → menu ⋮ → Désinstaller Mille Services — Superviseur…',
    ]
  }
  return [
    'Clic droit sur l’icône Superviseur (bureau / menu Démarrer) → Désinstaller.',
    'Ou dans Chrome / Edge : menu ⋮ → Désinstaller Mille Services — Superviseur…',
    'Ou Paramètres Windows → Applications → Superviseur → Désinstaller.',
  ]
})

const helpSteps = computed(() =>
  helpMode.value === 'uninstall' ? uninstallHelpSteps.value : installHelpSteps.value,
)

function openUninstallHelp() {
  helpMode.value = 'uninstall'
  installHelpOpen.value = true
}

async function installSuperviseurApp() {
  if (!import.meta.client) return
  shortcutBusy.value = true
  shortcutMsg.value = ''
  shortcutErr.value = ''
  helpMode.value = 'install'
  try {
    if (detectInstalled()) {
      shortcutMsg.value = 'L’application est déjà ouverte en mode app.'
      return
    }

    const outcome = await promptInstall()
    if (outcome === 'accepted') {
      shortcutMsg.value =
        'Application installée. Ouvrez « Superviseur » depuis votre bureau ou l’écran d’accueil.'
      return
    }
    if (outcome === 'dismissed') {
      shortcutErr.value = 'Installation annulée.'
      return
    }

    installHelpOpen.value = true
  } catch {
    installHelpOpen.value = true
  } finally {
    shortcutBusy.value = false
  }
}

function syncProfilFromDashboard() {
  const s = dashboard.value?.superviseur
  profil.telephone = s?.telephone || ''
  profil.email =
    s?.email ||
    sessionUser.value?.email ||
    ''
}

function apiErrorMessage(e: unknown) {
  const err = e as { data?: { message?: string | string[] }; message?: string }
  const msg = err?.data?.message
  if (Array.isArray(msg)) return msg.join(' ')
  return msg || err?.message || 'Action impossible'
}

async function saveProfil() {
  profilErr.value = ''
  profilOk.value = ''
  profilBusy.value = true
  try {
    const res = await fetchSuperviseurApi<{
      superviseur: {
        id: string
        displayName: string
        email: string
        telephone: string | null
        zones: string[]
        actif: boolean
        disponible?: boolean
        startedAt?: string
      }
      message?: string
    }>('/superviseur/me', {
      method: 'PATCH',
      body: {
        telephone: profil.telephone,
        email: profil.email,
      },
    })
    if (dashboard.value) {
      dashboard.value = {
        ...dashboard.value,
        superviseur: {
          ...dashboard.value.superviseur,
          ...res.superviseur,
        },
      }
    }
    if (sessionUser.value) {
      setSuperviseurSession(getSuperviseurAccessToken() || '', {
        ...sessionUser.value,
        email: res.superviseur.email,
        superviseur: {
          id: res.superviseur.id,
          displayName: res.superviseur.displayName,
          telephone: res.superviseur.telephone,
          actif: res.superviseur.actif,
          disponible: res.superviseur.disponible,
          zones: res.superviseur.zones,
        },
      })
    }
    profilOk.value = res.message || 'Profil mis à jour.'
  } catch (e) {
    profilErr.value = apiErrorMessage(e)
  } finally {
    profilBusy.value = false
  }
}

async function changePassword() {
  pwdErr.value = ''
  pwdOk.value = ''
  if (pwd.next.length < 8) {
    pwdErr.value = 'Le nouveau mot de passe doit contenir au moins 8 caractères.'
    return
  }
  if (pwd.next !== pwd.confirm) {
    pwdErr.value = 'La confirmation ne correspond pas.'
    return
  }
  pwdBusy.value = true
  try {
    const res = await fetchSuperviseurApi<{ message?: string }>(
      '/superviseur/me/password',
      {
        method: 'PATCH',
        body: {
          currentPassword: pwd.current,
          newPassword: pwd.next,
        },
      },
    )
    pwd.current = ''
    pwd.next = ''
    pwd.confirm = ''
    pwdOk.value = res.message || 'Mot de passe mis à jour.'
  } catch (e) {
    pwdErr.value = apiErrorMessage(e)
  } finally {
    pwdBusy.value = false
  }
}

onMounted(async () => {
  loadPrefs()
  detectInstalled()
  await loadDashboard()
  syncProfilFromDashboard()
})

watch(
  () => dashboard.value?.superviseur,
  () => syncProfilFromDashboard(),
)

useSeoMeta({ title: 'Mon compte superviseur — Mille Services' })
</script>

<style scoped>
.superviseur-compte-banner {
  position: relative;
  overflow: hidden;
  border-radius: 28px;
  background: #020b52;
  color: #fff;
  padding: 24px 32px;
  min-height: 120px;
}

.superviseur-compte-banner__blob {
  position: absolute;
  right: -88px;
  top: 50%;
  width: 280px;
  height: 280px;
  border-radius: 999px;
  background: #2b4494;
  opacity: 0.7;
  transform: translateY(-50%);
  pointer-events: none;
}

.superviseur-compte-banner__row {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px 24px;
}

.superviseur-compte-banner__identity {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 18px;
}

.superviseur-compte-banner__avatar {
  display: inline-flex;
  width: 70px;
  height: 70px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  border: 3.5px solid #ffc000;
  background: #fff6d0;
  color: #020b51;
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.02em;
  box-sizing: border-box;
}

.superviseur-compte-banner__copy {
  min-width: 0;
}

.superviseur-compte-banner__role {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.2;
  color: #7a82c1;
}

.superviseur-compte-banner__name {
  margin: 2px 0 0;
  font-size: 28px;
  font-weight: 800;
  line-height: 1.12;
  letter-spacing: -0.03em;
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.superviseur-compte-banner__meta {
  margin: 5px 0 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.3;
  color: #9aa3d4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.superviseur-compte-banner__stats {
  display: flex;
  flex-shrink: 0;
  gap: 12px;
}

.superviseur-compte-banner__stat {
  width: 104px;
  min-height: 78px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.1);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.07);
  padding: 12px 14px 14px;
}

.superviseur-compte-banner__stat-label {
  display: block;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.2;
  color: rgba(255, 255, 255, 0.82);
}

.superviseur-compte-banner__stat-value {
  display: block;
  margin-top: 8px;
  font-size: 30px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.04em;
  font-variant-numeric: tabular-nums;
  color: #fff;
}

@media (max-width: 640px) {
  .superviseur-compte-banner {
    padding: 18px 16px;
    border-radius: 22px;
  }

  .superviseur-compte-banner__avatar {
    width: 58px;
    height: 58px;
    font-size: 17px;
  }

  .superviseur-compte-banner__name {
    font-size: 22px;
  }

  .superviseur-compte-banner__stat {
    width: 88px;
    min-height: 70px;
    padding: 10px 12px 12px;
  }

  .superviseur-compte-banner__stat-value {
    font-size: 24px;
  }
}
</style>
