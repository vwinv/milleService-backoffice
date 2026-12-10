<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-[28px] font-bold leading-tight text-[#020B51] sm:text-[32px]">
          Abonnements
          <span class="rounded-[14px] bg-[#6B8CFF] px-[0.28em] text-white">prestataires</span>
        </h1>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-full bg-[#020B51] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#020B51]/90"
        @click="openCreateModal"
      >
        <span class="text-lg leading-none">+</span>
        Créer un abonnement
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

    <section class="admin-table-card">
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Prestataire</th>
              <th>Offre</th>
              <th>Début</th>
              <th>Fin prévue</th>
              <th>Statut</th>
              <th class="admin-table-action">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading" class="admin-table-empty">
              <td colspan="6" class="px-5 py-10 text-center text-[#8B8EA3]">Chargement…</td>
            </tr>
            <tr v-else-if="!pageItems.length" class="admin-table-empty">
              <td colspan="6" class="px-5 py-10 text-center text-[#8B8EA3]">Aucun abonnement.</td>
            </tr>
            <tr v-for="row in pageItems" :key="row.id">
              <td>
                <div class="min-w-0">
                  <p class="truncate font-semibold text-[#020B51]">{{ row.prestataireNom }}</p>
                  <p class="truncate text-[12px] text-[#8B8EA3]">{{ row.prestataireEmail }}</p>
                </div>
              </td>
              <td>
                <div class="min-w-0">
                  <p class="truncate font-semibold text-[#020B51]">{{ row.offreLibelle }}</p>
                  <p class="truncate text-[12px] text-[#8B8EA3]">{{ formatMoney(row.offrePrix) }} · {{ row.dureeMois }} mois</p>
                </div>
              </td>
              <td class="whitespace-nowrap text-[#5B6180]">{{ formatDate(row.dateDebut) }}</td>
              <td class="whitespace-nowrap text-[#5B6180]">{{ formatDate(row.dateFin) }}</td>
              <td>
                <div class="flex flex-col items-start gap-1">
                  <span
                    class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
                    :class="statutBadgeClass(row.statutAffichage)"
                  >
                    <i
                      class="h-2 w-2 rounded-full"
                      :class="statutDotClass(row.statutAffichage)"
                      aria-hidden="true"
                    />
                    {{ statutLabel(row.statutAffichage) }}
                  </span>
                  <span
                    v-if="expireDansLabel(row)"
                    class="text-xs font-medium text-[#B26A00]"
                  >
                    {{ expireDansLabel(row) }}
                  </span>
                </div>
              </td>
              <td class="admin-table-action">
                <button
                  v-if="shouldShowRenew(row)"
                  type="button"
                  class="rounded-full bg-[#FFF1F1] px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                  :disabled="actionId === row.id"
                  @click="openPaymentModal(row)"
                >
                  Renouveler l'abonnement
                </button>
                <span v-else class="text-xs text-[#8B8EA3]">—</span>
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
        v-if="createModalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-[#140C44]/50 p-4 backdrop-blur-md"
        @click.self="closeCreateModal"
      >
        <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
          <h3 class="text-lg font-bold text-[#020B51]">Créer un abonnement</h3>
          <p class="mt-1 text-sm text-slate-500">Choisissez le prestataire à abonner.</p>

          <input
            v-model="createPrestataireSearch"
            type="search"
            placeholder="Rechercher par nom ou e-mail…"
            class="mt-4 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#020B51]"
          />

          <div class="mt-3 max-h-56 overflow-y-auto rounded-xl border border-slate-200">
            <p v-if="createPrestatairesLoading" class="px-4 py-6 text-center text-sm text-slate-400">
              Chargement…
            </p>
            <p v-else-if="!filteredCreatePrestataires.length" class="px-4 py-6 text-center text-sm text-slate-400">
              Aucun prestataire trouvé.
            </p>
            <button
              v-for="pr in filteredCreatePrestataires"
              :key="pr.id"
              type="button"
              class="flex w-full flex-col items-start border-b border-slate-100 px-4 py-3 text-left text-sm transition last:border-b-0 hover:bg-slate-50"
              :class="createPrestataireId === pr.id ? 'bg-[#EEF2FF]' : ''"
              @click="createPrestataireId = pr.id"
            >
              <span class="font-medium text-slate-800">{{ pr.nom }}</span>
              <span class="text-xs text-slate-500">{{ pr.email || pr.telephone || '—' }}</span>
            </button>
          </div>

          <p v-if="createModalError" class="mt-3 text-sm text-rose-600">{{ createModalError }}</p>

          <div class="mt-6 flex justify-end gap-2">
            <button
              type="button"
              class="rounded-full px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              @click="closeCreateModal"
            >
              Annuler
            </button>
            <AdminActionButton
              :disabled="!createPrestataireId"
              @click="confirmCreatePrestataire"
            >
              Continuer
            </AdminActionButton>
          </div>
        </div>
      </div>

      <div
        v-if="paymentModalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-[#140C44]/50 p-4 backdrop-blur-md"
        @click.self="closePaymentModal"
      >
        <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
          <h3 class="text-lg font-bold text-[#020B51]">
            {{ paymentIsCreate ? 'Créer un abonnement' : "Renouveler l'abonnement" }}
          </h3>
          <p v-if="paymentTarget" class="mt-1 text-sm text-slate-500">
            {{ paymentTarget.prestataireNom }}
          </p>

          <div class="mt-4">
            <label class="mb-2 block text-sm font-medium text-slate-600">Offre</label>
            <select
              v-model="selectedOffreId"
              class="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#020B51]"
            >
              <option value="" disabled>Choisir une offre</option>
              <option v-for="o in offresActives" :key="o.id" :value="o.id">
                {{ o.libelle }} — {{ formatMoney(o.prix) }} ({{ o.dureeMois }} mois)
              </option>
            </select>
          </div>

          <div class="mt-4">
            <p class="mb-2 text-sm font-medium text-slate-600">Moyen de paiement</p>
            <div class="grid grid-cols-3 gap-2">
              <button
                v-for="opt in paymentMethods"
                :key="opt.value"
                type="button"
                class="rounded-xl border px-3 py-2.5 text-sm font-semibold transition"
                :class="
                  paymentMethod === opt.value
                    ? 'border-[#020B51] bg-[#EEF2FF] text-[#020B51]'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                "
                @click="paymentMethod = opt.value"
              >
                {{ opt.label }}
              </button>
            </div>
          </div>

          <p
            v-if="paymentMethod === 'touchpay'"
            class="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600"
          >
            Une page de paiement sécurisée TouchPay s’ouvrira dans un nouvel onglet (Wave, Orange Money, Free Money, carte).
          </p>

          <div v-if="paymentMethod !== 'cash' && paymentMethod !== 'touchpay'" class="mt-4">
            <label class="mb-2 block text-sm font-medium text-slate-600">
              Téléphone {{ paymentMethod === 'wave_sn' ? 'Wave' : 'Orange Money' }}
            </label>
            <input
              v-model="paymentPhone"
              type="tel"
              class="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#020B51]"
              placeholder="Ex. 771234567"
            />
            <p class="mt-1 text-xs text-slate-500">
              Le prestataire recevra une notification {{ paymentMethod === 'wave_sn' ? 'Wave' : 'Orange Money' }}
              pour confirmer.
            </p>
          </div>

          <p
            v-if="paymentWaiting"
            class="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"
          >
            En attente de confirmation du paiement sur le téléphone du prestataire…
            <span class="mt-1 block text-xs text-amber-700">
              L’abonnement ne sera activé qu’après validation SamirPay.
            </span>
          </p>
          <p v-if="paymentInfo" class="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {{ paymentInfo }}
          </p>
          <p v-if="paymentError" class="mt-3 text-sm text-rose-600">{{ paymentError }}</p>

          <div class="mt-6 flex justify-end gap-2">
            <button
              type="button"
              class="rounded-full px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              :disabled="paymentSaving || paymentWaiting"
              @click="closePaymentModal"
            >
              {{ paymentInfo || paymentWaiting ? 'Fermer' : 'Annuler' }}
            </button>
            <AdminActionButton
              v-if="!paymentInfo && !paymentWaiting"
              :variant="paymentIsCreate ? 'primary' : 'danger'"
              :loading="paymentSaving"
              :disabled="!canSubmitPayment"
              @click="submitPayment"
            >
              {{ paymentSaving ? 'Traitement…' : confirmLabel }}
            </AdminActionButton>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
const { fetchAdminApi } = useAdminFetch()

type StatutAffichage = 'ACTIF' | 'EXPIRE' | 'ANNULE'

type AbonnementRow = {
  id: string
  prestataireId: string
  prestataireNom: string
  prestataireEmail: string
  offreId: string
  offreLibelle: string
  offrePrix: number
  dureeMois: number
  dateDebut: string
  dateFin: string
  statutAffichage: StatutAffichage
}

type OffreOption = {
  id: string
  libelle: string
  prix: number
  dureeMois: number
  actif: boolean
}

type PrestataireCreateOption = {
  id: string
  nom: string
  email: string
  telephone: string
}

const items = ref<AbonnementRow[]>([])
const stats = reactive({ total: 0, actifs: 0, expires: 0 })
const loading = ref(true)
const loadError = ref('')
const statutFilter = ref<'all' | 'actif' | 'expire'>('all')
const actionId = ref<string | null>(null)
const localSearch = ref('')

const filters = computed(() => [
  { key: 'all' as const, label: 'Tous', count: stats.total },
  { key: 'actif' as const, label: 'Actifs', count: stats.actifs },
  { key: 'expire' as const, label: 'Expirés', count: stats.expires },
])

const filteredByStatut = computed(() => {
  let list = items.value
  if (statutFilter.value === 'actif') {
    list = list.filter((r) => r.statutAffichage === 'ACTIF')
  } else if (statutFilter.value === 'expire') {
    list = list.filter((r) => r.statutAffichage === 'EXPIRE')
  }
  const q = localSearch.value.trim().toLowerCase()
  if (!q) return list
  return list.filter((r) =>
    [r.prestataireNom, r.prestataireEmail, r.offreLibelle]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q)),
  )
})

const {
  page,
  pageSize,
  pageItems,
  total: listTotal,
  totalPages,
  goToPage,
} = useAdminListQuery(filteredByStatut)

watch([statutFilter, localSearch], () => {
  page.value = 1
})

/** Jours avant la fin : afficher « Expire dans… » et le bouton de renouvellement. */
const EXPIRING_SOON_DAYS = 7

type PaymentMethod = 'cash' | 'wave_sn' | 'orange_money_sn' | 'touchpay'


/** Prestataire de paiement externe (TouchPay) : pas de Wave / OM, un seul bouton. */
const externalCheckout = ref(false)
async function loadPaymentConfig() {
  try {
    const response = await fetchAdminApi<unknown>('/paiement/config')
    const r = response as { data?: { externalCheckout?: boolean }; externalCheckout?: boolean }
    externalCheckout.value = (r?.data ?? r)?.externalCheckout === true
  } catch {
    externalCheckout.value = false
  }
}

const paymentMethods = computed<Array<{ value: PaymentMethod; label: string }>>(() =>
  externalCheckout.value
    ? [
        { value: 'cash', label: 'Cash' },
        { value: 'touchpay', label: 'Payer avec TouchPay' },
      ]
    : [
        { value: 'cash', label: 'Cash' },
        { value: 'wave_sn', label: 'Wave' },
        { value: 'orange_money_sn', label: 'Orange Money' },
      ],
)

const offresActives = ref<OffreOption[]>([])
const createModalOpen = ref(false)
const createPrestataires = ref<PrestataireCreateOption[]>([])
const createPrestatairesLoading = ref(false)
const createPrestataireSearch = ref('')
const createPrestataireId = ref('')
const createModalError = ref('')
const paymentIsCreate = ref(false)
const paymentModalOpen = ref(false)
const paymentTarget = ref<AbonnementRow | null>(null)
const selectedOffreId = ref('')
const paymentMethod = ref<PaymentMethod>('cash')
const paymentPhone = ref('')
const paymentSaving = ref(false)
const paymentWaiting = ref(false)
const paymentError = ref('')
const paymentInfo = ref('')
const pendingInvoiceToken = ref('')

const POLL_INTERVAL_MS = 3000
const POLL_MAX_ATTEMPTS = 40
let pollAborted = false

const canSubmitPayment = computed(() => {
  if (!selectedOffreId.value) return false
  if (paymentMethod.value === 'cash' || paymentMethod.value === 'touchpay') return true
  return paymentPhone.value.replace(/\s+/g, '').length >= 8
})

const confirmLabel = computed(() => {
  if (paymentMethod.value === 'cash') return 'Enregistrer le paiement'
  if (paymentMethod.value === 'touchpay') return 'Payer avec TouchPay'
  return 'Lancer le paiement'
})

const filteredCreatePrestataires = computed(() => {
  const q = createPrestataireSearch.value.trim().toLowerCase()
  if (!q) return createPrestataires.value
  return createPrestataires.value.filter((pr) => {
    const hay = `${pr.nom} ${pr.email} ${pr.telephone}`.toLowerCase()
    return hay.includes(q)
  })
})

onMounted(async () => {
  await Promise.all([loadOffres(), loadAbonnements(), loadPaymentConfig()])
})

function unwrapList<T>(response: unknown): {
  items?: T[]
  stats?: { total?: number; actifs?: number; expires?: number }
  total?: number
} {
  if (!response || typeof response !== 'object') return {}
  const r = response as Record<string, unknown>
  const inner = r.data
  if (inner && typeof inner === 'object' && !Array.isArray(inner)) {
    return inner as { items?: T[]; stats?: { total?: number; actifs?: number; expires?: number }; total?: number }
  }
  return r as { items?: T[]; stats?: { total?: number; actifs?: number; expires?: number }; total?: number }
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
  try {
    const response = await fetchAdminApi<unknown>('/admin/offres')
    const payload = unwrapList<OffreOption & { actif: boolean }>(response)
    offresActives.value = (payload.items ?? []).filter((o) => o.actif)
  } catch {
    offresActives.value = []
  }
}

async function loadAbonnements() {
  loading.value = true
  loadError.value = ''
  try {
    const response = await fetchAdminApi<unknown>('/admin/abonnements', {
      query: {
        statut: 'all',
        limit: 1000,
        offset: 0,
      },
    })
    const payload = unwrapList<AbonnementRow>(response)
    items.value = Array.isArray(payload.items) ? payload.items : []
    stats.total = payload.stats?.total ?? items.value.length
    stats.actifs = payload.stats?.actifs ?? items.value.filter((r) => r.statutAffichage === 'ACTIF').length
    stats.expires = payload.stats?.expires ?? items.value.filter((r) => r.statutAffichage === 'EXPIRE').length
  } catch (e) {
    items.value = []
    loadError.value = extractApiMessage(e, 'Impossible de charger les abonnements.')
  } finally {
    loading.value = false
  }
}

function parseDateFin(iso: string): Date | null {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return null
  const dt = new Date(y, m - 1, d)
  dt.setHours(0, 0, 0, 0)
  return dt
}

function daysUntilEnd(row: AbonnementRow): number | null {
  const fin = parseDateFin(row.dateFin)
  if (!fin) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.round((fin.getTime() - today.getTime()) / (24 * 60 * 60 * 1000))
}

function isExpiringSoon(row: AbonnementRow): boolean {
  if (row.statutAffichage !== 'ACTIF') return false
  const days = daysUntilEnd(row)
  return days !== null && days >= 0 && days <= EXPIRING_SOON_DAYS
}

function shouldShowRenew(row: AbonnementRow): boolean {
  return isExpiringSoon(row) || row.statutAffichage === 'EXPIRE'
}

function expireDansLabel(row: AbonnementRow): string | null {
  if (!isExpiringSoon(row)) return null
  const days = daysUntilEnd(row)
  if (days === null) return null
  if (days === 0) return 'Expire aujourd’hui'
  if (days === 1) return 'Expire demain'
  return `Expire dans ${days} jours`
}

function unwrapApiPayload(response: unknown): Record<string, unknown> {
  if (!response || typeof response !== 'object') return {}
  const r = response as Record<string, unknown>
  const inner = r.data
  if (inner && typeof inner === 'object' && !Array.isArray(inner)) {
    return inner as Record<string, unknown>
  }
  return r
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function openPaymentModal(row: AbonnementRow) {
  paymentIsCreate.value = false
  paymentTarget.value = row
  selectedOffreId.value = row.offreId
  paymentMethod.value = 'cash'
  paymentPhone.value = ''
  paymentError.value = ''
  paymentInfo.value = ''
  paymentWaiting.value = false
  pendingInvoiceToken.value = ''
  paymentModalOpen.value = true
}

async function loadPrestatairesForCreate() {
  createPrestatairesLoading.value = true
  createModalError.value = ''
  try {
    const response = await fetchAdminApi<unknown>('/admin/prestataires', {
      query: { limit: 500 },
    })
    const payload = unwrapList<{
      id: string
      nom: string
      email?: string
      telephone?: string
      items?: never
    }>(response)
    const rows = Array.isArray(payload.items) ? payload.items : []
    createPrestataires.value = rows.map((row) => ({
      id: row.id,
      nom: row.nom,
      email: row.email ?? '',
      telephone: row.telephone ?? '',
    }))
  } catch (e) {
    createPrestataires.value = []
    createModalError.value = extractApiMessage(e, 'Impossible de charger les prestataires.')
  } finally {
    createPrestatairesLoading.value = false
  }
}

function openCreateModal() {
  createPrestataireId.value = ''
  createPrestataireSearch.value = ''
  createModalError.value = ''
  createModalOpen.value = true
  if (!createPrestataires.value.length) {
    loadPrestatairesForCreate()
  }
}

function closeCreateModal() {
  createModalOpen.value = false
  createPrestataireId.value = ''
  createModalError.value = ''
}

function confirmCreatePrestataire() {
  const selected = createPrestataires.value.find((pr) => pr.id === createPrestataireId.value)
  if (!selected) return
  paymentIsCreate.value = true
  paymentTarget.value = {
    id: '',
    prestataireId: selected.id,
    prestataireNom: selected.nom,
    prestataireEmail: selected.email,
    offreId: '',
    offreLibelle: '',
    offrePrix: 0,
    dureeMois: 0,
    dateDebut: '',
    dateFin: '',
    statutAffichage: 'EXPIRE',
  }
  selectedOffreId.value = offresActives.value[0]?.id ?? ''
  paymentMethod.value = 'cash'
  paymentPhone.value = selected.telephone.replace(/\s+/g, '')
  paymentError.value = ''
  paymentInfo.value = ''
  paymentWaiting.value = false
  pendingInvoiceToken.value = ''
  createModalOpen.value = false
  paymentModalOpen.value = true
}

function closePaymentModal() {
  if (paymentSaving.value) return
  pollAborted = true
  paymentWaiting.value = false
  paymentModalOpen.value = false
  paymentTarget.value = null
  paymentIsCreate.value = false
  paymentInfo.value = ''
  pendingInvoiceToken.value = ''
}

async function pollPaydunyaPayment(prestataireId: string, invoiceToken: string) {
  pollAborted = false
  paymentWaiting.value = true
  paymentError.value = ''
  try {
    for (let i = 0; i < POLL_MAX_ATTEMPTS; i++) {
      if (pollAborted) return
      const response = await fetchAdminApi<unknown>(
        '/admin/abonnements/paydunya-invoice-paid',
        {
          query: { prestataireId, invoiceToken },
        },
      )
      const payload = unwrapApiPayload(response)
      if (payload.paid === true) {
        paymentInfo.value =
          'Paiement confirmé. L’abonnement a été activé pour ce prestataire.'
        await loadAbonnements()
        return
      }
      await sleep(POLL_INTERVAL_MS)
    }
    paymentError.value =
      'Paiement non confirmé. Le prestataire doit valider sur son téléphone, ou réessayez plus tard.'
  } finally {
    paymentWaiting.value = false
    pendingInvoiceToken.value = ''
  }
}

async function submitPayment() {
  if (!paymentTarget.value || !canSubmitPayment.value || paymentSaving.value) return
  paymentSaving.value = true
  paymentError.value = ''
  paymentInfo.value = ''
  actionId.value = paymentTarget.value.id || paymentTarget.value.prestataireId
  const prestataireId = paymentTarget.value.prestataireId
  try {
    const response = await fetchAdminApi<unknown>(
      `/admin/abonnements/${prestataireId}/enregistrer-paiement`,
      {
        body: {
          offreId: selectedOffreId.value,
          method: paymentMethod.value,
          ...(paymentMethod.value !== 'cash' && paymentMethod.value !== 'touchpay'
            ? { telephone: paymentPhone.value.replace(/\s+/g, '') }
            : {}),
        },
      },
      'POST',
    )
    const payload = unwrapApiPayload(response)
    const paymentStatus = String(payload.paymentStatus ?? '')

    if (paymentStatus === 'pending_payment') {
      const invoiceToken = String(payload.invoiceToken ?? '').trim()
      if (!invoiceToken) {
        paymentError.value = 'Réponse incomplète du prestataire de paiement (token manquant).'
        return
      }
      const checkoutUrl = String(payload.checkoutUrl ?? '').trim()
      if (paymentMethod.value === 'touchpay' && checkoutUrl) {
        window.open(checkoutUrl, '_blank', 'noopener')
      }
      pendingInvoiceToken.value = invoiceToken
      paymentSaving.value = false
      await pollPaydunyaPayment(prestataireId, invoiceToken)
      return
    }

    if (paymentStatus === 'completed') {
      paymentInfo.value = 'Paiement cash enregistré. Abonnement activé.'
      await loadAbonnements()
      return
    }

    paymentError.value = 'Réponse serveur inattendue.'
  } catch (e) {
    paymentError.value = extractApiMessage(e, 'Enregistrement impossible.')
  } finally {
    paymentSaving.value = false
    actionId.value = null
  }
}

function formatMoney(value: number) {
  return `${new Intl.NumberFormat('fr-FR').format(value ?? 0)} XOF`
}

function formatDate(iso: string) {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-')
  if (!y || !m || !d) return iso
  return `${d}/${m}/${y}`
}

function statutLabel(s: StatutAffichage) {
  if (s === 'ACTIF') return 'Actif'
  if (s === 'ANNULE') return 'Annulé'
  return 'Expiré'
}

function statutBadgeClass(s: StatutAffichage) {
  if (s === 'ACTIF') return 'bg-[#E7F7EE] text-[#127A45]'
  if (s === 'ANNULE') return 'bg-[#EEF0F4] text-[#5B6180]'
  return 'bg-[#FFF4E0] text-[#B26A00]'
}

function statutDotClass(s: StatutAffichage) {
  if (s === 'ACTIF') return 'bg-[#22A35A]'
  if (s === 'ANNULE') return 'bg-[#8B8EA3]'
  return 'bg-[#F5A524]'
}

useHead({ title: 'Abonnements' })
</script>
