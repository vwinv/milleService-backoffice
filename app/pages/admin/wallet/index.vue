<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-[28px] font-bold leading-tight text-[#020B51] sm:text-[32px]">
          Wallet
          <span class="rounded-[14px] bg-[#6B8CFF] px-[0.28em] text-white">finances</span>
        </h1>
        <p class="mt-1 text-sm text-[#8B8EA3]">
          Soldes et transactions de la plateforme.
        </p>
      </div>
    </div>

    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <article class="rounded-[24px] bg-[#020B51] p-5 text-white shadow-[0_8px_24px_rgba(2,11,81,0.12)]">
        <p class="text-xs font-semibold uppercase tracking-wide text-[#C9CFF0]">Wallet général</p>
        <p class="mt-2 text-xl font-bold sm:text-2xl">{{ formatFcfa(summary.totalSolde) }}</p>
        <p class="mt-2 text-xs text-[#A8B0D8]">
          Snapshot · caisse maître
        </p>
      </article>
      <article class="rounded-[24px] bg-[#FFC000] p-5 text-[#020B51] shadow-[0_8px_24px_rgba(255,192,0,0.2)]">
        <p class="text-xs font-semibold uppercase tracking-wide text-[#5B4A00]">Wallet Mille Services</p>
        <p class="mt-2 text-xl font-bold sm:text-2xl">{{ formatFcfa(summary.walletMilleServices) }}</p>
        <p class="mt-2 text-xs text-[#5B4A00]/80">
          Commissions + abonnements (entreprise &amp; prestataire)
        </p>
      </article>
      <article class="rounded-[24px] bg-[#EEF0F4] p-5">
        <p class="text-xs font-semibold uppercase tracking-wide text-[#5B6180]">Abonnements</p>
        <div class="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <p class="text-[12px] font-semibold text-[#8B8EA3]">Prestataires</p>
            <p class="mt-1 text-xl font-bold text-[#020B51] sm:text-2xl">
              {{ formatFcfa(summary.totalAbonnementsPrestataire) }}
            </p>
          </div>
          <div>
            <p class="text-[12px] font-semibold text-[#8B8EA3]">Entreprises</p>
            <p class="mt-1 text-xl font-bold text-[#020B51] sm:text-2xl">
              {{ formatFcfa(summary.abonnementsEntreprise) }}
            </p>
          </div>
        </div>
      </article>
      <article class="admin-table-card p-5">
        <p class="text-xs font-semibold uppercase tracking-wide text-[#8B8EA3]">Commission Mille Services</p>
        <p class="mt-2 text-xl font-bold text-[#127A45] sm:text-2xl">{{ formatFcfa(summary.commissionMilleService) }}</p>
        <p class="mt-2 text-xs text-[#8B8EA3]">Cumul commissions prestations</p>
      </article>
      <article class="admin-table-card p-5">
        <p class="text-xs font-semibold uppercase tracking-wide text-[#8B8EA3]">Solde prestataire</p>
        <p class="mt-2 text-xl font-bold text-[#020B51] sm:text-2xl">{{ formatFcfa(summary.soldePrestataire) }}</p>
        <p class="mt-2 text-xs text-[#8B8EA3]">Snapshot · sommes des wallets prestataires</p>
      </article>
      <article class="admin-table-card p-5">
        <p class="text-xs font-semibold uppercase tracking-wide text-[#8B8EA3]">Total retiré</p>
        <p class="mt-2 text-xl font-bold text-rose-600 sm:text-2xl">{{ formatFcfa(summary.totalRetire) }}</p>
        <p class="mt-2 text-xs text-[#8B8EA3]">Cumul retraits TRAITÉ + retraits plateforme</p>
      </article>
    </section>

    <div class="flex flex-wrap items-center gap-2">
      <button
        v-for="f in txFilters"
        :key="f.key"
        type="button"
        class="admin-filter-pill"
        :class="txTab === f.key ? 'admin-filter-pill-active' : 'admin-filter-pill-idle'"
        @click="txTab = f.key"
      >
        {{ f.label }} · {{ f.count }}
      </button>
    </div>

    <section class="admin-table-card">
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Entité</th>
              <th>Montant</th>
              <th>Wallet</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="txLoading" class="admin-table-empty">
              <td colspan="5" class="px-5 py-10 text-center text-[#8B8EA3]">Chargement…</td>
            </tr>
            <tr v-else-if="!pageItems.length" class="admin-table-empty">
              <td colspan="5" class="px-5 py-10 text-center text-[#8B8EA3]">
                {{ txTab === 'prestataire' ? 'Aucun retrait confirmé.' : 'Aucune transaction.' }}
              </td>
            </tr>
            <tr v-for="tx in pageItems" :key="tx.id">
              <td class="whitespace-nowrap text-[#5B6180]">{{ formatDate(tx.date) }}</td>
              <td class="font-semibold text-[#020B51]">{{ entiteLabel(tx) }}</td>
              <td class="font-semibold text-[#020B51]">{{ tx.montant == null ? '—' : formatFcfa(tx.montant) }}</td>
              <td class="text-[#5B6180]">{{ tx.wallet }}</td>
              <td>
                <span
                  class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
                  :class="statusBadgeClass(tx.statut)"
                >
                  <i
                    class="h-2 w-2 rounded-full"
                    :class="statusDotClass(tx.statut)"
                    aria-hidden="true"
                  />
                  {{ statutLabel(tx.statut) }}
                </span>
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
  </div>
</template>

<script setup lang="ts">
const { fetchAdminApi } = useAdminFetch()

type WalletSummary = {
  totalSolde: number
  walletMilleServices: number
  totalAbonnementsPrestataire: number
  abonnementsEntreprise: number
  commissionMilleService: number
  soldePrestataire: number
  totalRetire: number
  soldeMilleServices: number
}

type AdminTransaction = {
  id: string
  date: string
  prestataireNom: string
  montant: number | null
  wallet: string
  statut: string
  category:
    | 'PAIEMENT_PRESTATION'
    | 'PAIEMENT_ABONNEMENT'
    | 'RETRAIT_PRESTATAIRE'
    | 'RETRAIT_PLATEFORME'
}

function unwrapApi<T>(response: unknown): T | undefined {
  if (!response || typeof response !== 'object') return undefined
  const r = response as Record<string, unknown>
  if ('data' in r && r.data !== undefined && r.data !== null) return r.data as T
  return response as T
}

const summary = reactive<WalletSummary>({
  totalSolde: 0,
  walletMilleServices: 0,
  totalAbonnementsPrestataire: 0,
  abonnementsEntreprise: 0,
  commissionMilleService: 0,
  soldePrestataire: 0,
  totalRetire: 0,
  soldeMilleServices: 0,
})

const transactions = ref<AdminTransaction[]>([])
const txLoading = ref(true)
const txTab = ref<'ms' | 'prestataire'>('ms')

function isMsTransaction(t: AdminTransaction) {
  return (
    t.category === 'PAIEMENT_PRESTATION' ||
    t.category === 'PAIEMENT_ABONNEMENT' ||
    t.category === 'RETRAIT_PLATEFORME'
  )
}

function isPrestataireTransaction(t: AdminTransaction) {
  return t.category === 'RETRAIT_PRESTATAIRE' && t.statut === 'Retrait'
}

const filteredTransactions = computed(() => {
  const list = transactions.value
  if (txTab.value === 'ms') return list.filter(isMsTransaction)
  return list.filter(isPrestataireTransaction)
})

const txFilters = computed(() => [
  {
    key: 'ms' as const,
    label: 'Mille Services',
    count: transactions.value.filter(isMsTransaction).length,
  },
  {
    key: 'prestataire' as const,
    label: 'Prestataire',
    count: transactions.value.filter(isPrestataireTransaction).length,
  },
])

const {
  page,
  pageSize,
  pageItems,
  total: listTotal,
  totalPages,
  goToPage,
} = useAdminListQuery(filteredTransactions)

watch(txTab, () => {
  page.value = 1
})

onMounted(async () => {
  await Promise.all([loadSummary(), loadTransactions()])
})

async function loadSummary() {
  try {
    const response = await fetchAdminApi<unknown>('/admin/wallet/summary')
    const payload = unwrapApi<WalletSummary>(response)
    if (payload) {
      summary.totalSolde = payload.totalSolde ?? 0
      summary.walletMilleServices = payload.walletMilleServices ?? 0
      summary.totalAbonnementsPrestataire = payload.totalAbonnementsPrestataire ?? 0
      summary.abonnementsEntreprise = payload.abonnementsEntreprise ?? 0
      summary.commissionMilleService = payload.commissionMilleService ?? 0
      summary.soldePrestataire = payload.soldePrestataire ?? 0
      summary.totalRetire = payload.totalRetire ?? 0
      summary.soldeMilleServices = payload.soldeMilleServices ?? 0
    }
  } catch (e) {
    console.error(e)
  }
}

async function loadTransactions() {
  txLoading.value = true
  try {
    const response = await fetchAdminApi<unknown>('/admin/transactions', { query: { limit: 1000 } })
    const raw = unwrapApi<AdminTransaction[]>(response)
    transactions.value = Array.isArray(raw) ? raw : []
  } catch (e) {
    console.error(e)
    transactions.value = []
  } finally {
    txLoading.value = false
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

function entiteLabel(tx: AdminTransaction) {
  if (tx.category === 'RETRAIT_PLATEFORME') {
    return tx.prestataireNom?.trim() || 'Retrait plateforme'
  }
  if (tx.category === 'PAIEMENT_PRESTATION' || tx.category === 'PAIEMENT_ABONNEMENT') {
    return tx.prestataireNom?.trim() || '—'
  }
  return tx.prestataireNom?.trim() || 'Prestataire'
}

function statutLabel(statut: string) {
  const s = statut.toLowerCase()
  if (s.includes('depot')) return 'Dépot'
  if (s.includes('retrait')) return 'Retrait'
  return statut
}

function statusBadgeClass(statut: string) {
  const s = statut.toLowerCase()
  if (s.includes('depot')) return 'bg-[#E7F7EE] text-[#127A45]'
  if (s.includes('retrait')) return 'bg-[#FFF1F1] text-rose-600'
  if (s.includes('attente')) return 'bg-[#FFF4E0] text-[#B26A00]'
  return 'bg-[#EEF0F4] text-[#5B6180]'
}

function statusDotClass(statut: string) {
  const s = statut.toLowerCase()
  if (s.includes('depot')) return 'bg-[#22A35A]'
  if (s.includes('retrait')) return 'bg-rose-500'
  if (s.includes('attente')) return 'bg-[#F5A524]'
  return 'bg-[#8B8EA3]'
}

useHead({
  title: 'Wallet',
})
</script>
