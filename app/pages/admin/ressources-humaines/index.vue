<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <span
          class="inline-flex items-center gap-2 rounded-full border border-[#DDE3FF] bg-white px-3.5 py-[7px] text-[12px] font-semibold text-[#3448C5]"
        >
          <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
          Ressources humaines
        </span>
        <h1 class="mt-2.5 text-[28px] font-bold leading-tight text-[#020B51] sm:text-[32px]">
          Équipe
          <span class="rounded-[14px] bg-[#6B8CFF] px-[0.28em] text-white">terrain</span>
        </h1>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-full bg-[#020B51] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#020B51]/90"
        @click="openCreate"
      >
        <span class="text-lg leading-none">+</span>
        {{ activeTab === 'superviseurs' ? 'Ajouter un superviseur' : 'Ajouter un prestataire' }}
      </button>
    </div>

    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="admin-filter-pill"
          :class="activeTab === 'superviseurs' ? 'admin-filter-pill-active' : 'admin-filter-pill-idle'"
          @click="activeTab = 'superviseurs'"
        >
          Superviseurs · {{ stats.total }}
        </button>
        <button
          type="button"
          class="admin-filter-pill"
          :class="activeTab === 'prestataires' ? 'admin-filter-pill-active' : 'admin-filter-pill-idle'"
          @click="activeTab = 'prestataires'"
        >
          Prestataires · {{ stats.prestataires }}
        </button>
      </div>
      <label class="relative block w-full max-w-md">
        <input
          v-model="searchQ"
          type="search"
          :placeholder="activeTab === 'superviseurs' ? 'Rechercher un superviseur…' : 'Rechercher un prestataire…'"
          class="h-11 w-full rounded-full border border-[#E4E6F0] bg-white pl-11 pr-4 text-sm text-[#020B51] outline-none placeholder:text-[#8B8EA3] focus:border-[#020B51]/30"
        >
        <span class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8B8EA3]">
          <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path stroke-linecap="round" d="m20 20-3.5-3.5" />
          </svg>
        </span>
      </label>
    </div>

    <div
      v-if="errorMsg"
      class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
    >
      {{ errorMsg }}
    </div>

    <section v-show="activeTab === 'superviseurs'" class="admin-table-card">
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Superviseur</th>
              <th>Téléphone</th>
              <th>Zone supervisée</th>
              <th>Affectées</th>
              <th>En cours</th>
              <th>Depuis le</th>
              <th>Statut</th>
              <th class="admin-table-action">Voir</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loadingSup" class="admin-table-empty">
              <td colspan="8" class="px-5 py-10 text-center text-[#8B8EA3]">Chargement…</td>
            </tr>
            <tr v-else-if="!superviseurs.length" class="admin-table-empty">
              <td colspan="8" class="px-5 py-10 text-center text-[#8B8EA3]">
                Aucun superviseur. Ajoutez-en un pour commencer.
              </td>
            </tr>
            <tr v-for="(row, index) in superviseurs" :key="row.id">
              <td>
                <div class="flex items-center gap-3">
                  <div
                    class="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full text-[12px] font-bold text-[#020B51]"
                    :style="{ background: avatarColor(index) }"
                  >
                    {{ initials(row.displayName) }}
                  </div>
                  <div class="min-w-0">
                    <p class="truncate font-semibold text-[#020B51]">{{ row.displayName }}</p>
                    <p class="truncate text-[12px] text-[#8B8EA3]">{{ row.email }}</p>
                  </div>
                </div>
              </td>
              <td class="text-[#5B6180]">{{ row.telephone || '—' }}</td>
              <td class="text-[#5B6180]">{{ formatZones(row.zones) }}</td>
              <td class="font-semibold text-[#020B51]">{{ formatInt(row.affectees) }}</td>
              <td class="text-[#5B6180]">{{ formatInt(row.enCours) }}</td>
              <td class="text-[#5B6180]">{{ formatDate(row.startedAt) }}</td>
              <td>
                <span
                  class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
                  :class="row.actif ? 'bg-[#E7F7EE] text-[#127A45]' : 'bg-[#EEF0F4] text-[#5B6180]'"
                >
                  <i
                    class="h-2 w-2 rounded-full"
                    :class="row.actif ? 'bg-[#22A35A]' : 'bg-[#8B8EA3]'"
                    aria-hidden="true"
                  />
                  {{ row.statut }}
                </span>
              </td>
              <td class="admin-table-action">
                <AdminViewButton
                  :to="`/admin/ressources-humaines/superviseurs/${row.id}`"
                  title="Voir le superviseur"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section v-show="activeTab === 'prestataires'" class="admin-table-card">
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Prestataire</th>
              <th>Téléphone</th>
              <th>Métier</th>
              <th>Quartier</th>
              <th>Affectées</th>
              <th>En cours</th>
              <th>Statut</th>
              <th class="admin-table-action">Voir</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loadingPrest" class="admin-table-empty">
              <td colspan="8" class="px-5 py-10 text-center text-[#8B8EA3]">Chargement…</td>
            </tr>
            <tr v-else-if="!prestataires.length" class="admin-table-empty">
              <td colspan="8" class="px-5 py-10 text-center text-[#8B8EA3]">
                Aucun prestataire salarié. Ajoutez-en un pour les prestations entreprise.
              </td>
            </tr>
            <tr v-for="(p, index) in prestataires" :key="p.id">
              <td>
                <div class="flex items-center gap-3">
                  <div
                    class="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full text-[12px] font-bold text-[#020B51]"
                    :style="{ background: avatarColor(index + 3) }"
                  >
                    {{ initials(p.displayName) }}
                  </div>
                  <div class="min-w-0">
                    <p class="truncate font-semibold text-[#020B51]">{{ p.displayName }}</p>
                    <p class="text-[11px] text-[#8B8EA3]">Salarié MS · sans wallet</p>
                  </div>
                </div>
              </td>
              <td class="text-[#5B6180]">{{ p.telephone || '—' }}</td>
              <td class="font-semibold text-[#020B51]">{{ p.metier || '—' }}</td>
              <td class="text-[#5B6180]">{{ p.quartier || '—' }}</td>
              <td class="font-semibold text-[#020B51]">{{ formatInt(p.affectees) }}</td>
              <td class="text-[#5B6180]">{{ formatInt(p.enCours) }}</td>
              <td>
                <span
                  class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
                  :class="p.actif ? 'bg-[#E7F7EE] text-[#127A45]' : 'bg-[#EEF0F4] text-[#5B6180]'"
                >
                  <i
                    class="h-2 w-2 rounded-full"
                    :class="p.actif ? 'bg-[#22A35A]' : 'bg-[#8B8EA3]'"
                    aria-hidden="true"
                  />
                  {{ p.statut }}
                </span>
              </td>
              <td class="admin-table-action">
                <AdminViewButton
                  :to="`/admin/ressources-humaines/prestataires/${p.id}`"
                  title="Voir le prestataire"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Modal superviseur -->
    <Teleport to="body">
      <div
        v-if="createOpen && activeTab === 'superviseurs'"
        class="fixed inset-0 z-[10050] flex items-center justify-center bg-[#140C44]/50 p-4 backdrop-blur-md"
        @click.self="closeCreate"
      >
        <form
          class="relative w-full max-w-md rounded-[24px] bg-white p-6 shadow-xl"
          @submit.prevent="submitCreateSuperviseur"
        >
        <button
          type="button"
          class="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full text-[#8B8EA3] hover:bg-[#F3F5FC]"
          aria-label="Fermer"
          @click="closeCreate"
        >
          ×
        </button>
        <h3 class="pr-8 text-lg font-bold text-[#020B51]">Ajouter un superviseur</h3>
        <p class="mt-1 text-sm text-[#5B6180]">
          Un compte est créé automatiquement et un e-mail d’accès est envoyé.
        </p>

        <label class="mt-4 block text-sm font-semibold text-[#020B51]">
          Prénom et nom
          <input
            v-model="supForm.displayName"
            type="text"
            required
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
            placeholder="Prénom et nom"
          >
        </label>
        <label class="mt-3 block text-sm font-semibold text-[#020B51]">
          Téléphone
          <input
            v-model="supForm.telephone"
            type="tel"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
            placeholder="+221 77 000 00 00"
          >
        </label>
        <label class="mt-3 block text-sm font-semibold text-[#020B51]">
          E-mail
          <input
            v-model="supForm.email"
            type="email"
            required
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
            placeholder="prenom.nom@mille-services.com"
          >
        </label>
        <label class="mt-3 block text-sm font-semibold text-[#020B51]">
          Zone supervisée
          <input
            v-model="supForm.zonesText"
            type="text"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
            placeholder="Ex : Mermoz - Sacré-Cœur"
          >
        </label>

        <p v-if="createError" class="mt-3 text-sm text-rose-600">{{ createError }}</p>
        <p v-if="createOk" class="mt-3 text-sm text-emerald-600">{{ createOk }}</p>

          <div class="mt-5 flex justify-end gap-2">
            <button
              type="button"
              class="rounded-full border border-[#E2E5EF] px-4 py-2.5 text-sm font-semibold text-[#5B6180] hover:bg-[#F3F5FC]"
              @click="closeCreate"
            >
              Annuler
            </button>
            <button
              type="submit"
              class="rounded-full bg-[#020B51] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              :disabled="creating"
            >
              {{ creating ? '…' : 'Ajouter' }}
            </button>
          </div>
        </form>
      </div>
    </Teleport>

    <!-- Modal prestataire interne -->
    <Teleport to="body">
      <div
        v-if="createOpen && activeTab === 'prestataires'"
        class="fixed inset-0 z-[10050] flex items-center justify-center bg-[#140C44]/50 p-4 backdrop-blur-md"
        @click.self="closeCreate"
      >
        <form
          class="relative w-full max-w-md rounded-[24px] bg-white p-6 shadow-xl"
          @submit.prevent="submitCreatePrestataire"
        >
        <button
          type="button"
          class="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full text-[#8B8EA3] hover:bg-[#F3F5FC]"
          aria-label="Fermer"
          @click="closeCreate"
        >
          ×
        </button>
        <h3 class="pr-8 text-lg font-bold text-[#020B51]">Ajouter un prestataire</h3>
        <p class="mt-1 text-sm text-[#5B6180]">
          Salarié Mille Services pour les prestations entreprise uniquement. Pas de wallet.
        </p>

        <label class="mt-4 block text-sm font-semibold text-[#020B51]">
          Prénom et nom
          <input
            v-model="prestForm.displayName"
            type="text"
            required
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
            placeholder="Prénom et nom"
          >
        </label>
        <label class="mt-3 block text-sm font-semibold text-[#020B51]">
          Téléphone
          <input
            v-model="prestForm.telephone"
            type="tel"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
            placeholder="+221 77 000 00 00"
          >
        </label>
        <label class="mt-3 block text-sm font-semibold text-[#020B51]">
          Métier
          <select
            v-model="prestForm.serviceId"
            required
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] bg-white px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
          >
            <option disabled value="">Choisir un métier</option>
            <option v-for="s in metiers" :key="s.id" :value="s.id">{{ s.libelle }}</option>
          </select>
        </label>
        <label class="mt-3 block text-sm font-semibold text-[#020B51]">
          Quartier
          <input
            v-model="prestForm.quartier"
            type="text"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
            placeholder="Ex : Mermoz - Sacré-Cœur"
          >
        </label>

          <p v-if="createError" class="mt-3 text-sm text-rose-600">{{ createError }}</p>
          <p v-if="createOk" class="mt-3 text-sm text-emerald-600">{{ createOk }}</p>

          <div class="mt-5 flex justify-end gap-2">
            <button
              type="button"
              class="rounded-full border border-[#E2E5EF] px-4 py-2.5 text-sm font-semibold text-[#5B6180] hover:bg-[#F3F5FC]"
              @click="closeCreate"
            >
              Annuler
            </button>
            <button
              type="submit"
              class="rounded-full bg-[#020B51] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              :disabled="creating"
            >
              {{ creating ? '…' : 'Ajouter' }}
            </button>
          </div>
        </form>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Ressources humaines' })

type Superviseur = {
  id: string
  displayName: string
  email: string
  telephone: string | null
  zones: string[]
  actif: boolean
  statut: string
  startedAt: string
  affectees: number
  enCours: number
}

type PrestataireInterne = {
  id: string
  displayName: string
  telephone: string | null
  metier: string | null
  quartier: string | null
  actif: boolean
  statut: string
  affectees: number
  enCours: number
}

type Metier = { id: string; libelle: string }

const { fetchAdminApi } = useAdminFetch()

const activeTab = ref<'superviseurs' | 'prestataires'>('superviseurs')
const loadingSup = ref(true)
const loadingPrest = ref(false)
const errorMsg = ref('')
const searchQ = ref('')
const superviseurs = ref<Superviseur[]>([])
const prestataires = ref<PrestataireInterne[]>([])
const metiers = ref<Metier[]>([])
const stats = reactive({ total: 0, prestataires: 0 })
let searchTimer: ReturnType<typeof setTimeout> | null = null

const createOpen = ref(false)
const creating = ref(false)
const createError = ref('')
const createOk = ref('')

const supForm = reactive({
  displayName: '',
  email: '',
  telephone: '',
  zonesText: '',
})

const prestForm = reactive({
  displayName: '',
  telephone: '',
  serviceId: '',
  quartier: '',
})

const AVATAR_COLORS = ['#D7E4FF', '#FFE6C7', '#D9F2E5', '#F3D9FF', '#FFE0E8', '#E8EEFF']

function avatarColor(index: number) {
  return AVATAR_COLORS[index % AVATAR_COLORS.length]
}

function initials(name: string) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase()
}

function formatZones(zones: string[]) {
  if (!zones?.length) return '—'
  return zones.join(' · ')
}

function formatInt(n: number) {
  return new Intl.NumberFormat('fr-FR').format(n || 0)
}

function formatDate(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

function parseZones(text: string) {
  return text
    .split(/\s*[·,;/|]\s*|\s+-\s+/)
    .map((z) => z.trim())
    .filter(Boolean)
}

function unwrap(response: unknown): Record<string, unknown> {
  if (!response || typeof response !== 'object') return {}
  const record = response as Record<string, unknown>
  const inner = record.data
  if (inner && typeof inner === 'object' && !Array.isArray(inner)) {
    return inner as Record<string, unknown>
  }
  return record
}

function extractErrorMessage(error: unknown) {
  if (typeof error !== 'object' || !error) return 'Création impossible.'
  const data = (error as { data?: unknown }).data
  if (typeof data === 'string' && data.trim()) return data
  if (data && typeof data === 'object') {
    const message = (data as { message?: unknown }).message
    if (typeof message === 'string' && message.trim()) return message
    if (Array.isArray(message) && message.length) return String(message[0])
  }
  return 'Création impossible.'
}

async function loadSuperviseurs() {
  loadingSup.value = true
  errorMsg.value = ''
  try {
    const query: Record<string, unknown> = {}
    if (searchQ.value.trim() && activeTab.value === 'superviseurs') {
      query.q = searchQ.value.trim()
    }
    const response = await fetchAdminApi<unknown>('/admin/superviseurs', { query })
    const payload = unwrap(response)
    superviseurs.value = Array.isArray(payload.items)
      ? (payload.items as Superviseur[])
      : []
    const s = (payload.stats || {}) as Record<string, number>
    stats.total = Number(s.total ?? superviseurs.value.length) || 0
    if (s.prestataires != null) stats.prestataires = Number(s.prestataires) || 0
  } catch {
    errorMsg.value = 'Impossible de charger les superviseurs.'
    superviseurs.value = []
  } finally {
    loadingSup.value = false
  }
}

async function loadPrestataires(force = false) {
  if (!force && loadingPrest.value) return
  loadingPrest.value = true
  if (activeTab.value === 'prestataires') errorMsg.value = ''
  try {
    const query: Record<string, unknown> = {}
    if (searchQ.value.trim() && activeTab.value === 'prestataires') {
      query.q = searchQ.value.trim()
    }
    const response = await fetchAdminApi<unknown>('/admin/prestataires-internes', { query })
    const payload = unwrap(response)
    prestataires.value = Array.isArray(payload.items)
      ? (payload.items as PrestataireInterne[])
      : []
    const s = (payload.stats || {}) as Record<string, number>
    stats.prestataires = Number(s.total ?? prestataires.value.length) || 0
  } catch {
    if (activeTab.value === 'prestataires') {
      errorMsg.value = 'Impossible de charger les prestataires.'
    }
    prestataires.value = []
  } finally {
    loadingPrest.value = false
  }
}

async function loadMetiers() {
  if (metiers.value.length) return
  try {
    const response = await fetchAdminApi<unknown>('/admin/services')
    const payload = unwrap(response)
    const items = Array.isArray(payload.items) ? payload.items : []
    metiers.value = items
      .map((raw) => {
        const s = raw as { id?: string; libelle?: string; actif?: boolean }
        return {
          id: String(s.id || ''),
          libelle: String(s.libelle || ''),
          actif: s.actif !== false,
        }
      })
      .filter((s) => s.id && s.libelle && s.actif !== false)
      .map(({ id, libelle }) => ({ id, libelle }))
  } catch {
    metiers.value = []
  }
}

function openCreate() {
  createError.value = ''
  createOk.value = ''
  if (activeTab.value === 'superviseurs') {
    supForm.displayName = ''
    supForm.email = ''
    supForm.telephone = ''
    supForm.zonesText = ''
  } else {
    prestForm.displayName = ''
    prestForm.telephone = ''
    prestForm.serviceId = metiers.value[0]?.id || ''
    prestForm.quartier = ''
    void loadMetiers()
  }
  createOpen.value = true
}

function closeCreate() {
  createOpen.value = false
}

async function submitCreateSuperviseur() {
  creating.value = true
  createError.value = ''
  createOk.value = ''
  try {
    const response = await fetchAdminApi<unknown>(
      '/admin/superviseurs',
      {
        body: {
          displayName: supForm.displayName.trim(),
          email: supForm.email.trim(),
          telephone: supForm.telephone.trim() || null,
          zones: parseZones(supForm.zonesText),
          actif: true,
        },
      },
      'POST',
    )
    const payload = unwrap(response)
    createOk.value =
      typeof payload.message === 'string'
        ? payload.message
        : 'Superviseur créé. Un e-mail d’accès a été envoyé.'
    await loadSuperviseurs()
    setTimeout(() => {
      createOpen.value = false
    }, 900)
  } catch (error) {
    createError.value = extractErrorMessage(error)
  } finally {
    creating.value = false
  }
}

async function submitCreatePrestataire() {
  creating.value = true
  createError.value = ''
  createOk.value = ''
  try {
    await fetchAdminApi(
      '/admin/prestataires-internes',
      {
        body: {
          displayName: prestForm.displayName.trim(),
          telephone: prestForm.telephone.trim() || null,
          serviceId: prestForm.serviceId || null,
          quartier: prestForm.quartier.trim() || null,
          actif: true,
        },
      },
      'POST',
    )
    createOk.value = 'Prestataire salarié ajouté.'
    await loadPrestataires(true)
    setTimeout(() => {
      createOpen.value = false
    }, 700)
  } catch (error) {
    createError.value = extractErrorMessage(error)
  } finally {
    creating.value = false
  }
}

watch(activeTab, (tab) => {
  searchQ.value = ''
  if (tab === 'prestataires') {
    void loadPrestataires(true)
    void loadMetiers()
  } else {
    void loadSuperviseurs()
  }
})

watch(searchQ, () => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    if (activeTab.value === 'superviseurs') void loadSuperviseurs()
    else void loadPrestataires(true)
  }, 280)
})

onMounted(() => {
  void loadSuperviseurs()
})

onActivated(() => {
  void loadSuperviseurs()
  if (activeTab.value === 'prestataires') void loadPrestataires(true)
})
</script>
