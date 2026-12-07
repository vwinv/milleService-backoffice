<template>
  <div class="space-y-5">
    <AdminOffresTabs />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-[28px] font-bold leading-tight text-[#020B51] sm:text-[32px]">
          Abonnements
          <span class="rounded-[14px] bg-[#6B8CFF] px-[0.28em] text-white">prestataires</span>
        </h1>
        <p class="mt-1 text-sm text-[#8B8EA3]">
          Plans d’abonnement (prix + durée) souscrits par les prestataires.
        </p>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-full bg-[#020B51] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#020B51]/90"
        @click="openCreateModal"
      >
        <span class="text-lg leading-none">+</span>
        Ajouter un abonnement
      </button>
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
          placeholder="Rechercher un abonnement..."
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

    <section class="admin-table-card">
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Abonnement</th>
              <th>Prix</th>
              <th>Durée</th>
              <th>Statut</th>
              <th class="admin-table-action">Voir</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading" class="admin-table-empty">
              <td colspan="6" class="px-5 py-10 text-center text-[#8B8EA3]">Chargement…</td>
            </tr>
            <tr v-else-if="!filteredItems.length" class="admin-table-empty">
              <td colspan="6" class="px-5 py-10 text-center text-[#8B8EA3]">Aucun abonnement.</td>
            </tr>
            <tr v-for="row in filteredItems" :key="row.id">
              <td class="font-semibold text-[#020B51]">{{ row.code }}</td>
              <td>
                <div class="min-w-0">
                  <p class="truncate font-semibold text-[#020B51]">{{ row.libelle }}</p>
                  <p class="truncate text-[12px] text-[#8B8EA3]">{{ row.description || '—' }}</p>
                </div>
              </td>
              <td class="text-[#5B6180]">{{ formatMoney(row.prix) }}</td>
              <td class="font-semibold text-[#020B51]">{{ row.dureeMois }} mois</td>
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
                  {{ row.actif ? 'Active' : 'Inactive' }}
                </span>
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
                    :disabled="togglingId === row.id"
                    @click="toggleActif(row)"
                  >
                    {{ togglingId === row.id ? '…' : row.actif ? 'Désactiver' : 'Activer' }}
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
        <div class="w-full max-w-lg rounded-[24px] bg-white p-6 shadow-xl">
          <h3 class="text-lg font-bold text-[#020B51]">
            {{ editingId ? "Modifier l'abonnement" : 'Nouvel abonnement prestataire' }}
          </h3>
          <p class="mt-1 text-sm text-[#8B8EA3]">
            Formulaire abonnement : libellé, prix et durée en mois.
          </p>
          <div class="mt-4 grid gap-3">
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-[#5B6180]">Libellé *</span>
              <input v-model="form.libelle" type="text" class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]" placeholder="Mensuel">
            </label>
            <div class="grid gap-3 sm:grid-cols-2">
              <label class="block">
                <span class="mb-1 block text-xs font-semibold text-[#5B6180]">Prix (XOF) *</span>
                <input
                  v-model="form.prix"
                  type="text"
                  inputmode="numeric"
                  autocomplete="off"
                  class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
                  placeholder="0 = gratuit"
                >
              </label>
              <label class="block">
                <span class="mb-1 block text-xs font-semibold text-[#5B6180]">Durée (mois) *</span>
                <input
                  v-model="form.dureeMois"
                  type="text"
                  inputmode="numeric"
                  autocomplete="off"
                  class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
                  placeholder="1, 3, 12…"
                >
              </label>
            </div>
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-[#5B6180]">Code (optionnel)</span>
              <input v-model="form.code" type="text" class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]" placeholder="mensuel">
            </label>
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-[#5B6180]">Description (optionnel)</span>
              <textarea v-model="form.description" rows="3" class="w-full rounded-[14px] border border-[#E2E5EF] px-4 py-3 text-sm outline-none focus:border-[#020B51]" placeholder="Accès plateforme pendant la période…" />
            </label>
          </div>
          <p v-if="modalError" class="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {{ modalError }}
          </p>
          <div class="mt-6 flex justify-end gap-2">
            <button type="button" class="rounded-full px-4 py-2 text-sm font-semibold text-[#5B6180]" @click="closeModal">
              Annuler
            </button>
            <AdminActionButton :loading="saving" @click="submitModal">
              {{ saving ? 'Enregistrement…' : editingId ? 'Mettre à jour' : 'Enregistrer' }}
            </AdminActionButton>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
const { fetchAdminApi } = useAdminFetch()

type OffreRow = {
  id: string
  code: string
  libelle: string
  description: string
  prix: number
  dureeMois: number
  actif: boolean
  ordre: number
  createdAt: string
}

type StatutFilter = 'all' | 'actifs' | 'inactifs'

const items = ref<OffreRow[]>([])
const loading = ref(true)
const errorMsg = ref('')
const togglingId = ref<string | null>(null)
const modalOpen = ref(false)
const modalError = ref('')
const saving = ref(false)
const editingId = ref<string | null>(null)
const statutFilter = ref<StatutFilter>('all')
const localSearch = ref('')
const form = reactive({
  code: '',
  libelle: '',
  description: '',
  prix: '',
  dureeMois: '',
})

const stats = computed(() => ({
  total: items.value.length,
  actifs: items.value.filter((o) => o.actif).length,
  inactifs: items.value.filter((o) => !o.actif).length,
}))

const filters = computed(() => [
  { key: 'all' as const, label: 'Toutes', count: stats.value.total },
  { key: 'actifs' as const, label: 'Actives', count: stats.value.actifs },
  { key: 'inactifs' as const, label: 'Inactives', count: stats.value.inactifs },
])

const filteredItems = computed(() => {
  const q = localSearch.value.trim().toLowerCase()
  return items.value.filter((row) => {
    if (statutFilter.value === 'actifs' && !row.actif) return false
    if (statutFilter.value === 'inactifs' && row.actif) return false
    if (!q) return true
    return [row.code, row.libelle, row.description]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q))
  })
})

function normalizeNumericInput(raw: string): string {
  return raw.trim().replace(/\u00a0/g, '').replace(/\u202f/g, '').replace(/\s/g, '')
}

function parseOffrePrix(raw: string): number | null {
  const normalized = normalizeNumericInput(raw).replace(',', '.')
  if (normalized === '') return null
  const prix = Number(normalized)
  if (!Number.isFinite(prix) || prix < 0) return null
  return prix
}

function parseOffreDuree(raw: string): number | null {
  const normalized = normalizeNumericInput(raw)
  if (normalized === '') return null
  const duree = Number(normalized)
  if (!Number.isInteger(duree) || duree <= 0) return null
  return duree
}

function validateOffreForm(): { prix: number; dureeMois: number } | null {
  const libelle = form.libelle.trim()
  if (!libelle) {
    modalError.value = 'Libellé requis.'
    return null
  }
  const prix = parseOffrePrix(form.prix)
  if (prix === null) {
    modalError.value = 'Prix invalide (0 autorisé pour une offre gratuite).'
    return null
  }
  const dureeMois = parseOffreDuree(form.dureeMois)
  if (dureeMois === null) {
    modalError.value = 'Durée invalide (nombre entier de mois, minimum 1).'
    return null
  }
  return { prix, dureeMois }
}

function unwrapList(response: unknown): { items?: OffreRow[] } {
  if (!response || typeof response !== 'object') return {}
  const r = response as Record<string, unknown>
  const inner = r.data
  if (inner && typeof inner === 'object' && !Array.isArray(inner) && 'items' in inner) {
    return inner as { items?: OffreRow[] }
  }
  if ('items' in r) return r as { items?: OffreRow[] }
  return {}
}

function extractApiMessage(err: unknown, fallback: string): string {
  const e = err as { data?: { message?: string | string[] }; message?: string }
  const m = e?.data?.message
  if (typeof m === 'string' && m.trim()) return m
  if (Array.isArray(m) && m[0]) return String(m[0])
  if (e?.message && typeof e.message === 'string') return e.message
  return fallback
}

async function loadOffres() {
  loading.value = true
  errorMsg.value = ''
  try {
    const response = await fetchAdminApi<unknown>('/admin/offres')
    const payload = unwrapList(response)
    items.value = Array.isArray(payload.items) ? payload.items : []
  } catch (e) {
    items.value = []
    errorMsg.value = extractApiMessage(e, 'Impossible de charger les abonnements.')
  } finally {
    loading.value = false
  }
}

function openCreateModal() {
  editingId.value = null
  modalError.value = ''
  form.code = ''
  form.libelle = ''
  form.description = ''
  form.prix = ''
  form.dureeMois = ''
  modalOpen.value = true
}

function openEditModal(row: OffreRow) {
  editingId.value = row.id
  modalError.value = ''
  form.code = row.code
  form.libelle = row.libelle
  form.description = row.description || ''
  form.prix = String(row.prix)
  form.dureeMois = String(row.dureeMois)
  modalOpen.value = true
}

function closeModal() {
  if (saving.value) return
  modalOpen.value = false
}

async function submitCreate() {
  if (saving.value) return
  modalError.value = ''
  const parsed = validateOffreForm()
  if (!parsed) return
  saving.value = true
  errorMsg.value = ''
  try {
    await fetchAdminApi('/admin/offres', {
      body: {
        code: form.code.trim() || undefined,
        libelle: form.libelle.trim(),
        description: form.description.trim() || undefined,
        prix: parsed.prix,
        dureeMois: parsed.dureeMois,
      },
    }, 'POST')
    modalOpen.value = false
    await loadOffres()
  } catch (e) {
    modalError.value = extractApiMessage(e, 'Création impossible.')
  } finally {
    saving.value = false
  }
}

async function submitModal() {
  if (saving.value) return
  if (editingId.value) {
    await submitEdit()
    return
  }
  await submitCreate()
}

async function submitEdit() {
  if (saving.value || !editingId.value) return
  modalError.value = ''
  const parsed = validateOffreForm()
  if (!parsed) return
  saving.value = true
  errorMsg.value = ''
  try {
    await fetchAdminApi(`/admin/offres/${editingId.value}`, {
      body: {
        code: form.code.trim() || undefined,
        libelle: form.libelle.trim(),
        description: form.description.trim() || undefined,
        prix: parsed.prix,
        dureeMois: parsed.dureeMois,
      },
    }, 'PATCH')
    modalOpen.value = false
    editingId.value = null
    await loadOffres()
  } catch (e) {
    modalError.value = extractApiMessage(e, 'Mise à jour impossible.')
  } finally {
    saving.value = false
  }
}

async function toggleActif(row: OffreRow) {
  if (togglingId.value) return
  togglingId.value = row.id
  errorMsg.value = ''
  try {
    await fetchAdminApi(`/admin/offres/${row.id}`, { body: { actif: !row.actif } }, 'PATCH')
    row.actif = !row.actif
  } catch (e) {
    errorMsg.value = extractApiMessage(e, 'Mise à jour impossible.')
  } finally {
    togglingId.value = null
  }
}

function formatMoney(value: number) {
  return `${new Intl.NumberFormat('fr-FR').format(value ?? 0)} XOF`
}

onMounted(() => {
  loadOffres()
})

useHead({
  title: 'Abonnements prestataires',
})
</script>
