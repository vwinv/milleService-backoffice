<template>
  <div class="space-y-5">
    <AdminOffresTabs />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-[28px] font-bold leading-tight text-[#020B51] sm:text-[32px]">
          Offres
          <span class="rounded-[14px] bg-[#6B8CFF] px-[0.28em] text-white">entreprises</span>
        </h1>
        <p class="mt-1 text-sm text-[#8B8EA3]">
          Packs B2B (inclus, conditions, avantages) — distinct des abonnements prestataires.
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-full border border-[#E2E5EF] bg-white px-5 py-3 text-sm font-semibold text-[#020B51] shadow-sm transition hover:bg-[#F7F8FC] disabled:opacity-40"
          :disabled="seeding"
          @click="seed"
        >
          {{ seeding ? '…' : 'Réinitialiser catalogue' }}
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-full bg-[#020B51] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#020B51]/90"
          @click="openCreateModal"
        >
          <span class="text-lg leading-none">+</span>
          Ajouter une offre
        </button>
      </div>
    </div>

    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="f in filters"
          :key="f.key"
          type="button"
          class="admin-filter-pill"
          :class="statutFilter === f.key ? 'admin-filter-pill-active' : 'admin-filter-pill-idle'"
          @click="statutFilter = f.key"
        >
          {{ f.label }} · {{ f.count }}
        </button>
      </div>
      <label class="relative block w-full max-w-md">
        <input
          v-model="localSearch"
          type="search"
          placeholder="Rechercher une offre..."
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

    <p v-if="errorMsg" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
      {{ errorMsg }}
    </p>
    <p v-if="infoMsg" class="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
      {{ infoMsg }}
    </p>

    <section class="admin-table-card">
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Offre</th>
              <th>Prix</th>
              <th>Ordre</th>
              <th>Statut</th>
              <th class="admin-table-action">Voir</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading" class="admin-table-empty">
              <td colspan="6" class="px-5 py-10 text-center text-[#8B8EA3]">Chargement…</td>
            </tr>
            <tr v-else-if="!filteredItems.length" class="admin-table-empty">
              <td colspan="6" class="px-5 py-10 text-center text-[#8B8EA3]">Aucune offre.</td>
            </tr>
            <tr v-for="row in filteredItems" :key="row.dbId || row.id">
              <td class="font-semibold text-[#020B51]">{{ row.code }}</td>
              <td>
                <div class="min-w-0">
                  <p class="truncate font-semibold text-[#020B51]">{{ row.name }}</p>
                  <p class="truncate text-[12px] text-[#8B8EA3]">{{ row.tag || '—' }}</p>
                </div>
              </td>
              <td class="text-[#5B6180]">{{ row.priceLabel }}</td>
              <td class="font-semibold text-[#020B51]">{{ row.ordre ?? 0 }}</td>
              <td>
                <div class="flex flex-wrap items-center gap-1.5">
                  <span
                    class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
                    :class="row.actif ? 'bg-[#E7F7EE] text-[#127A45]' : 'bg-[#EEF0F4] text-[#5B6180]'"
                  >
                    <i
                      class="h-2 w-2 rounded-full"
                      :class="row.actif ? 'bg-[#22A35A]' : 'bg-[#8B8EA3]'"
                      aria-hidden="true"
                    />
                    {{ row.actif ? 'Active' : 'Inactive' }}
                  </span>
                  <span
                    v-if="row.featured"
                    class="inline-flex rounded-full bg-[#FFF4DF] px-2.5 py-1 text-[10px] font-semibold text-[#A16207]"
                  >
                    Mise en avant
                  </span>
                </div>
              </td>
              <td class="admin-table-action">
                <div class="inline-flex items-center justify-center gap-2">
                  <button
                    type="button"
                    class="rounded-full border border-[#E2E5EF] bg-white px-3 py-1.5 text-xs font-semibold text-[#020B51] transition hover:bg-[#F7F8FC]"
                    @click="openEditModal(row)"
                  >
                    Modifier
                  </button>
                  <button
                    type="button"
                    class="rounded-full px-3 py-1.5 text-xs font-semibold transition"
                    :class="row.actif ? 'bg-[#FFF1F1] text-rose-600' : 'bg-[#E7F7EE] text-[#127A45]'"
                    :disabled="togglingId === rowKey(row)"
                    @click="toggle(row)"
                  >
                    {{ togglingId === rowKey(row) ? '…' : row.actif ? 'Désactiver' : 'Activer' }}
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <Teleport to="body">
      <div
        v-if="modalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-[#140C44]/50 p-4 backdrop-blur-md"
        @click.self="closeModal"
      >
        <div class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[24px] bg-white p-6 shadow-xl">
          <h3 class="text-lg font-bold text-[#020B51]">
            {{ editingId ? "Modifier l'offre entreprise" : 'Nouvelle offre entreprise' }}
          </h3>
          <p class="mt-1 text-sm text-[#8B8EA3]">
            Pack commercial B2B : contenu, conditions et avantages (pas un abonnement durée).
          </p>

          <div class="mt-4 grid gap-3 sm:grid-cols-2">
            <label class="block sm:col-span-2">
              <span class="mb-1 block text-xs font-semibold text-[#5B6180]">Nom *</span>
              <input
                v-model="form.name"
                type="text"
                class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
                placeholder="Pro"
              >
            </label>
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-[#5B6180]">Code (URL)</span>
              <input
                v-model="form.code"
                type="text"
                class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
                placeholder="pro"
              >
            </label>
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-[#5B6180]">Tag</span>
              <input
                v-model="form.tag"
                type="text"
                class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
                placeholder="Le plus choisi"
              >
            </label>
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-[#5B6180]">Prix (FCFA) — vide = sur devis</span>
              <input
                v-model="form.price"
                type="text"
                inputmode="numeric"
                class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
                placeholder="180000"
              >
            </label>
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-[#5B6180]">Unité</span>
              <input
                v-model="form.unit"
                type="text"
                class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
                placeholder="FCFA HT / mois"
              >
            </label>
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-[#5B6180]">Ordre d'affichage</span>
              <input
                v-model="form.ordre"
                type="number"
                class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
              >
            </label>
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-[#5B6180]">CTA bouton</span>
              <input
                v-model="form.cta"
                type="text"
                class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
                placeholder="Choisir l'offre Pro"
              >
            </label>
            <label class="flex items-center gap-2 pt-6 text-sm font-semibold text-[#020B51]">
              <input v-model="form.featured" type="checkbox" class="h-4 w-4 rounded border-[#E2E5EF]">
              Mise en avant
            </label>
            <label class="block sm:col-span-2">
              <span class="mb-1 block text-xs font-semibold text-[#5B6180]">Description *</span>
              <textarea
                v-model="form.description"
                rows="3"
                class="w-full rounded-[14px] border border-[#E2E5EF] px-4 py-3 text-sm outline-none focus:border-[#020B51]"
              />
            </label>
            <div class="sm:col-span-2">
              <span class="mb-2 block text-xs font-semibold text-[#5B6180]">Inclus</span>
              <div class="space-y-2 rounded-[14px] border border-[#E2E5EF] p-3">
                <div
                  v-for="opt in includedOptions"
                  :key="opt.key"
                  class="flex flex-wrap items-center gap-3 rounded-[12px] bg-[#F7F8FC] px-3 py-2.5"
                >
                  <label class="flex min-w-0 flex-1 items-center gap-2.5 text-sm font-semibold text-[#020B51]">
                    <input
                      v-model="includedState[opt.key].enabled"
                      type="checkbox"
                      class="h-4 w-4 shrink-0 rounded border-[#E2E5EF]"
                    >
                    <span class="min-w-0">{{ opt.label }}</span>
                  </label>
                  <label
                    v-if="opt.hasQty"
                    class="flex items-center gap-2 text-xs font-semibold text-[#5B6180]"
                    :class="includedState[opt.key].enabled ? '' : 'opacity-40'"
                  >
                    <span>{{ opt.qtyLabel }}</span>
                    <input
                      v-model="includedState[opt.key].qty"
                      type="number"
                      min="1"
                      :disabled="!includedState[opt.key].enabled"
                      class="h-9 w-20 rounded-[10px] border border-[#E2E5EF] bg-white px-2 text-center text-sm font-semibold text-[#020B51] outline-none focus:border-[#020B51] disabled:bg-[#EEF0F4]"
                    >
                  </label>
                </div>
              </div>
            </div>
            <label class="block sm:col-span-2">
              <span class="mb-1 block text-xs font-semibold text-[#5B6180]">Conditions</span>
              <textarea
                v-model="form.conditions"
                rows="3"
                class="w-full rounded-[14px] border border-[#E2E5EF] px-4 py-3 text-sm outline-none focus:border-[#020B51]"
              />
            </label>
            <label class="block sm:col-span-2">
              <span class="mb-1 block text-xs font-semibold text-[#5B6180]">Avantages</span>
              <textarea
                v-model="form.advantages"
                rows="3"
                class="w-full rounded-[14px] border border-[#E2E5EF] px-4 py-3 text-sm outline-none focus:border-[#020B51]"
              />
            </label>
          </div>

          <p v-if="modalError" class="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {{ modalError }}
          </p>

          <div class="mt-6 flex justify-end gap-2">
            <button
              type="button"
              class="rounded-full px-4 py-2 text-sm font-semibold text-[#5B6180]"
              :disabled="saving"
              @click="closeModal"
            >
              Annuler
            </button>
            <AdminActionButton :loading="saving" @click="submitModal">
              {{ saving ? 'Enregistrement…' : editingId ? 'Mettre à jour' : 'Créer' }}
            </AdminActionButton>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
const { fetchAdminApi } = useAdminFetch()

type Row = {
  id: string
  dbId?: string
  code: string
  name: string
  tag: string
  featured: boolean
  price: number | null
  priceLabel: string
  unit: string
  desc?: string
  description?: string
  cta: string
  included: string[]
  conditions: string[]
  advantages: string[]
  ordre?: number
  actif: boolean
}

const items = ref<Row[]>([])
const loading = ref(true)
const seeding = ref(false)
const togglingId = ref<string | null>(null)
const errorMsg = ref('')
const infoMsg = ref('')
const modalOpen = ref(false)
const modalError = ref('')
const saving = ref(false)
const editingId = ref<string | null>(null)
const statutFilter = ref<'all' | 'actifs' | 'inactifs'>('all')
const localSearch = ref('')

const includedOptions = [
  {
    key: 'prestations',
    label: 'Prestations par mois',
    hasQty: true,
    qtyLabel: 'Nombre',
    match: (line: string) =>
      /prestation/i.test(line) && !/toutes les prestations/i.test(line),
    format: (n: number) => `${n} prestation${n > 1 ? 's' : ''} par mois`,
  },
  {
    key: 'menage',
    label: 'Ménage des bureaux',
    hasQty: true,
    qtyLabel: 'Fois / semaine',
    match: (line: string) => /m[eé]nage/i.test(line),
    format: (n: number) => `Ménage des bureaux ${n} fois par semaine`,
  },
  {
    key: 'interventions',
    label: 'Interventions techniques',
    hasQty: true,
    qtyLabel: 'Par mois',
    match: (line: string) =>
      /intervention/i.test(line) && !/planning/i.test(line),
    format: (n: number) =>
      `${n} intervention${n > 1 ? 's' : ''} technique${n > 1 ? 's' : ''} par mois`,
  },
  {
    key: 'sites',
    label: 'Nombre de sites',
    hasQty: true,
    qtyLabel: 'Sites',
    match: (line: string) =>
      /(^|\b)(\d+\s*sites?|jusqu.?à\s*\d+\s*sites?)\b/i.test(line) &&
      !/espace entreprise|collaborateur/i.test(line),
    format: (n: number) => (n === 1 ? '1 site' : `Jusqu'à ${n} sites`),
  },
  {
    key: 'clim',
    label: 'Entretien de la climatisation',
    hasQty: false,
    match: (line: string) => /climati/i.test(line),
    format: () => 'Entretien de la climatisation',
  },
  {
    key: 'espace',
    label: 'Espace entreprise et collaborateurs',
    hasQty: false,
    match: (line: string) => /espace entreprise|collaborateur/i.test(line),
    format: () => 'Espace entreprise : sites et collaborateurs',
  },
  {
    key: 'gestionnaire',
    label: 'Gestionnaire de compte dédié',
    hasQty: false,
    match: (line: string) => /gestionnaire/i.test(line),
    format: () => 'Gestionnaire de compte dédié',
  },
  {
    key: 'assistance',
    label: 'Assistance 24h/7 par téléphone',
    hasQty: false,
    match: (line: string) => /assistance|24h/i.test(line),
    format: () => 'Assistance 24h/7 par téléphone',
  },
  {
    key: 'facture',
    label: 'Facture mensuelle unique',
    hasQty: false,
    match: (line: string) => /facture/i.test(line),
    format: () => 'Facture mensuelle unique',
  },
  {
    key: 'planning',
    label: "Planning d'intervention sur mesure",
    hasQty: false,
    match: (line: string) => /planning/i.test(line),
    format: () => "Planning d'intervention sur mesure",
  },
  {
    key: 'securite',
    label: 'Sécurité (vidéosurveillance / serrurerie)',
    hasQty: false,
    match: (line: string) =>
      /s[eé]curit[eé]|vid[eé]osurveillance|serrurerie/i.test(line),
    format: () => 'Sécurité : vidéosurveillance et serrurerie',
  },
  {
    key: 'equipe',
    label: 'Équipe de prestataires dédiée',
    hasQty: false,
    match: (line: string) => /[eé]quipe.*prestataire/i.test(line),
    format: () => 'Équipe de prestataires dédiée',
  },
  {
    key: 'toutes',
    label: 'Toutes les prestations Mille Services',
    hasQty: false,
    match: (line: string) => /toutes les prestations/i.test(line),
    format: () => 'Toutes les prestations Mille Services',
  },
] as const

type IncludedKey = (typeof includedOptions)[number]['key']

function createIncludedState() {
  return Object.fromEntries(
    includedOptions.map((opt) => [
      opt.key,
      { enabled: false, qty: opt.hasQty ? '1' : '' },
    ]),
  ) as Record<IncludedKey, { enabled: boolean; qty: string }>
}

const includedState = reactive(createIncludedState())

const form = reactive({
  code: '',
  name: '',
  tag: '',
  price: '',
  unit: 'FCFA HT / mois',
  description: '',
  cta: '',
  conditions: '',
  advantages: '',
  ordre: '0',
  featured: false,
})

function extractQty(line: string): string {
  const match = line.match(/(\d+)/)
  return match?.[1] || '1'
}

function resetIncludedState() {
  const fresh = createIncludedState()
  for (const key of Object.keys(fresh) as IncludedKey[]) {
    includedState[key].enabled = fresh[key].enabled
    includedState[key].qty = fresh[key].qty
  }
}

function applyIncludedLines(lines: string[]) {
  resetIncludedState()
  for (const line of lines) {
    const text = String(line || '').trim()
    if (!text) continue
    const opt = includedOptions.find((o) => o.match(text))
    if (!opt) continue
    includedState[opt.key].enabled = true
    if (opt.hasQty) includedState[opt.key].qty = extractQty(text)
  }
}

function buildIncludedLines(): string[] {
  const lines: string[] = []
  for (const opt of includedOptions) {
    const state = includedState[opt.key]
    if (!state.enabled) continue
    if (opt.hasQty) {
      const n = Number(state.qty)
      if (!Number.isInteger(n) || n <= 0) continue
      lines.push(opt.format(n))
    } else {
      lines.push(opt.format(0))
    }
  }
  return lines
}

const stats = computed(() => ({
  total: items.value.length,
  actifs: items.value.filter((o) => o.actif).length,
  inactifs: items.value.filter((o) => !o.actif).length,
}))

const filters = computed(() => [
  { key: 'all' as const, label: 'Tous', count: stats.value.total },
  { key: 'actifs' as const, label: 'Actifs', count: stats.value.actifs },
  { key: 'inactifs' as const, label: 'Inactifs', count: stats.value.inactifs },
])

const filteredItems = computed(() => {
  const q = localSearch.value.trim().toLowerCase()
  return items.value.filter((row) => {
    if (statutFilter.value === 'actifs' && !row.actif) return false
    if (statutFilter.value === 'inactifs' && row.actif) return false
    if (!q) return true
    return [row.code, row.name, row.tag, row.priceLabel]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q))
  })
})

function rowKey(row: Row) {
  return row.dbId || row.id
}

function unwrapItems(response: unknown): Row[] {
  if (!response || typeof response !== 'object') return []
  const r = response as { items?: Row[]; data?: { items?: Row[] } }
  return r.items ?? r.data?.items ?? []
}

function unwrapRow(response: unknown): Row {
  if (!response || typeof response !== 'object') return {} as Row
  const r = response as Row & { data?: Row }
  return (r.data && typeof r.data === 'object' ? r.data : r) as Row
}

async function load() {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await fetchAdminApi<unknown>('/admin/offres-entreprises')
    items.value = unwrapItems(res)
  } catch {
    errorMsg.value = 'Impossible de charger les offres entreprises.'
  } finally {
    loading.value = false
  }
}

async function seed() {
  seeding.value = true
  infoMsg.value = ''
  try {
    const res = await fetchAdminApi<unknown>(
      '/admin/offres-entreprises/seed',
      undefined,
      'POST',
    )
    items.value = unwrapItems(res)
    infoMsg.value = 'Catalogue Essentiel / Pro / Sur mesure réinitialisé.'
  } catch {
    errorMsg.value = 'Échec du seed.'
  } finally {
    seeding.value = false
  }
}

function resetForm() {
  form.code = ''
  form.name = ''
  form.tag = ''
  form.price = ''
  form.unit = 'FCFA HT / mois'
  form.description = ''
  form.cta = ''
  form.conditions = ''
  form.advantages = ''
  form.ordre = String((items.value.length || 0) + 1)
  form.featured = false
  resetIncludedState()
}

function openCreateModal() {
  editingId.value = null
  modalError.value = ''
  resetForm()
  modalOpen.value = true
}

function openEditModal(row: Row) {
  editingId.value = rowKey(row)
  modalError.value = ''
  form.code = row.code || ''
  form.name = row.name || ''
  form.tag = row.tag || ''
  form.price = row.price == null ? '' : String(row.price)
  form.unit = row.unit || 'FCFA HT / mois'
  form.description = row.description || row.desc || ''
  form.cta = row.cta || ''
  applyIncludedLines(row.included || [])
  form.conditions = (row.conditions || []).join('\n')
  form.advantages = (row.advantages || []).join('\n')
  form.ordre = String(row.ordre ?? 0)
  form.featured = Boolean(row.featured)
  modalOpen.value = true
}

function closeModal() {
  if (saving.value) return
  modalOpen.value = false
}

function buildBody() {
  const name = form.name.trim()
  const description = form.description.trim()
  if (!name) {
    modalError.value = 'Nom requis.'
    return null
  }
  if (!description) {
    modalError.value = 'Description requise.'
    return null
  }
  const priceRaw = form.price.trim().replace(/\s/g, '').replace(',', '.')
  let price: number | null = null
  if (priceRaw !== '') {
    const n = Number(priceRaw)
    if (!Number.isFinite(n) || n < 0) {
      modalError.value = 'Prix invalide.'
      return null
    }
    price = n
  }
  const included = buildIncludedLines()
  for (const opt of includedOptions) {
    const state = includedState[opt.key]
    if (!state.enabled || !opt.hasQty) continue
    const n = Number(state.qty)
    if (!Number.isInteger(n) || n <= 0) {
      modalError.value = `Indiquez un nombre valide pour « ${opt.label} ».`
      return null
    }
  }
  if (!included.length) {
    modalError.value = 'Cochez au moins un élément inclus.'
    return null
  }
  return {
    code: form.code.trim() || undefined,
    name,
    tag: form.tag.trim() || undefined,
    featured: form.featured,
    price,
    unit: form.unit.trim() || 'FCFA HT / mois',
    description,
    cta: form.cta.trim() || `Choisir l'offre ${name}`,
    included,
    conditions: form.conditions,
    advantages: form.advantages,
    ordre: Number(form.ordre) || 0,
  }
}

async function submitModal() {
  modalError.value = ''
  const body = buildBody()
  if (!body) return
  saving.value = true
  try {
    if (editingId.value) {
      const updated = unwrapRow(
        await fetchAdminApi<unknown>(
          `/admin/offres-entreprises/${editingId.value}`,
          { body },
          'PATCH',
        ),
      )
      items.value = items.value.map((r) =>
        rowKey(r) === editingId.value ? { ...r, ...updated } : r,
      )
      infoMsg.value = 'Offre mise à jour — visible sur la landing si active.'
    } else {
      const created = unwrapRow(
        await fetchAdminApi<unknown>('/admin/offres-entreprises', { body }, 'POST'),
      )
      items.value = [...items.value, created].sort(
        (a, b) => (a.ordre ?? 0) - (b.ordre ?? 0),
      )
      infoMsg.value = 'Offre créée — visible sur la landing si active.'
    }
    modalOpen.value = false
  } catch (e: unknown) {
    const err = e as { data?: { message?: string | string[] }; message?: string }
    const msg = err?.data?.message
    modalError.value = Array.isArray(msg)
      ? msg.join(' ')
      : msg || err?.message || 'Enregistrement impossible.'
  } finally {
    saving.value = false
  }
}

async function toggle(row: Row) {
  const id = rowKey(row)
  togglingId.value = id
  try {
    const updated = unwrapRow(
      await fetchAdminApi<unknown>(
        `/admin/offres-entreprises/${id}`,
        { body: { actif: !row.actif } },
        'PATCH',
      ),
    )
    items.value = items.value.map((r) =>
      rowKey(r) === id ? { ...r, ...updated } : r,
    )
  } catch {
    errorMsg.value = 'Impossible de mettre à jour le statut.'
  } finally {
    togglingId.value = null
  }
}

onMounted(() => {
  void load()
})

definePageMeta({
  name: 'admin-offres-entreprises',
})

useHead({
  title: 'Offres entreprises',
})
</script>
