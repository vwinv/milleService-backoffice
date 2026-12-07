<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-[28px] font-bold leading-tight text-[#020B51] sm:text-[32px]">
          Demandes
          <span class="rounded-[14px] bg-[#6B8CFF] px-[0.28em] text-white">Wallet</span>
        </h1>
        <p class="mt-1 text-sm text-[#8B8EA3]">
          Demandes de retrait des prestataires.
        </p>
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
          placeholder="Rechercher un prestataire..."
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
              <th>Date</th>
              <th>Prestataire</th>
              <th>Montant</th>
              <th>Wallet</th>
              <th>Statut</th>
              <th class="admin-table-action">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading" class="admin-table-empty">
              <td colspan="6" class="px-5 py-10 text-center text-[#8B8EA3]">Chargement…</td>
            </tr>
            <tr v-else-if="!pageItems.length" class="admin-table-empty">
              <td colspan="6" class="px-5 py-10 text-center text-[#8B8EA3]">Aucune demande de retrait.</td>
            </tr>
            <tr v-for="row in pageItems" :key="row.id">
              <td class="whitespace-nowrap text-[#5B6180]">{{ formatDate(row.date) }}</td>
              <td class="font-semibold text-[#020B51]">{{ row.prestataireNom }}</td>
              <td class="font-semibold text-[#020B51]">{{ row.montant == null ? '—' : formatFcfa(row.montant) }}</td>
              <td class="text-[#5B6180]">{{ row.wallet }}</td>
              <td>
                <span
                  class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
                  :class="statusBadgeClass(row.status)"
                >
                  <i
                    class="h-2 w-2 rounded-full"
                    :class="statusDotClass(row.status)"
                    aria-hidden="true"
                  />
                  {{ statusLabel(row.status) }}
                </span>
              </td>
              <td class="admin-table-action">
                <div v-if="row.status === 'EN_ATTENTE'" class="inline-flex flex-wrap items-center justify-center gap-2">
                  <AdminActionButton
                    variant="success"
                    class="px-4 py-1.5 text-xs"
                    :disabled="actingId === row.id || paymentModalOpen"
                    @click="openPaymentModal(row)"
                  >
                    Accepter
                  </AdminActionButton>
                  <AdminActionButton
                    variant="danger"
                    class="px-4 py-1.5 text-xs"
                    :loading="actingId === row.id && !paymentModalOpen"
                    :disabled="paymentModalOpen"
                    @click="rejectRequest(row)"
                  >
                    {{ actingId === row.id && !paymentModalOpen ? 'Rejet…' : 'Rejeté' }}
                  </AdminActionButton>
                </div>
                <span v-else class="text-sm text-[#8B8EA3]">—</span>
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
        v-if="paymentModalOpen && paymentRow"
        class="fixed inset-0 z-[70] flex items-center justify-center bg-[#140C44]/50 p-4 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="paiement-modal-title"
        @click.self="closePaymentModal"
      >
        <div class="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
          <div class="flex items-start justify-between gap-3">
            <h2 id="paiement-modal-title" class="text-lg font-bold text-[#020B51]">Valider la demande</h2>
            <button
              type="button"
              class="rounded-full p-1 text-rose-500 transition hover:bg-rose-50"
              aria-label="Fermer"
              @click="closePaymentModal"
            >
              <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div class="mt-5 space-y-5">
            <div>
              <label class="text-sm font-medium text-slate-700">Montant</label>
              <input
                type="text"
                readonly
                class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800"
                :value="paymentRow.montant == null ? '—' : formatFcfa(paymentRow.montant)"
              />
            </div>

            <div>
              <p class="text-sm font-medium text-slate-700">Wallet</p>
              <div class="mt-2 flex flex-wrap gap-2">
                <button
                  v-for="opt in payoutOptions"
                  :key="opt.value"
                  type="button"
                  class="flex min-h-[44px] flex-1 items-center justify-center rounded-full px-3 py-2 text-xs font-semibold transition sm:text-sm"
                  :class="[
                    opt.class,
                    selectedPayout === opt.value
                      ? 'ring-2 ring-[#020B51] ring-offset-2'
                      : 'opacity-90 hover:opacity-100',
                  ]"
                  @click="selectedPayout = opt.value"
                >
                  {{ opt.label }}
                </button>
              </div>
            </div>

            <label class="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3">
              <input
                v-model="payWithPaydunya"
                type="checkbox"
                class="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-[#020B51] focus:ring-[#020B51]"
                :disabled="selectedPayout === 'RIB'"
              />
              <span class="text-sm leading-snug text-slate-700">
                <span class="font-semibold text-slate-900">Envoyer via SamirPay</span>
                (versement mobile money SamirPay). Incompatible avec « Carte bancaire ».
              </span>
            </label>

            <div v-if="payWithPaydunya">
              <label class="text-sm font-medium text-slate-700">Téléphone bénéficiaire</label>
              <input
                v-model="accountAliasStr"
                type="text"
                inputmode="tel"
                autocomplete="tel"
                placeholder="Ex. 77 123 45 67 (défaut : téléphone du profil)"
                class="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none focus:border-[#020B51]/40"
              />
              <p v-if="paymentRow?.prestataireTelephone" class="mt-1 text-xs text-slate-500">
                Profil : {{ paymentRow.prestataireTelephone }}
              </p>
            </div>

            <p class="rounded-xl bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">
              <template v-if="payWithPaydunya">
                SamirPay envoie les fonds sur le mobile money choisi, puis le wallet prestataire est débité
                (ou la demande reste en attente si l’opérateur confirme plus tard).
              </template>
              <template v-else>
                Après avoir versé les fonds au prestataire (Orange Money, Wave, etc.), validez ici : le
                solde de son wallet sera débité et la demande passera en
                <span class="font-semibold text-slate-800">Accepté</span>.
              </template>
            </p>
          </div>

          <div class="mt-8 flex justify-center">
            <AdminActionButton
              class="w-full max-w-xs px-6 py-3 sm:w-auto"
              :loading="paymentSubmitting"
              @click="submitPaymentModal"
            >
              {{ paymentSubmitting ? 'Traitement…' : 'Valider le versement' }}
            </AdminActionButton>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
const { fetchAdminApi } = useAdminFetch()

type WalletSummary = {
  totalSolde: number
  credit: number
  soldeMilleServices: number
  soldesPrestataires: number
  retraitTotal: number
}

type PayoutMethod = 'ORANGE_MONEY' | 'WAVE' | 'FREE_MONEY' | 'RIB'

type WithdrawalRequestStatus = 'EN_ATTENTE' | 'TRAITE' | 'REFUSE'

type WithdrawalRow = {
  id: string
  date: string
  prestataireId: string
  prestataireNom: string
  prestataireTelephone?: string | null
  montant: number | null
  wallet: string
  method: PayoutMethod
  status: WithdrawalRequestStatus
}

function statusLabel(s: WithdrawalRequestStatus): string {
  switch (s) {
    case 'EN_ATTENTE':
      return 'En attente'
    case 'REFUSE':
      return 'Rejeté'
    case 'TRAITE':
      return 'Accepté'
    default:
      return s
  }
}

function statusBadgeClass(s: WithdrawalRequestStatus): string {
  switch (s) {
    case 'EN_ATTENTE':
      return 'bg-[#FFF4E0] text-[#B26A00]'
    case 'REFUSE':
      return 'bg-[#FFF1F1] text-rose-600'
    case 'TRAITE':
      return 'bg-[#E7F7EE] text-[#127A45]'
    default:
      return 'bg-[#EEF0F4] text-[#5B6180]'
  }
}

function statusDotClass(s: WithdrawalRequestStatus): string {
  switch (s) {
    case 'EN_ATTENTE':
      return 'bg-[#F5A524]'
    case 'REFUSE':
      return 'bg-rose-500'
    case 'TRAITE':
      return 'bg-[#22A35A]'
    default:
      return 'bg-[#8B8EA3]'
  }
}

function unwrapApi<T>(response: unknown): T | undefined {
  if (!response || typeof response !== 'object') return undefined
  const r = response as Record<string, unknown>
  if ('data' in r && r.data !== undefined && r.data !== null) return r.data as T
  return response as T
}

const summary = reactive<WalletSummary>({
  totalSolde: 0,
  credit: 0,
  soldeMilleServices: 0,
  soldesPrestataires: 0,
  retraitTotal: 0,
})

const rows = ref<WithdrawalRow[]>([])
const loading = ref(true)
const loadError = ref('')
const actionError = ref('')
const actingId = ref<string | null>(null)

const paymentModalOpen = ref(false)
const paymentRow = ref<WithdrawalRow | null>(null)
const selectedPayout = ref<PayoutMethod>('ORANGE_MONEY')
const paymentSubmitting = ref(false)
const payWithPaydunya = ref(false)
const accountAliasStr = ref('')

const payoutOptions: { value: PayoutMethod; label: string; class: string }[] = [
  { value: 'ORANGE_MONEY', label: 'Orange Money', class: 'bg-black text-white' },
  { value: 'WAVE', label: 'Wave', class: 'bg-sky-400 text-white' },
  {
    value: 'FREE_MONEY',
    label: 'Free Money',
    class: 'border-2 border-red-500 bg-white text-slate-900',
  },
  {
    value: 'RIB',
    label: 'Carte bancaire',
    class: 'border border-slate-300 bg-slate-100 text-slate-800',
  },
]

type StatutFilter = 'all' | WithdrawalRequestStatus

const statutFilter = ref<StatutFilter>('all')
const localSearch = ref('')

const filters = computed(() => [
  { key: 'all' as const, label: 'Tous', count: rows.value.length },
  {
    key: 'EN_ATTENTE' as const,
    label: 'En attente',
    count: rows.value.filter((r) => r.status === 'EN_ATTENTE').length,
  },
  {
    key: 'TRAITE' as const,
    label: 'Acceptés',
    count: rows.value.filter((r) => r.status === 'TRAITE').length,
  },
  {
    key: 'REFUSE' as const,
    label: 'Rejetés',
    count: rows.value.filter((r) => r.status === 'REFUSE').length,
  },
])

const filteredRows = computed(() => {
  const q = localSearch.value.trim().toLowerCase()
  return rows.value.filter((r) => {
    if (statutFilter.value !== 'all' && r.status !== statutFilter.value) return false
    if (!q) return true
    return [r.prestataireNom, r.wallet, r.prestataireTelephone]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q))
  })
})

const {
  page,
  pageSize,
  pageItems,
  total: listTotal,
  totalPages,
  goToPage,
} = useAdminListQuery(filteredRows)

watch([statutFilter, localSearch], () => {
  page.value = 1
})

onMounted(async () => {
  await loadSummary()
  await loadRequests()
})

async function loadSummary() {
  try {
    const response = await fetchAdminApi<unknown>('/admin/wallet/summary')
    const payload = unwrapApi<WalletSummary>(response)
    if (payload) {
      summary.totalSolde = payload.totalSolde ?? 0
      summary.credit = payload.credit ?? 0
      summary.soldeMilleServices = payload.soldeMilleServices ?? 0
      summary.soldesPrestataires = payload.soldesPrestataires ?? 0
      summary.retraitTotal = payload.retraitTotal ?? 0
    }
  } catch (e) {
    console.error(e)
  }
}

async function loadRequests() {
  loading.value = true
  loadError.value = ''
  try {
    const response = await fetchAdminApi<unknown>('/admin/wallet/withdrawal-requests', {
      query: { limit: 1000, offset: 0 },
    })
    const payload = unwrapApi<{ total?: number; items?: WithdrawalRow[] }>(response)
    const items = Array.isArray(payload?.items) ? payload.items : []
    rows.value = items.map((it) => ({
      ...it,
      method: (it.method as PayoutMethod) ?? 'ORANGE_MONEY',
      status: (it.status as WithdrawalRequestStatus) ?? 'EN_ATTENTE',
    }))
  } catch (e) {
    console.error(e)
    rows.value = []
    loadError.value = extractApiMessage(e, 'Impossible de charger les demandes.')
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

function openPaymentModal(row: WithdrawalRow) {
  actionError.value = ''
  paymentRow.value = row
  selectedPayout.value = row.method && payoutOptions.some((o) => o.value === row.method) ? row.method : 'ORANGE_MONEY'
  payWithPaydunya.value = false
  accountAliasStr.value = ''
  paymentModalOpen.value = true
}

watch(selectedPayout, (m) => {
  if (m === 'RIB') payWithPaydunya.value = false
})

function closePaymentModal() {
  if (paymentSubmitting.value) return
  paymentModalOpen.value = false
  paymentRow.value = null
}

async function submitPaymentModal() {
  const row = paymentRow.value
  if (!row || paymentSubmitting.value) return
  if (payWithPaydunya.value && selectedPayout.value === 'RIB') {
    actionError.value = 'SamirPay ne prend pas en charge le RIB / carte bancaire.'
    return
  }
  paymentSubmitting.value = true
  actionError.value = ''
  actingId.value = row.id
  try {
    const response = await fetchAdminApi<unknown>(
      `/admin/wallet/withdrawal-requests/${row.id}`,
      {
        body: {
          decision: 'accept',
          payoutMethod: selectedPayout.value,
          payWithPaydunya: payWithPaydunya.value,
          ...(accountAliasStr.value.trim()
            ? { accountAlias: accountAliasStr.value.trim() }
            : {}),
        },
      },
      'PATCH',
    )
    const payload = unwrapApi<{
      paydunyaStatus?: string
      message?: string
      status?: string
    }>(response)
    if (payload?.paydunyaStatus === 'pending' && payload.message) {
      window.alert(payload.message)
    }
    paymentModalOpen.value = false
    paymentRow.value = null
    await loadRequests()
    await loadSummary()
  } catch (e) {
    console.error(e)
    actionError.value = extractApiMessage(e, 'Validation / acceptation impossible.')
  } finally {
    paymentSubmitting.value = false
    actingId.value = null
  }
}

async function rejectRequest(row: WithdrawalRow) {
  if (actingId.value || paymentModalOpen.value) return
  const ok = window.confirm('Rejeter cette demande de retrait ?')
  if (!ok) return
  actingId.value = row.id
  actionError.value = ''
  try {
    await fetchAdminApi(
      `/admin/wallet/withdrawal-requests/${row.id}`,
      { body: { decision: 'reject' } },
      'PATCH',
    )
    await loadRequests()
    await loadSummary()
  } catch (e) {
    console.error(e)
    actionError.value = extractApiMessage(e, 'Action impossible.')
  } finally {
    actingId.value = null
  }
}

function formatFcfa(value: number) {
  const n = value ?? 0
  const sign = n < 0 ? '−' : ''
  return `${sign}${new Intl.NumberFormat('fr-FR').format(Math.abs(n))} XOF`
}

function formatDate(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

useHead({
  title: 'Demandes de retraits',
})
</script>
