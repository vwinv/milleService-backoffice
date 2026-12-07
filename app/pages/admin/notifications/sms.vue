<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-[28px] font-bold leading-tight text-[#020B51] sm:text-[32px]">
          Notifications
          <span class="rounded-[14px] bg-[#6B8CFF] px-[0.28em] text-white">utilisateurs</span>
        </h1>
        <p class="mt-1 text-sm text-[#8B8EA3]">
          Campagnes SMS (Yas) vers les numéros des particuliers et prestataires.
        </p>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-full bg-[#020B51] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#020B51]/90 disabled:cursor-not-allowed disabled:opacity-40"
        :disabled="createSubmitting"
        @click="openCreateModal"
      >
        <span class="text-lg leading-none">+</span>
        Créer une campagne SMS
      </button>
    </div>

    <AdminNotificationsTabs />

    <div
      v-if="sendSuccess"
      class="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
    >
      {{ sendSuccess }}
    </div>
    <div
      v-if="loadError"
      class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
    >
      {{ loadError }}
    </div>

    <section class="admin-table-card">
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Audience</th>
              <th>Message</th>
              <th>Envoyés</th>
              <th>Échecs</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading" class="admin-table-empty">
              <td colspan="5" class="px-5 py-10 text-center text-[#8B8EA3]">Chargement…</td>
            </tr>
            <tr v-else-if="!pageItems.length" class="admin-table-empty">
              <td colspan="5" class="px-5 py-10 text-center text-[#8B8EA3]">
                Aucune campagne SMS.
              </td>
            </tr>
            <tr v-for="c in pageItems" :key="c.id">
              <td class="whitespace-nowrap text-[#5B6180]">{{ formatDate(c.createdAt) }}</td>
              <td>
                <span class="inline-flex rounded-full bg-[#E7ECFB] px-2.5 py-1 text-xs font-semibold text-[#1B2A6B]">
                  {{ audienceLabel(c.audience) }}
                </span>
              </td>
              <td>
                <div class="max-w-[420px] truncate text-[#020B51]" :title="c.message">
                  {{ c.message }}
                </div>
              </td>
              <td class="font-semibold text-[#127A45]">{{ c.sentCount }}</td>
              <td class="font-semibold" :class="c.failedCount ? 'text-rose-600' : 'text-[#8B8EA3]'">
                {{ c.failedCount }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <AdminListPagination
        :page="page"
        :total-pages="totalPages"
        :total="listTotal"
        :page-size="pageSize"
        @update:page="goToPage"
      />
    </section>
  </div>

  <Teleport to="body">
    <div
      v-if="createModalOpen"
      class="fixed inset-0 z-[70] flex items-center justify-center bg-[#140C44]/50 p-3 backdrop-blur-md sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-sms-title"
      @click.self="closeCreateModal"
    >
      <div class="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div class="flex items-start justify-between gap-3 border-b border-slate-100 p-6">
          <div>
            <h3 id="create-sms-title" class="text-lg font-semibold text-slate-900">
              Créer une campagne SMS
            </h3>
            <p class="mt-1 text-sm text-slate-600">
              Envoi via Yas Business. Seuls les profils avec un numéro valide sont contactés.
            </p>
          </div>
          <button
            type="button"
            class="rounded-full p-1 text-rose-500 transition hover:bg-rose-50"
            aria-label="Fermer"
            @click="closeCreateModal"
          >
            <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="p-6">
          <label class="text-sm font-medium text-slate-700">
            Message SMS
            <textarea
              v-model="createMessage"
              rows="4"
              maxlength="160"
              placeholder="Votre SMS (160 caractères max)…"
              class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none focus:border-[#020B51]/40"
            />
          </label>
          <p class="mt-1 text-right text-xs text-slate-500">
            {{ createMessage.length }} / 160
          </p>

          <div class="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p class="text-sm font-semibold text-slate-900">Cible</p>
            <label class="mt-3 block text-sm font-medium text-slate-700">
              Audience
              <select
                v-model="createAudienceMode"
                class="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-[#020B51]/40"
              >
                <option value="SELECTION">Sélection (particuliers + prestataires)</option>
                <option value="TOUT">Tous les utilisateurs</option>
                <option value="PARTICULIER">Tous les particuliers</option>
                <option value="PRESTATAIRE">Tous les prestataires</option>
              </select>
            </label>

            <div
              v-if="createAudienceMode !== 'SELECTION'"
              class="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
            >
              Envoi immédiat à tous les profils de l’audience ayant un numéro de téléphone.
            </div>

            <div v-else class="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <div class="flex items-center justify-between gap-2">
                  <p class="text-sm font-semibold text-slate-900">Particuliers</p>
                  <button
                    type="button"
                    class="text-xs font-semibold text-[#2149C4] hover:underline"
                    @click="selectedClientsUserIds = []"
                  >
                    Effacer
                  </button>
                </div>
                <input
                  v-model="createClientSearchInput"
                  type="search"
                  placeholder="Rechercher…"
                  class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#020B51]/40"
                >
                <div class="mt-2 max-h-[240px] overflow-auto rounded-xl border border-slate-200 bg-white">
                  <div v-if="createClientsLoading" class="px-4 py-6 text-center text-sm text-slate-500">
                    Chargement…
                  </div>
                  <div v-else-if="!createClients.length" class="px-4 py-6 text-center text-sm text-slate-400">
                    Aucun client.
                  </div>
                  <label
                    v-for="c in createClients"
                    :key="c.userId"
                    class="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50"
                  >
                    <span class="min-w-0">
                      <span class="block truncate text-sm font-semibold text-slate-900">{{ c.nomComplet }}</span>
                      <span class="block truncate text-xs text-slate-600">
                        {{ c.telephone || 'Pas de téléphone' }}
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      class="h-4 w-4 rounded border-slate-300 text-[#020B51]"
                      :checked="selectedClientsUserIds.includes(c.userId)"
                      :disabled="!c.telephone"
                      @change="toggleId(selectedClientsUserIds, c.userId)"
                    >
                  </label>
                </div>
              </div>

              <div>
                <div class="flex items-center justify-between gap-2">
                  <p class="text-sm font-semibold text-slate-900">Prestataires</p>
                  <button
                    type="button"
                    class="text-xs font-semibold text-[#2149C4] hover:underline"
                    @click="selectedPrestatairesUserIds = []"
                  >
                    Effacer
                  </button>
                </div>
                <input
                  v-model="createPrestataireSearchInput"
                  type="search"
                  placeholder="Rechercher…"
                  class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#020B51]/40"
                >
                <div class="mt-2 max-h-[240px] overflow-auto rounded-xl border border-slate-200 bg-white">
                  <div v-if="createPrestatairesLoading" class="px-4 py-6 text-center text-sm text-slate-500">
                    Chargement…
                  </div>
                  <div v-else-if="!filteredPrestataires.length" class="px-4 py-6 text-center text-sm text-slate-400">
                    Aucun prestataire.
                  </div>
                  <label
                    v-for="p in filteredPrestataires"
                    :key="p.userId"
                    class="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50"
                  >
                    <span class="min-w-0">
                      <span class="block truncate text-sm font-semibold text-slate-900">{{ p.nom }}</span>
                      <span class="block truncate text-xs text-slate-600">
                        {{ p.telephone || 'Pas de téléphone' }}
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      class="h-4 w-4 rounded border-slate-300 text-[#020B51]"
                      :checked="selectedPrestatairesUserIds.includes(p.userId)"
                      :disabled="!p.telephone"
                      @change="toggleId(selectedPrestatairesUserIds, p.userId)"
                    >
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div
            v-if="createError"
            class="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
          >
            {{ createError }}
          </div>

          <div class="mt-6 flex justify-center gap-3">
            <button
              type="button"
              class="w-full max-w-xs rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
              :disabled="createSubmitting"
              @click="closeCreateModal"
            >
              Annuler
            </button>
            <AdminActionButton
              class="w-full max-w-xs px-6 py-3"
              :loading="createSubmitting"
              :disabled="createAudienceMode === 'SELECTION' && !selectedCount"
              @click="submitCampaign"
            >
              {{ createSubmitting ? 'Envoi…' : 'Envoyer les SMS' }}
            </AdminActionButton>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

type SmsCampaignRow = {
  id: string
  message: string
  audience: string
  sentCount: number
  skippedCount: number
  failedCount: number
  createdAt: string
}

type PickClient = { userId: string; nomComplet: string; telephone: string }
type PickPrestataire = { userId: string; nom: string; telephone: string; email: string }

const { fetchAdminApi } = useAdminFetch()

const campaigns = ref<SmsCampaignRow[]>([])
const loading = ref(false)
const loadError = ref('')
const sendSuccess = ref('')

const {
  page,
  pageSize,
  pageItems,
  total: listTotal,
  totalPages,
  goToPage,
} = useAdminListQuery(campaigns)

const createModalOpen = ref(false)
const createSubmitting = ref(false)
const createError = ref('')
const createMessage = ref('')
type AudienceMode = 'SELECTION' | 'TOUT' | 'PARTICULIER' | 'PRESTATAIRE'
const createAudienceMode = ref<AudienceMode>('SELECTION')

const createClients = ref<PickClient[]>([])
const createClientsLoading = ref(false)
const selectedClientsUserIds = ref<string[]>([])
const createClientSearchInput = ref('')
const createClientsDebouncedSearch = ref('')
let clientsDebounce: ReturnType<typeof setTimeout> | null = null

const createPrestataires = ref<PickPrestataire[]>([])
const createPrestatairesLoading = ref(false)
const selectedPrestatairesUserIds = ref<string[]>([])
const createPrestataireSearchInput = ref('')

const selectedCount = computed(
  () => selectedClientsUserIds.value.length + selectedPrestatairesUserIds.value.length,
)

const filteredPrestataires = computed(() => {
  const q = createPrestataireSearchInput.value.trim().toLowerCase()
  if (!q) return createPrestataires.value
  return createPrestataires.value.filter(
    (p) =>
      p.nom.toLowerCase().includes(q)
      || (p.telephone ?? '').includes(q)
      || (p.email ?? '').toLowerCase().includes(q),
  )
})

watch(createClientSearchInput, (v) => {
  if (clientsDebounce) clearTimeout(clientsDebounce)
  clientsDebounce = setTimeout(() => {
    createClientsDebouncedSearch.value = v
    if (createModalOpen.value) loadCreateClients()
  }, 350)
})

watch(createAudienceMode, async (mode) => {
  if (!createModalOpen.value) return
  if (mode === 'SELECTION') {
    await Promise.all([loadCreateClients(), loadCreatePrestataires()])
  } else {
    selectedClientsUserIds.value = []
    selectedPrestatairesUserIds.value = []
  }
})

function unwrapApi<T>(response: unknown): T | undefined {
  if (!response || typeof response !== 'object') return undefined
  const r = response as Record<string, unknown>
  if ('data' in r && r.data != null) return r.data as T
  return response as T
}

function extractApiMessage(err: unknown, fallback: string): string {
  const e = err as { data?: { message?: string | string[] }; message?: string }
  const m = e?.data?.message
  if (typeof m === 'string' && m.trim()) return m
  if (Array.isArray(m) && m[0]) return String(m[0])
  if (e?.message) return e.message
  return fallback
}

function audienceLabel(raw: string) {
  switch (raw) {
    case 'PARTICULIER': return 'Particuliers'
    case 'PRESTATAIRE': return 'Prestataires'
    case 'SELECTION': return 'Sélection'
    default: return 'Tous'
  }
}

function formatDate(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function toggleId(list: string[], id: string) {
  const idx = list.indexOf(id)
  if (idx >= 0) list.splice(idx, 1)
  else list.push(id)
}

function openCreateModal() {
  sendSuccess.value = ''
  createModalOpen.value = true
  createSubmitting.value = false
  createError.value = ''
  createMessage.value = ''
  createAudienceMode.value = 'SELECTION'
  selectedClientsUserIds.value = []
  selectedPrestatairesUserIds.value = []
  createClientSearchInput.value = ''
  createClientsDebouncedSearch.value = ''
  createPrestataireSearchInput.value = ''
  loadCreateClients()
  loadCreatePrestataires()
}

function closeCreateModal() {
  if (createSubmitting.value) return
  createModalOpen.value = false
}

async function loadCreateClients() {
  createClientsLoading.value = true
  try {
    const response = await fetchAdminApi<unknown>('/admin/clients', {
      query: {
        limit: 40,
        offset: 0,
        ...(createClientsDebouncedSearch.value.trim()
          ? { search: createClientsDebouncedSearch.value.trim() }
          : {}),
      },
    })
    const payload = unwrapApi<{ items?: unknown[] }>(response)
    createClients.value = Array.isArray(payload?.items)
      ? payload!.items!.map((it: any) => ({
          userId: String(it.userId ?? ''),
          nomComplet: String(it.nomComplet ?? ''),
          telephone: String(it.telephone ?? '').trim(),
        }))
      : []
  } catch {
    createClients.value = []
  } finally {
    createClientsLoading.value = false
  }
}

async function loadCreatePrestataires() {
  createPrestatairesLoading.value = true
  try {
    const response = await fetchAdminApi<unknown>('/admin/prestataires', {
      query: { limit: 200 },
    })
    const payload = unwrapApi<{ items?: unknown[] }>(response)
    createPrestataires.value = Array.isArray(payload?.items)
      ? payload!.items!.map((it: any) => ({
          userId: String(it.userId ?? it.user_id ?? ''),
          nom: String(it.nom ?? ''),
          email: String(it.email ?? ''),
          telephone: String(it.telephone ?? '').trim(),
        }))
      : []
  } catch {
    createPrestataires.value = []
  } finally {
    createPrestatairesLoading.value = false
  }
}

async function loadCampaigns() {
  loading.value = true
  loadError.value = ''
  try {
    const response = await fetchAdminApi<unknown>('/admin/notifications/sms', {
      query: { limit: 100, offset: 0 },
    })
    const payload = unwrapApi<{ items?: SmsCampaignRow[] }>(response)
    campaigns.value = Array.isArray(payload?.items) ? payload.items : []
  } catch (e) {
    campaigns.value = []
    loadError.value = extractApiMessage(e, 'Impossible de charger les campagnes SMS.')
  } finally {
    loading.value = false
  }
}

async function submitCampaign() {
  if (createSubmitting.value) return
  createError.value = ''
  const message = createMessage.value.trim()
  if (!message) {
    createError.value = 'Veuillez saisir un message SMS.'
    return
  }

  createSubmitting.value = true
  try {
    const body: Record<string, unknown> = {
      message,
      audience: createAudienceMode.value,
    }
    if (createAudienceMode.value === 'SELECTION') {
      const userIds = [
        ...selectedClientsUserIds.value,
        ...selectedPrestatairesUserIds.value,
      ]
      if (!userIds.length) {
        createError.value = 'Sélectionnez au moins un destinataire avec téléphone.'
        return
      }
      body.userIds = userIds
    }

    const res = await fetchAdminApi<unknown>(
      '/admin/notifications/sms',
      { body },
      'POST',
    )
    const payload = unwrapApi<{
      sent?: number
      failed?: number
      totalTargets?: number
    }>(res) ?? {}
    const sent = Number(payload.sent ?? 0)
    const failed = Number(payload.failed ?? 0)
    sendSuccess.value =
      `Campagne envoyée : ${sent} SMS ok`
      + (failed ? `, ${failed} échec(s)` : '')
      + (payload.totalTargets === 0
        ? ' — aucun numéro valide trouvé pour cette audience.'
        : '.')
    createModalOpen.value = false
    await loadCampaigns()
  } catch (e) {
    createError.value = extractApiMessage(e, 'Envoi SMS impossible.')
  } finally {
    createSubmitting.value = false
  }
}

onMounted(loadCampaigns)

useHead({ title: 'SMS — Notifications' })
</script>
