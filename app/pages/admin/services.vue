<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-[28px] font-bold leading-tight text-[#020B51] sm:text-[32px]">
          Gestion des
          <span class="rounded-[14px] bg-[#6B8CFF] px-[0.28em] text-white">Métiers</span>
        </h1>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-full bg-[#020B51] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#020B51]/90"
        @click="openCreateModal"
      >
        <span class="text-lg leading-none">+</span>
        Ajouter un métier
      </button>
    </div>

    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="f in filters"
          :key="f.key"
          type="button"
          class="admin-filter-pill"
          :class="activeTab === f.key ? 'admin-filter-pill-active' : 'admin-filter-pill-idle'"
          @click="activeTab = f.key"
        >
          {{ f.label }} · {{ f.count }}
        </button>
      </div>
      <label class="relative block w-full max-w-md">
        <input
          v-model="localSearch"
          type="search"
          placeholder="Rechercher un métier..."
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
      v-if="loadError"
      class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
    >
      {{ loadError }}
    </div>
    <div
      v-if="actionError"
      class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"
    >
      {{ actionError }}
    </div>

    <section class="admin-table-card">
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Date d'ajout</th>
              <th>Métier</th>
              <th>Icône</th>
              <th>Cible</th>
              <th>Prestations</th>
              <th>Statut</th>
              <th class="admin-table-action">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading" class="admin-table-empty">
              <td colspan="7" class="px-5 py-10 text-center text-[#8B8EA3]">Chargement…</td>
            </tr>
            <tr v-else-if="!pageItems.length" class="admin-table-empty">
              <td colspan="7" class="px-5 py-10 text-center text-[#8B8EA3]">
                <template v-if="items.length && !listTotal">
                  Aucun résultat pour cette recherche ou ce filtre.
                </template>
                <template v-else>
                  Aucun métier à afficher.
                </template>
              </td>
            </tr>
            <tr v-for="row in pageItems" :key="row.id">
              <td class="whitespace-nowrap text-[#5B6180]">{{ formatDate(row.createdAt) }}</td>
              <td class="font-semibold text-[#020B51]">{{ row.libelle }}</td>
              <td>
                <img
                  v-if="row.icone"
                  :src="row.icone"
                  :alt="row.libelle"
                  class="h-8 w-8 object-contain"
                />
                <span v-else class="text-[#8B8EA3]">—</span>
              </td>
              <td>
                <span
                  class="inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold"
                  :class="audienceBadgeClass(row.audience)"
                >
                  {{ audienceLabel(row.audience) }}
                </span>
              </td>
              <td>
                <button
                  type="button"
                  class="inline-flex items-center gap-2 rounded-full border border-[#E2E5EF] bg-white px-3 py-1.5 text-xs font-semibold text-[#020B51] transition hover:bg-[#F7F8FC]"
                  @click="openPrestationsModal(row)"
                >
                  {{ formatInt(row.prestationsCount ?? 0) }}
                  <span class="font-medium text-[#8B8EA3]">gérer</span>
                </button>
              </td>
              <td>
                <button
                  type="button"
                  class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
                  :class="row.actif ? 'bg-[#E7F7EE] text-[#127A45]' : 'bg-[#EEF0F4] text-[#5B6180]'"
                  :disabled="togglingId === row.id"
                  @click="toggleActif(row)"
                >
                  <i
                    class="h-2 w-2 rounded-full"
                    :class="row.actif ? 'bg-[#22A35A]' : 'bg-[#8B8EA3]'"
                    aria-hidden="true"
                  />
                  {{ togglingId === row.id ? '…' : row.actif ? 'Actif' : 'En arrêt' }}
                </button>
              </td>
              <td class="admin-table-action">
                <div class="inline-flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    class="rounded-full border border-[#E2E5EF] bg-white px-3 py-1.5 text-xs font-semibold text-[#020B51] transition hover:bg-[#F7F8FC]"
                    @click="openPrestationsModal(row)"
                  >
                    Prestations
                  </button>
                  <button
                    type="button"
                    class="rounded-full border border-[#E2E5EF] bg-white px-3 py-1.5 text-xs font-semibold text-[#020B51] transition hover:bg-[#F7F8FC]"
                    @click="openEditModal(row)"
                  >
                    Modifier
                  </button>
                  <button
                    v-if="row.actif"
                    type="button"
                    class="rounded-full border border-[#E2E5EF] bg-white px-3 py-1.5 text-xs font-semibold text-[#5B6180] transition hover:bg-[#F7F8FC] disabled:cursor-not-allowed disabled:opacity-50"
                    :disabled="deactivatingId === row.id"
                    @click="onClickDesactiver(row)"
                  >
                    {{ deactivatingId === row.id ? '…' : 'Désactiver' }}
                  </button>
                  <button
                    v-else
                    type="button"
                    class="rounded-full bg-[#E7F7EE] px-3 py-1.5 text-xs font-semibold text-[#127A45] transition hover:bg-[#d8f1e4] disabled:cursor-not-allowed disabled:opacity-50"
                    :disabled="togglingId === row.id"
                    @click="toggleActif(row)"
                  >
                    {{ togglingId === row.id ? '…' : 'Activer' }}
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <AdminListPagination
          :page="page"
          :total-pages="totalPages"
          :total="listTotal"
          :page-size="pageSize"
          @update:page="goToPage"
        />
      </div>
    </section>

    <Teleport to="body">
      <div
        v-if="modalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-[#140C44]/50 p-4 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        @click.self="closeModal"
      >
        <div class="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[24px] bg-white p-6 shadow-xl">
          <h3 class="text-lg font-bold text-[#020B51]">
            {{ modalMode === 'create' ? 'Nouveau métier' : 'Modifier métier' }}
          </h3>
          <label class="mt-4 block text-sm font-semibold text-[#5B6180]">Libellé</label>
          <input
            v-model="modalLibelle"
            type="text"
            class="mt-1 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
            placeholder="Ex. Plomberie"
            @keydown.enter.prevent="submitModal"
          >
          <label class="mt-4 block text-sm font-semibold text-[#5B6180]">Cible</label>
          <p class="mt-1 text-xs leading-relaxed text-[#8B8EA3]">
            Définit si le métier est visible pour les particuliers, les entreprises, ou les deux.
          </p>
          <select
            v-model="modalAudience"
            class="mt-2 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
          >
            <option value="DOMESTIQUE">Domestique (particuliers)</option>
            <option value="PROFESSIONNEL">Professionnel (entreprises)</option>
            <option value="LES_DEUX">Domestique et professionnel</option>
          </select>
          <label class="mt-4 block text-sm font-semibold text-[#5B6180]">Icône</label>
          <p class="mt-1 text-xs leading-relaxed text-[#8B8EA3]">
            PNG à fond transparent. Couleur à respecter :
            <span class="font-semibold text-[#020B51]">#020B51</span>
            <span
              class="ml-1 inline-block h-3 w-3 rounded-sm align-middle"
              style="background-color: #020b51"
              aria-hidden="true"
            />
          </p>
          <div class="mt-2 flex items-center gap-3">
            <img
              v-if="modalIcone"
              :src="modalIcone"
              alt="Aperçu de l'icône"
              class="h-12 w-12 rounded-lg border border-[#E2E5EF] object-contain p-1"
            >
            <input
              type="file"
              accept="image/png,image/webp"
              class="block w-full text-sm text-[#5B6180] file:mr-3 file:rounded-full file:border-0 file:bg-[#020B51] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
              :disabled="modalSaving || iconUploading"
              @change="onIconSelected"
            >
          </div>
          <button
            v-if="modalIcone"
            type="button"
            class="mt-2 text-xs font-medium text-rose-700 hover:underline"
            :disabled="modalSaving"
            @click="modalIcone = ''"
          >
            Retirer l'icône
          </button>
          <template v-if="modalMode === 'create'">
            <label class="mt-4 block text-sm font-semibold text-[#5B6180]">
              Prestations du métier
            </label>
            <p class="mt-1 text-xs text-[#8B8EA3]">
              Une prestation par ligne — elles seront toutes créées d’un coup.
            </p>
            <textarea
              v-model="modalPrestationsBulk"
              rows="6"
              class="mt-2 w-full rounded-[14px] border border-[#E2E5EF] px-4 py-3 text-sm outline-none focus:border-[#020B51]"
              placeholder="Débouchage évier&#10;Réparation fuite&#10;Installation chauffe-eau"
            />
            <p v-if="parsedCreatePrestations.length" class="mt-1 text-xs font-semibold text-[#5B6180]">
              {{ parsedCreatePrestations.length }} prestation(s) prête(s)
            </p>
          </template>
          <p v-if="modalError" class="mt-2 text-sm text-rose-700">{{ modalError }}</p>
          <div class="mt-6 flex justify-end gap-2">
            <button
              type="button"
              class="rounded-full px-4 py-2 text-sm font-semibold text-[#5B6180]"
              @click="closeModal"
            >
              Annuler
            </button>
            <AdminActionButton
              :loading="modalSaving || iconUploading"
              :disabled="!modalLibelle.trim()"
              @click="submitModal"
            >
              {{ modalSaving ? 'Enregistrement…' : iconUploading ? 'Upload…' : 'Enregistrer' }}
            </AdminActionButton>
          </div>
        </div>
      </div>

      <div
        v-if="prestationsModalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-[#140C44]/50 p-4 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        @click.self="closePrestationsModal"
      >
        <div class="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[24px] bg-white shadow-xl">
          <div class="border-b border-[#EEF0F4] px-6 py-5">
            <h3 class="text-lg font-bold text-[#020B51]">
              Prestations
              <span class="rounded-[10px] bg-[#6B8CFF] px-[0.28em] text-white">{{ prestationsServiceLibelle }}</span>
            </h3>
            <p class="mt-1 text-sm text-[#8B8EA3]">
              Catalogue du métier (sans prix). Les prestataires fixeront ensuite leurs tarifs.
            </p>
          </div>

          <div class="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            <div
              v-if="prestationsLoadError"
              class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
            >
              {{ prestationsLoadError }}
            </div>
            <div
              v-if="prestationsInfo"
              class="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
            >
              {{ prestationsInfo }}
            </div>

            <div>
              <p class="mb-2 text-xs font-semibold uppercase tracking-wide text-[#8B8EA3]">
                Catalogue actuel · {{ prestationsItems.length }}
              </p>
              <div
                v-if="prestationsLoading"
                class="rounded-[14px] border border-[#E2E5EF] px-4 py-8 text-center text-sm text-[#8B8EA3]"
              >
                Chargement…
              </div>
              <ul
                v-else-if="prestationsItems.length"
                class="divide-y divide-[#EEF0F4] overflow-hidden rounded-[14px] border border-[#E2E5EF]"
              >
                <li
                  v-for="item in prestationsItems"
                  :key="item.id"
                  class="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div class="min-w-0">
                    <p class="truncate font-semibold text-[#020B51]">{{ item.libelle }}</p>
                    <p class="text-[11px] text-[#8B8EA3]">
                      Ordre {{ item.ordre }}
                      <span v-if="item.offresCount"> · {{ item.offresCount }} offre(s) prestataire</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    class="shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-[#FFF1F1] disabled:opacity-50"
                    :disabled="deletingPrestationId === item.id"
                    @click="deletePrestation(item)"
                  >
                    {{ deletingPrestationId === item.id ? '…' : 'Retirer' }}
                  </button>
                </li>
              </ul>
              <p
                v-else
                class="rounded-[14px] border border-dashed border-[#E2E5EF] px-4 py-8 text-center text-sm text-[#8B8EA3]"
              >
                Aucune prestation pour ce métier.
              </p>
            </div>

            <div>
              <label class="block text-sm font-semibold text-[#020B51]">
                Ajouter toutes les prestations
              </label>
              <p class="mt-1 text-xs text-[#8B8EA3]">
                Collez la liste complète : une prestation par ligne. Les doublons déjà présents sont ignorés.
              </p>
              <textarea
                v-model="prestationsBulkText"
                rows="8"
                class="mt-2 w-full rounded-[14px] border border-[#E2E5EF] px-4 py-3 text-sm outline-none focus:border-[#020B51]"
                placeholder="Pose de carrelage mural&#10;Pose de carrelage au sol&#10;Jointoiement et finitions"
              />
              <p v-if="parsedBulkPrestations.length" class="mt-1 text-xs font-semibold text-[#5B6180]">
                {{ parsedBulkPrestations.length }} ligne(s) à ajouter
              </p>
              <p v-if="prestationsBulkError" class="mt-2 text-sm text-rose-700">{{ prestationsBulkError }}</p>
            </div>
          </div>

          <div class="flex justify-end gap-2 border-t border-[#EEF0F4] px-6 py-4">
            <button
              type="button"
              class="rounded-full px-4 py-2 text-sm font-semibold text-[#5B6180]"
              :disabled="prestationsSaving"
              @click="closePrestationsModal"
            >
              Fermer
            </button>
            <AdminActionButton
              :loading="prestationsSaving"
              :disabled="!parsedBulkPrestations.length"
              @click="submitBulkPrestations"
            >
              {{ prestationsSaving ? 'Ajout…' : 'Ajouter toutes' }}
            </AdminActionButton>
          </div>
        </div>
      </div>

      <div
        v-if="blockedDeactivateOpen"
        class="fixed inset-0 z-[60] flex items-center justify-center bg-[#140C44]/50 p-4 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="blocked-deactivate-title"
        @click.self="blockedDeactivateOpen = false"
      >
        <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
          <h3 id="blocked-deactivate-title" class="text-lg font-semibold text-slate-800">
            Désactivation impossible
          </h3>
          <p class="mt-3 text-sm leading-relaxed text-slate-600">
            Vous ne pouvez pas désactiver le service «
            <span class="font-semibold text-slate-800">{{ blockedDeactivateLibelle }}</span>
            » tant qu’au moins un prestataire y est encore rattaché ({{ blockedDeactivateCount }} actuellement).
          </p>
          <p class="mt-2 text-sm text-slate-600">
            Retirez d’abord ce métier des fiches prestataires concernées ; vous pourrez alors désactiver le service.
          </p>
          <div class="mt-6 flex justify-end">
            <button
              type="button"
              class="rounded-full bg-[#020B51] px-5 py-2 text-sm font-semibold text-white"
              @click="blockedDeactivateOpen = false"
            >
              Compris
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
const { fetchAdminApi } = useAdminFetch()

type ServiceAudience = 'DOMESTIQUE' | 'PROFESSIONNEL' | 'LES_DEUX'

type ServiceRow = {
  id: string
  libelle: string
  slug: string
  icone: string | null
  audience?: ServiceAudience | string
  actif: boolean
  createdAt: string
  prestatairesCount: number
  prestationsCount?: number
}

type CatalogueRow = {
  id: string
  libelle: string
  ordre: number
  actif: boolean
  createdAt: string
  offresCount: number
}

/** L’API Nest enveloppe les réponses dans `{ data: ... }` (ResponseInterceptor). */
function unwrapServicesListResponse(response: unknown): { items?: ServiceRow[] } {
  if (!response || typeof response !== 'object') return {}
  const r = response as Record<string, unknown>
  const inner = r.data
  if (inner && typeof inner === 'object' && !Array.isArray(inner) && 'items' in inner) {
    return inner as { items?: ServiceRow[] }
  }
  if ('items' in r) {
    return r as { items?: ServiceRow[] }
  }
  return {}
}

const items = ref<ServiceRow[]>([])
const loading = ref(true)
const loadError = ref('')
const actionError = ref('')
const activeTab = ref<'tous' | 'actifs' | 'inactifs' | 'domestique' | 'pro' | 'lesdeux'>('tous')

const togglingId = ref<string | null>(null)
const deactivatingId = ref<string | null>(null)

const blockedDeactivateOpen = ref(false)
const blockedDeactivateLibelle = ref('')
const blockedDeactivateCount = ref(0)

const modalOpen = ref(false)
const modalMode = ref<'create' | 'edit'>('create')
const modalServiceId = ref<string | null>(null)
const modalLibelle = ref('')
const modalAudience = ref<ServiceAudience>('LES_DEUX')
const modalIcone = ref('')
const modalPrestationsBulk = ref('')
const iconUploading = ref(false)
const modalError = ref('')
const modalSaving = ref(false)

const prestationsModalOpen = ref(false)
const prestationsServiceId = ref<string | null>(null)
const prestationsServiceLibelle = ref('')
const prestationsItems = ref<CatalogueRow[]>([])
const prestationsLoading = ref(false)
const prestationsLoadError = ref('')
const prestationsInfo = ref('')
const prestationsBulkText = ref('')
const prestationsBulkError = ref('')
const prestationsSaving = ref(false)
const deletingPrestationId = ref<string | null>(null)

const parsedCreatePrestations = computed(() => parsePrestationsLines(modalPrestationsBulk.value))
const parsedBulkPrestations = computed(() => parsePrestationsLines(prestationsBulkText.value))

function parsePrestationsLines(raw: string): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const line of raw.split(/\r?\n|;/)) {
    const label = line.replace(/^\s*[-•*\d.)]+\s*/, '').trim()
    if (!label) continue
    const key = label.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(label)
  }
  return out
}

const stats = computed(() => {
  const list = items.value
  return {
    total: list.length,
    actifs: list.filter((s) => s.actif).length,
    inactifs: list.filter((s) => !s.actif).length,
    domestique: list.filter((s) => s.audience === 'DOMESTIQUE').length,
    pro: list.filter((s) => s.audience === 'PROFESSIONNEL').length,
    lesdeux: list.filter((s) => !s.audience || s.audience === 'LES_DEUX').length,
  }
})

const localSearch = ref('')

const filters = computed(() => [
  { key: 'tous' as const, label: 'Tous', count: stats.value.total },
  { key: 'actifs' as const, label: 'Actifs', count: stats.value.actifs },
  { key: 'inactifs' as const, label: 'Inactifs', count: stats.value.inactifs },
  { key: 'domestique' as const, label: 'Domestique', count: stats.value.domestique },
  { key: 'pro' as const, label: 'Pro', count: stats.value.pro },
  { key: 'lesdeux' as const, label: 'Les deux', count: stats.value.lesdeux },
])

const tabRows = computed(() => {
  let list = items.value
  if (activeTab.value === 'actifs') list = list.filter((s) => s.actif)
  else if (activeTab.value === 'inactifs') list = list.filter((s) => !s.actif)
  else if (activeTab.value === 'domestique') list = list.filter((s) => s.audience === 'DOMESTIQUE')
  else if (activeTab.value === 'pro') list = list.filter((s) => s.audience === 'PROFESSIONNEL')
  else if (activeTab.value === 'lesdeux') {
    list = list.filter((s) => !s.audience || s.audience === 'LES_DEUX')
  }
  const q = localSearch.value.trim().toLowerCase()
  if (!q) return list
  return list.filter((s) =>
    [s.libelle, s.slug, audienceLabel(s.audience)]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q)),
  )
})

function audienceLabel(audience?: string | null) {
  switch (audience) {
    case 'DOMESTIQUE':
      return 'Domestique'
    case 'PROFESSIONNEL':
      return 'Professionnel'
    case 'LES_DEUX':
    default:
      return 'Les deux'
  }
}

function audienceBadgeClass(audience?: string | null) {
  switch (audience) {
    case 'DOMESTIQUE':
      return 'bg-[#E8EEFF] text-[#2F6BFF]'
    case 'PROFESSIONNEL':
      return 'bg-[#FFF3CD] text-[#9A6B00]'
    default:
      return 'bg-[#E7F7EE] text-[#127A45]'
  }
}

const {
  page,
  pageSize,
  pageItems,
  total: listTotal,
  totalPages,
  goToPage,
} = useAdminListQuery(tabRows)

watch([activeTab, localSearch], () => {
  page.value = 1
})

onMounted(() => {
  loadServices()
})

async function loadServices() {
  loading.value = true
  loadError.value = ''
  try {
    const response = await fetchAdminApi<unknown>('/admin/services')
    const payload = unwrapServicesListResponse(response)
    const raw = payload.items
    items.value = Array.isArray(raw) ? raw : []
  } catch (e) {
    console.error(e)
    items.value = []
    loadError.value = extractApiMessage(e, 'Impossible de charger les métiers.')
  } finally {
    loading.value = false
  }
}

function extractApiMessage(err: unknown, fallback: string): string {
  const e = err as { data?: { message?: string | string[] }; message?: string }
  const m = e?.data?.message
  if (typeof m === 'string' && m.trim()) return m
  if (Array.isArray(m) && m[0]) return String(m[0])
  if (e?.message && typeof e.message === 'string') return e.message
  return fallback
}

function formatInt(value: number) {
  return new Intl.NumberFormat('fr-FR').format(value ?? 0)
}

function formatDate(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function openCreateModal() {
  actionError.value = ''
  modalError.value = ''
  modalMode.value = 'create'
  modalServiceId.value = null
  modalLibelle.value = ''
  modalAudience.value = 'LES_DEUX'
  modalIcone.value = ''
  modalPrestationsBulk.value = ''
  modalOpen.value = true
}

function openEditModal(row: ServiceRow) {
  actionError.value = ''
  modalError.value = ''
  modalMode.value = 'edit'
  modalServiceId.value = row.id
  modalLibelle.value = row.libelle
  modalAudience.value =
    row.audience === 'DOMESTIQUE' || row.audience === 'PROFESSIONNEL'
      ? row.audience
      : 'LES_DEUX'
  modalIcone.value = row.icone ?? ''
  modalPrestationsBulk.value = ''
  modalOpen.value = true
}

function closeModal() {
  if (modalSaving.value) return
  modalOpen.value = false
  modalMode.value = 'create'
  modalServiceId.value = null
  modalLibelle.value = ''
  modalAudience.value = 'LES_DEUX'
  modalIcone.value = ''
  modalPrestationsBulk.value = ''
  modalError.value = ''
}

function unwrapCatalogueResponse(response: unknown): {
  items?: CatalogueRow[]
  created?: number
  skipped?: number
} {
  if (!response || typeof response !== 'object') return {}
  const r = response as Record<string, unknown>
  const inner =
    r.data && typeof r.data === 'object' && !Array.isArray(r.data)
      ? (r.data as Record<string, unknown>)
      : r
  return {
    items: Array.isArray(inner.items) ? (inner.items as CatalogueRow[]) : undefined,
    created: typeof inner.created === 'number' ? inner.created : undefined,
    skipped: typeof inner.skipped === 'number' ? inner.skipped : undefined,
  }
}

async function openPrestationsModal(row: ServiceRow) {
  prestationsServiceId.value = row.id
  prestationsServiceLibelle.value = row.libelle
  prestationsBulkText.value = ''
  prestationsBulkError.value = ''
  prestationsInfo.value = ''
  prestationsLoadError.value = ''
  prestationsModalOpen.value = true
  await loadCatalogue(row.id)
}

function closePrestationsModal() {
  if (prestationsSaving.value) return
  prestationsModalOpen.value = false
  prestationsServiceId.value = null
  prestationsServiceLibelle.value = ''
  prestationsItems.value = []
  prestationsBulkText.value = ''
  prestationsBulkError.value = ''
  prestationsInfo.value = ''
  prestationsLoadError.value = ''
}

async function loadCatalogue(serviceId: string) {
  prestationsLoading.value = true
  prestationsLoadError.value = ''
  try {
    const response = await fetchAdminApi<unknown>(`/admin/services/${serviceId}/prestations`)
    const payload = unwrapCatalogueResponse(response)
    prestationsItems.value = Array.isArray(payload.items) ? payload.items : []
  } catch (e) {
    console.error(e)
    prestationsItems.value = []
    prestationsLoadError.value = extractApiMessage(e, 'Impossible de charger les prestations.')
  } finally {
    prestationsLoading.value = false
  }
}

async function submitBulkPrestations() {
  if (!prestationsServiceId.value || prestationsSaving.value) return
  const libelles = parsedBulkPrestations.value
  if (!libelles.length) {
    prestationsBulkError.value = 'Ajoutez au moins une prestation.'
    return
  }
  prestationsSaving.value = true
  prestationsBulkError.value = ''
  prestationsInfo.value = ''
  try {
    const response = await fetchAdminApi<unknown>(
      `/admin/services/${prestationsServiceId.value}/prestations/bulk`,
      { body: { libelles } },
      'POST',
    )
    const payload = unwrapCatalogueResponse(response)
    prestationsItems.value = Array.isArray(payload.items) ? payload.items : []
    prestationsBulkText.value = ''
    const created = payload.created ?? 0
    const skipped = payload.skipped ?? 0
    prestationsInfo.value =
      created > 0
        ? `${created} prestation(s) ajoutée(s)${skipped ? ` · ${skipped} doublon(s) ignoré(s)` : ''}.`
        : skipped
          ? `Aucune nouvelle prestation (${skipped} déjà présentes).`
          : 'Aucune prestation ajoutée.'
    const cur = items.value.find((x) => x.id === prestationsServiceId.value)
    if (cur) cur.prestationsCount = prestationsItems.value.length
  } catch (e) {
    console.error(e)
    prestationsBulkError.value = extractApiMessage(e, 'Ajout impossible.')
  } finally {
    prestationsSaving.value = false
  }
}

async function deletePrestation(item: CatalogueRow) {
  if (!prestationsServiceId.value || deletingPrestationId.value) return
  const ok = window.confirm(`Retirer « ${item.libelle} » du catalogue ?`)
  if (!ok) return
  deletingPrestationId.value = item.id
  prestationsLoadError.value = ''
  try {
    await fetchAdminApi(
      `/admin/services/${prestationsServiceId.value}/prestations/${item.id}`,
      undefined,
      'DELETE',
    )
    prestationsItems.value = prestationsItems.value.filter((x) => x.id !== item.id)
    const cur = items.value.find((x) => x.id === prestationsServiceId.value)
    if (cur) cur.prestationsCount = prestationsItems.value.length
  } catch (e) {
    console.error(e)
    prestationsLoadError.value = extractApiMessage(e, 'Suppression impossible.')
  } finally {
    deletingPrestationId.value = null
  }
}

function unwrapUploadUrl(response: unknown): string {
  if (!response || typeof response !== 'object') return ''
  const r = response as Record<string, unknown>
  const inner = r.data && typeof r.data === 'object' ? (r.data as Record<string, unknown>) : r
  const url = inner.url
  return typeof url === 'string' ? url.trim() : ''
}

async function onIconSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || iconUploading.value) return
  modalError.value = ''
  iconUploading.value = true
  try {
    const form = new FormData()
    form.append('file', file)
    const response = await fetchAdminApi<unknown>('/documents/upload', { body: form }, 'POST')
    const url = unwrapUploadUrl(response)
    if (!url) {
      modalError.value = "L'envoi de l'icône n'a pas renvoyé d'adresse."
      return
    }
    modalIcone.value = url
  } catch (e) {
    console.error(e)
    modalError.value = extractApiMessage(e, "Impossible d'envoyer l'icône.")
  } finally {
    iconUploading.value = false
  }
}

async function submitModal() {
  const libelle = modalLibelle.value.trim()
  if (!libelle || modalSaving.value) return
  modalError.value = ''
  modalSaving.value = true
  actionError.value = ''
  try {
    if (modalMode.value === 'create') {
      await fetchAdminApi(
        '/admin/services',
        {
          body: {
            libelle,
            audience: modalAudience.value,
            icone: modalIcone.value.trim() || null,
            prestations: parsedCreatePrestations.value,
          },
        },
        'POST',
      )
    } else {
      if (!modalServiceId.value) {
        modalError.value = 'Métier introuvable.'
        return
      }
      await fetchAdminApi(
        `/admin/services/${modalServiceId.value}`,
        {
          body: {
            libelle,
            audience: modalAudience.value,
            icone: modalIcone.value.trim() || null,
          },
        },
        'PATCH',
      )
    }
    modalOpen.value = false
    modalMode.value = 'create'
    modalServiceId.value = null
    modalLibelle.value = ''
    modalAudience.value = 'LES_DEUX'
    modalIcone.value = ''
    modalPrestationsBulk.value = ''
    modalError.value = ''
    await loadServices()
  } catch (e) {
    console.error(e)
    modalError.value = extractApiMessage(e, 'Enregistrement impossible.')
  } finally {
    modalSaving.value = false
  }
}

function openBlockedDeactivatePopup(row: ServiceRow) {
  blockedDeactivateLibelle.value = row.libelle
  blockedDeactivateCount.value = row.prestatairesCount
  blockedDeactivateOpen.value = true
}

function onClickDesactiver(row: ServiceRow) {
  if (!row.actif || deactivatingId.value) return
  if (row.prestatairesCount > 0) {
    openBlockedDeactivatePopup(row)
    return
  }
  const ok = window.confirm(
    `Désactiver le service « ${row.libelle} » ?`,
  )
  if (!ok) return
  void runDeactivateService(row)
}

async function runDeactivateService(row: ServiceRow) {
  deactivatingId.value = row.id
  actionError.value = ''
  try {
    await fetchAdminApi(`/admin/services/${row.id}`, { body: { actif: false } }, 'PATCH')
    const cur = items.value.find((x) => x.id === row.id)
    if (cur) cur.actif = false
  } catch (e) {
    console.error(e)
    actionError.value = extractApiMessage(e, 'Impossible de désactiver le service.')
  } finally {
    deactivatingId.value = null
  }
}

async function toggleActif(row: ServiceRow) {
  if (togglingId.value) return
  const next = !row.actif
  if (!next && row.prestatairesCount > 0) {
    openBlockedDeactivatePopup(row)
    return
  }
  togglingId.value = row.id
  actionError.value = ''
  try {
    await fetchAdminApi(`/admin/services/${row.id}`, { body: { actif: next } }, 'PATCH')
    const cur = items.value.find((x) => x.id === row.id)
    if (cur) cur.actif = next
  } catch (e) {
    console.error(e)
    actionError.value = extractApiMessage(e, 'Impossible de mettre à jour le statut.')
  } finally {
    togglingId.value = null
  }
}

useHead({
  title: 'Métiers',
})
</script>
