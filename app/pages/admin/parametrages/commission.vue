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
        Commission prélevée sur les prestations clients (part plateforme). Le client paie le montant du travail ;
        la commission est répartie entre Mille Services et le prestataire.
      </p>
    </div>

    <AdminParametragesTabs />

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
        <div class="border-b border-[#EEF0F6] px-5 py-4">
          <b class="block text-base text-[#020B51]">Définir la commission</b>
          <p class="mt-1 text-[12px] text-[#5B6180]">
            Un taux unique pour tous les métiers, ou un taux par métier.
          </p>

          <div class="mt-4 flex flex-wrap items-end gap-3">
            <button
              type="button"
              class="inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 text-[12px] font-semibold transition"
              :class="useUniformRate
                ? 'bg-[#E7F7EE] text-[#127A45]'
                : 'bg-[#EEF0F4] text-[#5B6180]'"
              @click="toggleUniform"
            >
              <span
                class="relative h-5 w-9 shrink-0 rounded-full transition"
                :class="useUniformRate ? 'bg-[#22A35A]' : 'bg-[#C3C7D9]'"
              >
                <i
                  class="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all"
                  :class="useUniformRate ? 'left-4' : 'left-0.5'"
                  aria-hidden="true"
                />
              </span>
              Utilisez le même taux partout
            </button>

            <label class="min-w-[140px] flex-1 text-[12px] font-semibold text-[#8B8EA3]">
              Taux (%)
              <input
                v-model.number="uniformPercent"
                type="number"
                min="0"
                max="100"
                step="0.1"
                :disabled="!useUniformRate || saving"
                class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-medium text-[#020B51] outline-none focus:border-[#020B51] disabled:cursor-not-allowed disabled:bg-[#F7F8FC] disabled:text-[#8B8EA3]"
              >
            </label>

            <button
              v-if="useUniformRate"
              type="button"
              class="inline-flex h-11 items-center rounded-full bg-[#020B51] px-5 text-sm font-semibold text-white disabled:opacity-50"
              :disabled="saving || !uniformDirty"
              @click="saveUniform"
            >
              {{ saving ? 'Enregistrement…' : 'Enregistrer' }}
            </button>
          </div>

          <p
            v-if="uniformDirty"
            class="mt-3 rounded-[14px] border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[12px] font-medium text-amber-900"
          >
            Modifications non enregistrées : le tableau prévisualise le taux unique, mais la base garde encore
            les taux par métier tant que vous n’avez pas cliqué sur Enregistrer.
          </p>
        </div>

        <div class="overflow-x-auto">
          <table class="admin-table min-w-[640px]">
            <thead>
              <tr>
                <th>Métier</th>
                <th>Taux appliqué</th>
                <th>Source</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in rows" :key="row.id">
                <td>
                  <span class="flex items-center gap-2.5">
                    <img
                      v-if="row.icone"
                      :src="row.icone"
                      :alt="row.libelle"
                      class="h-9 w-9 rounded-[12px] object-contain"
                    >
                    <span
                      v-else
                      class="inline-flex h-9 w-9 items-center justify-center rounded-[12px] bg-[#EEF2FF] text-[11px] font-bold text-[#2149C4]"
                    >
                      {{ initials(row.libelle) }}
                    </span>
                    <span>
                      <b class="block font-semibold text-[#020B51]">{{ row.libelle }}</b>
                      <span class="text-[12px] text-[#5B6180]" :class="row.actif ? '' : 'text-rose-500'">
                        {{ row.actif ? 'Actif' : 'Inactif' }}
                      </span>
                    </span>
                  </span>
                </td>
                <td>
                  <b class="text-[#020B51]">{{ formatPercent(displayRate(row)) }} %</b>
                </td>
                <td>
                  <span
                    class="inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold"
                    :class="sourceBadgeClass(row)"
                  >
                    {{ sourceLabel(row) }}
                  </span>
                </td>
                <td class="text-right">
                  <button
                    type="button"
                    class="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E2E5EF] text-[#020B51] transition hover:bg-[#F5F6FA] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
                    :disabled="useUniformRate || saving"
                    aria-label="Modifier"
                    title="Modifier le taux"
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

      <aside class="self-start rounded-[28px] bg-[#020B51] p-5 text-white">
        <b class="text-base">Simulateur de commission</b>
        <p class="mt-0.5 text-[12px] text-[#C9CFF0]">
          Aperçu uniquement — n’enregistre rien.
        </p>
        <label class="mt-3.5 block text-[12px] text-[#C9CFF0]">
          Métier
          <select
            v-model="simServiceId"
            class="mt-1.5 h-[50px] w-full rounded-[14px] border-0 bg-white px-3.5 text-sm font-semibold text-[#020B51] outline-none"
            @change="applySimServiceRate"
          >
            <option value="">Taux global ({{ formatPercent(defaultRate) }} %)</option>
            <option v-for="row in rows" :key="row.id" :value="row.id">
              {{ row.libelle }} — {{ formatPercent(displayRate(row)) }} %
            </option>
          </select>
        </label>
        <label class="mt-3 block text-[12px] text-[#C9CFF0]">
          Montant du travail (F)
          <input
            v-model="simAmount"
            type="text"
            inputmode="numeric"
            class="mt-1.5 h-[50px] w-full rounded-[14px] border-0 bg-white px-3.5 text-sm font-semibold text-[#020B51] outline-none"
          >
        </label>
        <label class="mt-3 block text-[12px] text-[#C9CFF0]">
          Taux simulé (%)
          <input
            v-model.number="simPercent"
            type="number"
            min="0"
            max="100"
            step="0.1"
            class="mt-1.5 h-[50px] w-full rounded-[14px] border-0 bg-white px-3.5 text-sm font-semibold text-[#020B51] outline-none"
          >
        </label>
        <div class="mt-3.5 flex flex-col gap-2">
          <div class="flex items-center justify-between rounded-2xl bg-white/10 px-3.5 py-3">
            <span class="text-[13px] text-[#C9CFF0]">Montant</span>
            <b>{{ formatMoney(simAmountNum) }}</b>
          </div>
          <div class="flex items-center justify-between rounded-2xl bg-white/10 px-3.5 py-3">
            <span class="text-[13px] text-[#C9CFF0]">Part plateforme</span>
            <b>{{ formatMoney(simPlatform) }}</b>
          </div>
          <div class="flex items-center justify-between rounded-2xl bg-white/10 px-3.5 py-3">
            <span class="text-[13px] text-[#C9CFF0]">Part prestataire</span>
            <b>{{ formatMoney(simPrestataire) }}</b>
          </div>
        </div>
        <p v-if="updatedAt" class="mt-3 text-[11px] text-[#9AA3D4]">
          Dernière mise à jour : {{ formatDate(updatedAt) }}
        </p>
      </aside>
    </div>

    <Teleport to="body">
      <div
        v-if="editRow"
        class="fixed inset-0 z-[90] flex items-center justify-center bg-[#020B51]/45 p-5 backdrop-blur-[4px]"
        @click.self="editRow = null"
      >
        <div class="w-full max-w-[480px] rounded-[28px] bg-white p-6 shadow-[0_40px_80px_rgba(2,11,81,.3)]">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h3 class="text-xl font-bold text-[#020B51]">Modifier la commission</h3>
              <p class="mt-1 text-sm text-[#5B6180]">{{ editRow.libelle }}</p>
            </div>
            <button
              type="button"
              class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F1F2F8] text-[#020B51]"
              aria-label="Fermer"
              @click="editRow = null"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                <path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <label class="mt-5 block text-[12px] font-semibold text-[#5B6180]">
            Commission Mille Services (%)
            <input
              v-model="editPercent"
              type="number"
              min="0"
              max="100"
              step="0.1"
              class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal text-[#020B51] outline-none focus:border-[#020B51]"
            >
          </label>
          <p class="mt-1.5 text-[12px] text-[#8B8EA3]">
            Laissez vide pour revenir au taux global ({{ formatPercent(defaultRate) }} %).
          </p>

          <div class="mt-4 rounded-[16px] bg-[#EEF2FF] px-3.5 py-3 text-[13px] font-semibold text-[#2149C4]">
            Sur 10 000 F → plateforme
            {{ formatMoney(10000 * ((parseDraftPercent(editPercent) ?? rateToPercent(defaultRate)) / 100)) }},
            prestataire
            {{ formatMoney(10000 * (1 - ((parseDraftPercent(editPercent) ?? rateToPercent(defaultRate)) / 100))) }}
          </div>

          <div class="mt-5 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              class="inline-flex h-11 items-center rounded-full border border-[#E2E5EF] px-4 text-sm font-semibold text-[#020B51]"
              :disabled="saving"
              @click="editRow = null"
            >
              Annuler
            </button>
            <button
              type="button"
              class="inline-flex h-11 items-center rounded-full bg-[#020B51] px-5 text-sm font-semibold text-white disabled:opacity-50"
              :disabled="saving"
              @click="saveServiceRate"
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
useHead({ title: 'Paramétrages — Commission' })

type ServiceRow = {
  id: string
  libelle: string
  slug: string
  icone: string | null
  actif: boolean
  commissionRate: number | null
  effectiveRate: number
  usesDefault: boolean
}

const { fetchAdminApi } = useAdminFetch()

const loading = ref(true)
const saving = ref(false)
const errorMsg = ref('')
const successMsg = ref('')
const defaultRate = ref(0.35)
const uniformPercent = ref(35)
const useUniformRate = ref(true)
const updatedAt = ref<string | null>(null)
const rows = ref<ServiceRow[]>([])
const editRow = ref<ServiceRow | null>(null)
const editPercent = ref('')

const simAmount = ref('10 000')
const simPercent = ref(35)
const simServiceId = ref('')

const persistedAllDefault = computed(() =>
  rows.value.length === 0 ? true : rows.value.every((r) => r.usesDefault),
)

/** Toggle ON + overrides encore en base, ou taux global modifié. */
const uniformDirty = computed(() => {
  if (!useUniformRate.value) return false
  if (!persistedAllDefault.value) return true
  return rateToPercent(defaultRate.value) !== Number(uniformPercent.value)
})

const simAmountNum = computed(() => {
  const n = Number(String(simAmount.value).replace(/\s/g, '').replace(',', '.'))
  return Number.isFinite(n) && n >= 0 ? n : 0
})
const simRate = computed(() => {
  const p = Number(simPercent.value)
  if (!Number.isFinite(p) || p < 0) return 0
  return Math.min(100, p) / 100
})
const simPlatform = computed(() => simAmountNum.value * simRate.value)
const simPrestataire = computed(() => simAmountNum.value * (1 - simRate.value))

function applySimServiceRate() {
  if (!simServiceId.value) {
    simPercent.value = rateToPercent(defaultRate.value)
    return
  }
  const row = rows.value.find((r) => r.id === simServiceId.value)
  if (!row) {
    simPercent.value = rateToPercent(defaultRate.value)
    return
  }
  simPercent.value = rateToPercent(displayRate(row))
}

function rateToPercent(rate: number) {
  return Math.round(rate * 1000) / 10
}

function formatPercent(rateOrPercent: number) {
  // Accept fraction (0.35) or percent (35)
  const p = rateOrPercent <= 1 ? rateToPercent(rateOrPercent) : rateOrPercent
  return Number.isInteger(p) ? String(p) : p.toFixed(1).replace('.', ',')
}

function formatMoney(n: number) {
  return `${Math.round(n).toLocaleString('fr-FR').replace(/\u202f/g, ' ')} F`
}

function formatDate(iso: string) {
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

function initials(label: string) {
  return label
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
}

function parseDraftPercent(raw: string): number | null {
  const t = String(raw ?? '').trim()
  if (!t) return null
  const n = Number(t.replace(',', '.'))
  if (!Number.isFinite(n) || n < 0 || n > 100) return null
  return n
}

function displayRate(row: ServiceRow) {
  // Prévisualisation brouillon du taux unique (pas encore en base).
  if (useUniformRate.value) {
    const p = Number(uniformPercent.value)
    if (Number.isFinite(p) && p >= 0 && p <= 100) return p / 100
    return defaultRate.value
  }
  return row.effectiveRate
}

function sourceLabel(row: ServiceRow) {
  if (useUniformRate.value) {
    return uniformDirty.value ? 'Global (brouillon)' : 'Global'
  }
  return row.usesDefault ? 'Global' : 'Personnalisé'
}

function sourceBadgeClass(row: ServiceRow) {
  if (useUniformRate.value && uniformDirty.value) {
    return 'bg-amber-100 text-amber-900'
  }
  if (useUniformRate.value || row.usesDefault) {
    return 'bg-[#E1E7FF] text-[#2149C4]'
  }
  return 'bg-[#FFF3CC] text-[#8A5A00]'
}

function toggleUniform() {
  useUniformRate.value = !useUniformRate.value
  if (useUniformRate.value) {
    uniformPercent.value = rateToPercent(defaultRate.value)
    editRow.value = null
  }
}

function openEdit(row: ServiceRow) {
  if (useUniformRate.value) return
  errorMsg.value = ''
  successMsg.value = ''
  editRow.value = row
  editPercent.value =
    row.commissionRate != null ? String(rateToPercent(row.commissionRate)) : ''
}

function extractApiMessage(error: unknown, fallback: string) {
  const value = error as {
    data?: { message?: string | string[] }
    message?: string
    statusMessage?: string
  }
  const message = value.data?.message
  if (typeof message === 'string' && message.trim()) return message
  if (Array.isArray(message) && message[0]) return String(message[0])
  if (typeof value.message === 'string' && value.message.trim()) return value.message
  if (typeof value.statusMessage === 'string' && value.statusMessage.trim()) {
    return value.statusMessage
  }
  return fallback
}

function unwrap(payload: unknown) {
  const raw = payload as Record<string, unknown>
  return (raw?.data && typeof raw.data === 'object' ? raw.data : raw) as {
    defaultRate?: number
    updatedAt?: string | null
    items?: Array<{
      id: string
      libelle: string
      slug: string
      icone: string | null
      actif: boolean
      commissionRate: number | null
      effectiveRate: number
      usesDefault: boolean
    }>
  }
}

async function load(opts?: { silent?: boolean }) {
  if (!opts?.silent) loading.value = true
  errorMsg.value = ''
  try {
    const payload = await fetchAdminApi<unknown>('/admin/commission-settings')
    const data = unwrap(payload)
    defaultRate.value = Number(data.defaultRate ?? 0.35)
    uniformPercent.value = rateToPercent(defaultRate.value)
    simPercent.value = rateToPercent(defaultRate.value)
    updatedAt.value = data.updatedAt ?? null
    rows.value = (data.items ?? []).map((s) => ({
      id: s.id,
      libelle: s.libelle,
      slug: s.slug,
      icone: s.icone,
      actif: s.actif,
      commissionRate: s.commissionRate,
      effectiveRate: s.effectiveRate,
      usesDefault: s.usesDefault,
    }))
    useUniformRate.value = rows.value.every((r) => r.usesDefault)
    if (simServiceId.value && !rows.value.some((r) => r.id === simServiceId.value)) {
      simServiceId.value = ''
    }
    applySimServiceRate()
  } catch (e: unknown) {
    errorMsg.value = extractApiMessage(e, 'Impossible de charger la commission.')
  } finally {
    if (!opts?.silent) loading.value = false
  }
}

async function saveUniform() {
  saving.value = true
  errorMsg.value = ''
  successMsg.value = ''
  try {
    if (
      !Number.isFinite(uniformPercent.value)
      || uniformPercent.value < 0
      || uniformPercent.value > 100
    ) {
      errorMsg.value = 'Le taux doit être entre 0 et 100 %.'
      return
    }
    const serviceRates = rows.value.map((row) => ({
      serviceId: row.id,
      rate: null as null,
    }))
    await fetchAdminApi(
      '/admin/commission-settings',
      {
        body: {
          defaultRate: uniformPercent.value / 100,
          serviceRates,
        },
      },
      'PATCH',
    )
    await load({ silent: true })
    useUniformRate.value = true
    successMsg.value = 'Taux unique appliqué à tous les métiers.'
  } catch (e: unknown) {
    errorMsg.value = extractApiMessage(e, 'Enregistrement impossible.')
  } finally {
    saving.value = false
  }
}

async function saveServiceRate() {
  if (!editRow.value) return
  const serviceId = editRow.value.id
  const serviceLabel = editRow.value.libelle
  saving.value = true
  errorMsg.value = ''
  successMsg.value = ''
  try {
    const draft = String(editPercent.value ?? '').trim()
    let rate: number | null = null
    if (draft) {
      const p = parseDraftPercent(draft)
      if (p == null) {
        errorMsg.value = 'Taux invalide (0–100).'
        return
      }
      rate = p / 100
    }
    await fetchAdminApi(
      '/admin/commission-settings',
      {
        body: {
          serviceRates: [{ serviceId, rate }],
        },
      },
      'PATCH',
    )
    editRow.value = null
    await load({ silent: true })
    if (simServiceId.value === serviceId || !simServiceId.value) {
      simServiceId.value = serviceId
      applySimServiceRate()
    }
    successMsg.value = `Commission « ${serviceLabel} » enregistrée.`
  } catch (e: unknown) {
    errorMsg.value = extractApiMessage(e, 'Enregistrement impossible.')
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>
