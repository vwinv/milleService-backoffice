<template>
  <div class="space-y-5">
    <div>
      <span
        class="inline-flex items-center gap-2 rounded-full border border-[#DDE3FF] bg-white px-3.5 py-[7px] text-[12px] font-semibold text-[#3448C5]"
      >
        <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
        Administration
      </span>
      <h1 class="mt-2.5 text-[28px] font-bold leading-tight text-[#020B51] sm:text-[32px]">
        <span class="rounded-[14px] bg-[#FFC000] px-[0.22em]">Paramétrages</span>
      </h1>
      <p class="mt-2 text-sm text-[#5B6180]">
        Les prix catalogue sont en Franc CFA. Les taux ci-dessous convertissent Euro et Dollar.
      </p>
    </div>

    <AdminParametragesTabs />

    <p class="text-sm text-[#5B6180]">
      Les taux marché sont actualisés automatiquement chaque jour.
      <template v-if="marketFetchedAt">
        Dernière synchro :
        <b class="text-[#020B51]">{{ formatDateTime(marketFetchedAt) }}</b>
      </template>
    </p>

    <div
      v-if="errorMsg"
      class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
    >
      {{ errorMsg }}
    </div>
    <div
      v-if="successMsg"
      class="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
    >
      {{ successMsg }}
    </div>

    <div v-if="loading" class="py-16 text-center text-[#8B8EA3]">Chargement…</div>

    <div v-else class="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_360px]">
      <section class="overflow-hidden rounded-[28px] border border-[#E8EBF5] bg-white">
        <b class="block px-5 pb-1.5 pt-5 text-base text-[#020B51]">Taux de change</b>
        <div class="overflow-x-auto">
          <table class="admin-table min-w-[860px]">
            <thead>
              <tr>
                <th>Change</th>
                <th>Taux référentiel</th>
                <th>Taux appliqué</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in pairs" :key="row.id">
                <td>
                  <span class="flex items-center gap-2.5">
                    <span class="inline-flex h-10 min-w-10 items-center justify-center rounded-[13px] bg-[#EEF2FF] px-2 text-[11px] font-bold text-[#2149C4]">
                      {{ row.from }}/{{ row.to }}
                    </span>
                    <span>
                      <b class="block font-semibold text-[#020B51]">{{ row.label }}</b>
                      <span class="text-[12px] text-[#5B6180]">
                        1 {{ symbol(row.from) }} = … {{ symbol(row.to) }}
                      </span>
                    </span>
                  </span>
                </td>
                <td>
                  <b class="text-[#020B51]">
                    <template v-if="row.marketRate != null">
                      {{ formatRate(row.marketRate, row.to) }}
                    </template>
                    <template v-else>—</template>
                  </b>
                </td>
                <td>
                  <b class="text-[#020B51]">{{ formatRate(row.appliedRate, row.to) }}</b>
                  <span
                    v-if="row.useMarket"
                    class="ml-2 inline-flex rounded-full bg-[#E1E7FF] px-2 py-0.5 text-[10px] font-semibold text-[#2149C4]"
                  >
                    Marché
                  </span>
                  <span
                    v-else
                    class="ml-2 inline-flex rounded-full bg-[#FFF3CC] px-2 py-0.5 text-[10px] font-semibold text-[#8A5A00]"
                  >
                    Personnalisé
                  </span>
                </td>
                <td class="text-right">
                  <button
                    type="button"
                    class="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E2E5EF] text-[#020B51] hover:bg-[#F5F6FA]"
                    aria-label="Modifier"
                    @click="openEdit(row)"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 20h9" />
                      <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                    </svg>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="self-start rounded-[28px] bg-[#020B51] p-5 text-white">
        <b class="text-base">Simulateur de conversion</b>
        <p class="mt-0.5 text-[12px] text-[#C9CFF0]">
          Conversion avec les <b class="font-semibold text-white">taux appliqués</b>
        </p>
        <label class="mt-3.5 block text-[12px] text-[#C9CFF0]">
          Montant en Franc CFA
          <input
            v-model="simAmount"
            type="text"
            inputmode="numeric"
            class="mt-1.5 h-[50px] w-full rounded-[14px] border-0 bg-white px-3.5 text-sm font-semibold text-[#020B51] outline-none"
          >
        </label>
        <div class="mt-3.5 flex flex-col gap-2">
          <div
            v-for="item in simResults"
            :key="item.code"
            class="flex items-center justify-between rounded-2xl bg-white/10 px-3.5 py-3"
          >
            <span class="min-w-0">
              <span class="block text-[13px] text-[#C9CFF0]">{{ item.label }}</span>
              <span class="mt-0.5 block text-[11px] text-[#9AA3D4]">
                1 {{ item.symbol }} = {{ item.rateLabel }} F
              </span>
            </span>
            <b class="text-right text-base">
              {{ item.value }} {{ item.symbol }}
              <span class="mt-0.5 block text-[11px] font-medium text-[#C9CFF0]">
                {{ formatFcfa(simAmountNum) }} F
              </span>
            </b>
          </div>
        </div>
      </section>
    </div>

    <Teleport to="body">
      <div
        v-if="editForm"
        class="fixed inset-0 z-[90] flex items-center justify-center bg-[#020B51]/45 p-5 backdrop-blur-[4px]"
        @click.self="editForm = null"
      >
        <div class="w-full max-w-[480px] rounded-[28px] bg-white p-6 shadow-[0_40px_80px_rgba(2,11,81,.3)]">
          <div class="flex items-start justify-between gap-3">
            <h3 class="text-xl font-bold text-[#020B51]">
              {{ editForm.title }}
            </h3>
            <button
              type="button"
              class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F1F2F8] text-[#020B51]"
              aria-label="Fermer"
              @click="editForm = null"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                <path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div
            v-if="editForm.hint"
            class="mt-4 rounded-[16px] border border-[#F0E0A8] bg-[#FFF8E1] px-3.5 py-3 text-[13px] leading-relaxed text-[#8A5A00]"
          >
            {{ editForm.hint }}
          </div>

          <div class="mt-4 grid gap-3">
            <label class="block text-[12px] font-semibold text-[#5B6180]">
              Code ISO
              <input
                :value="editForm.code"
                type="text"
                readonly
                class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] bg-[#F7F8FC] px-3.5 text-sm font-semibold text-[#020B51] outline-none"
              >
            </label>
            <label class="block text-[12px] font-semibold text-[#5B6180]">
              Nom de la devise
              <input
                :value="editForm.name"
                type="text"
                readonly
                class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] bg-[#F7F8FC] px-3.5 text-sm text-[#020B51] outline-none"
              >
            </label>
            <label class="block text-[12px] font-semibold text-[#5B6180]">
              Symbole
              <input
                :value="editForm.sym"
                type="text"
                readonly
                class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] bg-[#F7F8FC] px-3.5 text-sm text-[#020B51] outline-none"
              >
            </label>
            <label class="block text-[12px] font-semibold text-[#5B6180]">
              {{ editForm.rateLabel }}
              <input
                v-model="editForm.rate"
                type="text"
                inputmode="decimal"
                class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal text-[#020B51] outline-none focus:border-[#020B51]"
              >
            </label>
          </div>

          <div
            v-if="editForm.preview"
            class="mt-4 rounded-[16px] bg-[#EEF2FF] px-3.5 py-3 text-[13px] font-semibold text-[#2149C4]"
          >
            {{ editForm.preview }}
          </div>

          <p v-if="editForm.marketRate != null" class="mt-3 text-[12px] text-[#8B8EA3]">
            Taux référentiel :
            {{ formatRate(editForm.marketRate, editForm.to) }}
            <button
              type="button"
              class="ml-1 font-semibold text-[#2149C4] hover:underline"
              :disabled="saving"
              @click="useMarketRate"
            >
              l’utiliser
            </button>
          </p>

          <div class="mt-5 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              class="inline-flex h-11 items-center rounded-full border border-[#E2E5EF] px-4 text-sm font-semibold text-[#020B51]"
              @click="editForm = null"
            >
              Annuler
            </button>
            <button
              type="button"
              class="inline-flex h-11 items-center rounded-full bg-[#020B51] px-5 text-sm font-semibold text-white disabled:opacity-50"
              :disabled="saving"
              @click="saveCustomRate"
            >
              {{ saving ? 'Enregistrement…' : 'Enregistrer' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

type FxPairId = 'eur_xof' | 'usd_xof' | 'eur_usd' | 'usd_eur'

type FxPair = {
  id: FxPairId
  label: string
  from: string
  to: string
  marketRate: number | null
  appliedRate: number
  useMarket: boolean
}

type EditForm = {
  id: FxPairId
  title: string
  code: string
  name: string
  sym: string
  from: string
  to: string
  rateLabel: string
  hint: string | null
  preview: string | null
  marketRate: number | null
  rate: string
}

const CURRENCY_META: Record<string, { name: string; sym: string }> = {
  EUR: { name: 'Euro', sym: '€' },
  USD: { name: 'Dollar américain', sym: '$' },
  XOF: { name: 'Franc CFA', sym: 'F' },
}

const { fetchAdminApi } = useAdminFetch()

const loading = ref(true)
const saving = ref(false)
const errorMsg = ref('')
const successMsg = ref('')
const pairs = ref<FxPair[]>([])
const marketFetchedAt = ref<string | null>(null)
const editForm = ref<EditForm | null>(null)
const simAmount = ref('10000')

const simAmountNum = computed(() => parseAmount(simAmount.value))

/** Taux appliqué d’une paire (brouillon du modal si édition en cours). */
function appliedRateFor(pairId: FxPairId): number {
  if (editForm.value?.id === pairId) {
    const draft = parseAmount(editForm.value.rate)
    if (draft > 0) return draft
  }
  const pair = pairs.value.find((p) => p.id === pairId)
  return Number(pair?.appliedRate ?? 0)
}

const simResults = computed(() => {
  const amount = simAmountNum.value
  const eurXof = appliedRateFor('eur_xof')
  const usdXof = appliedRateFor('usd_xof')
  return [
    {
      code: 'EUR',
      label: 'Euro',
      symbol: '€',
      rateLabel: eurXof > 0 ? formatRate(eurXof, 'XOF') : '—',
      value: formatConverted(amount, eurXof),
    },
    {
      code: 'USD',
      label: 'Dollar américain',
      symbol: '$',
      rateLabel: usdXof > 0 ? formatRate(usdXof, 'XOF') : '—',
      value: formatConverted(amount, usdXof),
    },
  ]
})

function symbol(code: string) {
  switch (code) {
    case 'EUR': return '€'
    case 'USD': return '$'
    case 'XOF': return 'F'
    default: return code
  }
}

function parseAmount(raw: string | number) {
  const n = Number(String(raw).replace(/\s/g, '').replace(',', '.'))
  return Number.isFinite(n) ? n : 0
}

function formatRate(rate: number, toCode: string) {
  const digits = toCode === 'XOF' ? (rate % 1 === 0 ? 0 : 3) : 4
  return rate.toLocaleString('fr-FR', {
    minimumFractionDigits: toCode === 'XOF' ? 0 : 2,
    maximumFractionDigits: digits,
  }).replace(/\u202f/g, ' ')
}

function formatFcfa(n: number) {
  return Math.round(n).toLocaleString('fr-FR').replace(/\u202f/g, ' ')
}

function formatConverted(amountXof: number, rate: number) {
  if (!rate || rate <= 0) return '—'
  const n = Math.round((amountXof / rate) * 100) / 100
  return n.toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).replace(/\u202f/g, ' ')
}

function formatDateTime(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function unwrap(payload: unknown) {
  const raw = payload as Record<string, unknown>
  return (raw?.data && typeof raw.data === 'object' ? raw.data : raw) as {
    marketFetchedAt?: string | null
    pairs?: FxPair[]
  }
}

function applyPayload(payload: unknown) {
  const data = unwrap(payload)
  marketFetchedAt.value = data.marketFetchedAt ?? null
  pairs.value = (data.pairs ?? []).map((p) => ({
    id: p.id,
    label: p.label,
    from: p.from,
    to: p.to,
    marketRate: p.marketRate == null ? null : Number(p.marketRate),
    appliedRate: Number(p.appliedRate),
    useMarket: Boolean(p.useMarket),
  }))
}

async function load() {
  loading.value = true
  errorMsg.value = ''
  try {
    const payload = await fetchAdminApi<unknown>('/admin/fx-rates')
    applyPayload(payload)
  } catch (e: unknown) {
    errorMsg.value =
      (e as { message?: string })?.message || 'Impossible de charger les taux.'
  } finally {
    loading.value = false
  }
}

function buildPreview(from: string, to: string, rate: number) {
  if (!rate || rate <= 0) return null
  if (to === 'XOF') {
    const a = formatConverted(1000, rate)
    const b = formatConverted(10000, rate)
    return `1 000 F = ${a} ${symbol(from)} · 10 000 F = ${b} ${symbol(from)}`
  }
  if (from === 'EUR' && to === 'USD') {
    return `1 € = ${formatRate(rate, 'USD')} $ · 100 € = ${formatRate(rate * 100, 'USD')} $`
  }
  if (from === 'USD' && to === 'EUR') {
    return `1 $ = ${formatRate(rate, 'EUR')} € · 100 $ = ${formatRate(rate * 100, 'EUR')} €`
  }
  return null
}

function openEdit(row: FxPair) {
  const meta = CURRENCY_META[row.from] ?? { name: row.from, sym: row.from }
  const rateStr = String(row.appliedRate).replace('.', ',')
  const rateNum = row.appliedRate
  const isEurXof = row.id === 'eur_xof'
  const toXof = row.to === 'XOF'

  editForm.value = {
    id: row.id,
    title: toXof ? `Devise ${row.from}` : `Change ${row.from}/${row.to}`,
    code: row.from,
    name: meta.name,
    sym: meta.sym,
    from: row.from,
    to: row.to,
    rateLabel: toXof
      ? 'Taux : 1 unité = … F CFA'
      : `Taux : 1 ${symbol(row.from)} = … ${symbol(row.to)}`,
    hint: isEurXof
      ? 'Parité fixe avec le Franc CFA : le taux ne change normalement pas.'
      : row.useMarket
        ? 'Le taux référentiel est utilisé. Modifiez-le seulement si vous voulez forcer une valeur.'
        : null,
    preview: buildPreview(row.from, row.to, rateNum),
    marketRate: row.marketRate,
    rate: rateStr,
  }
}

watch(
  () => editForm.value?.rate,
  () => {
    if (!editForm.value) return
    const n = parseAmount(editForm.value.rate)
    editForm.value.preview = buildPreview(editForm.value.from, editForm.value.to, n)
  },
)

async function useMarketRate() {
  if (!editForm.value) return
  saving.value = true
  errorMsg.value = ''
  successMsg.value = ''
  try {
    const payload = await fetchAdminApi(
      '/admin/fx-rates',
      { body: { pair: editForm.value.id, useMarket: true } },
      'PATCH',
    )
    applyPayload(payload)
    successMsg.value = 'Taux référentiel appliqué.'
    editForm.value = null
  } catch (e: unknown) {
    const message = (e as { data?: { message?: string | string[] } })?.data?.message
    errorMsg.value =
      (typeof message === 'string' && message)
      || (Array.isArray(message) && message[0])
      || 'Mise à jour impossible.'
  } finally {
    saving.value = false
  }
}

async function saveCustomRate() {
  if (!editForm.value) return
  const rate = parseAmount(editForm.value.rate)
  if (!rate || rate <= 0) {
    errorMsg.value = 'Indiquez un taux valide (> 0).'
    return
  }
  saving.value = true
  errorMsg.value = ''
  successMsg.value = ''
  try {
    const payload = await fetchAdminApi(
      '/admin/fx-rates',
      {
        body: {
          pair: editForm.value.id,
          useMarket: false,
          appliedRate: rate,
        },
      },
      'PATCH',
    )
    applyPayload(payload)
    successMsg.value = 'Taux personnalisé enregistré.'
    editForm.value = null
  } catch (e: unknown) {
    const message = (e as { data?: { message?: string | string[] } })?.data?.message
    errorMsg.value =
      (typeof message === 'string' && message)
      || (Array.isArray(message) && message[0])
      || 'Enregistrement impossible.'
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>
