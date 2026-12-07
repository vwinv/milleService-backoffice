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

    <div v-else class="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_340px]">
      <section class="overflow-hidden rounded-[28px] border border-[#E8EBF5] bg-white">
        <div class="flex flex-wrap items-end justify-between gap-3 px-5 pb-1.5 pt-5">
          <div>
            <b class="block text-base text-[#020B51]">Taux par métier</b>
            <p class="mt-1 text-[12px] text-[#5B6180]">
              Laissez vide pour appliquer le taux global. Remplissez pour un pourcentage spécifique.
            </p>
          </div>
          <button
            type="button"
            class="text-[12px] font-semibold text-[#2149C4] hover:underline"
            @click="resetAllOverrides"
          >
            Tout remettre au taux global
          </button>
        </div>
        <div class="overflow-x-auto">
          <table class="admin-table min-w-[640px]">
            <thead>
              <tr>
                <th>Métier</th>
                <th>Taux (%)</th>
                <th>Effectif</th>
                <th>Source</th>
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
                  <div class="flex items-center gap-1.5">
                    <input
                      v-model="row.draftPercent"
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      placeholder="Global"
                      class="h-10 w-[88px] rounded-[12px] border border-[#E2E5EF] px-2.5 text-sm text-[#020B51] outline-none focus:border-[#020B51]"
                      @change="markDirty(row)"
                    >
                    <span class="text-[12px] text-[#8B8EA3]">%</span>
                  </div>
                </td>
                <td>
                  <b class="text-[#020B51]">{{ formatPercent(effectiveRate(row)) }} %</b>
                </td>
                <td>
                  <span
                    class="inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold"
                    :class="hasOverride(row)
                      ? 'bg-[#FFF3CC] text-[#8A5A00]'
                      : 'bg-[#E1E7FF] text-[#2149C4]'"
                  >
                    {{ hasOverride(row) ? 'Personnalisé' : 'Global' }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div class="flex flex-col gap-3.5">
        <section class="rounded-[28px] border border-[#E8EBF5] bg-white p-5">
          <b class="text-base text-[#020B51]">Taux global</b>
          <p class="mt-1 text-[12px] leading-relaxed text-[#5B6180]">
            Appliqué à tous les métiers sans pourcentage personnalisé.
          </p>
          <label class="mt-4 block text-[12px] font-semibold text-[#5B6180]">
            Commission Mille Services (%)
            <input
              v-model.number="defaultPercent"
              type="number"
              min="0"
              max="100"
              step="0.1"
              class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal text-[#020B51] outline-none focus:border-[#020B51]"
            >
          </label>
          <p class="mt-1.5 text-[11px] text-[#8B8EA3]">
            Ex. 35 → le prestataire reçoit 65 % du montant du travail.
          </p>

          <div class="mt-4 rounded-2xl bg-[#F5F7FE] px-3.5 py-3 text-[13px] text-[#020B51]">
            <div class="flex justify-between gap-2">
              <span class="text-[#5B6180]">Sur 10 000 F</span>
              <b>{{ formatMoney(10000) }}</b>
            </div>
            <div class="mt-1.5 flex justify-between gap-2">
              <span class="text-[#5B6180]">Part plateforme</span>
              <b>{{ formatMoney(10000 * (defaultPercent / 100)) }}</b>
            </div>
            <div class="mt-1.5 flex justify-between gap-2">
              <span class="text-[#5B6180]">Part prestataire</span>
              <b>{{ formatMoney(10000 * (1 - defaultPercent / 100)) }}</b>
            </div>
          </div>

          <button
            type="button"
            class="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#020B51] text-sm font-semibold text-white disabled:opacity-50"
            :disabled="saving"
            @click="save"
          >
            {{ saving ? 'Enregistrement…' : 'Enregistrer' }}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </section>

        <section class="rounded-[28px] bg-[#020B51] p-5 text-white">
          <b class="text-base">Rappel</b>
          <p class="mt-2 text-[13px] leading-relaxed text-[#C9CFF0]">
            Ces taux sont utilisés au paiement des prestations (répartition wallet),
            dans le tableau de bord et côté application mobile.
          </p>
          <p v-if="updatedAt" class="mt-3 text-[11px] text-[#9AA3D4]">
            Dernière mise à jour : {{ formatDate(updatedAt) }}
          </p>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

type ServiceRow = {
  id: string
  libelle: string
  slug: string
  icone: string | null
  actif: boolean
  commissionRate: number | null
  effectiveRate: number
  usesDefault: boolean
  draftPercent: string
  dirty: boolean
}

const { fetchAdminApi } = useAdminFetch()

const loading = ref(true)
const saving = ref(false)
const errorMsg = ref('')
const successMsg = ref('')
const defaultPercent = ref(35)
const updatedAt = ref<string | null>(null)
const rows = ref<ServiceRow[]>([])

function rateToPercent(rate: number) {
  return Math.round(rate * 1000) / 10
}

function formatPercent(rate: number) {
  const p = rateToPercent(rate)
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
  const t = raw.trim()
  if (!t) return null
  const n = Number(t.replace(',', '.'))
  if (!Number.isFinite(n) || n < 0 || n > 100) return null
  return n
}

function hasOverride(row: ServiceRow) {
  return parseDraftPercent(row.draftPercent) != null
}

function effectiveRate(row: ServiceRow) {
  const p = parseDraftPercent(row.draftPercent)
  if (p != null) return p / 100
  return defaultPercent.value / 100
}

function markDirty(row: ServiceRow) {
  row.dirty = true
}

function resetAllOverrides() {
  for (const row of rows.value) {
    if (row.draftPercent !== '') {
      row.draftPercent = ''
      row.dirty = true
    }
  }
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
    defaultPercent.value = rateToPercent(Number(data.defaultRate ?? 0.35))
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
      draftPercent:
        s.commissionRate != null ? String(rateToPercent(s.commissionRate)) : '',
      dirty: false,
    }))
  } catch (e: unknown) {
    errorMsg.value =
      (e as { message?: string })?.message || 'Impossible de charger la commission.'
  } finally {
    if (!opts?.silent) loading.value = false
  }
}

async function save() {
  saving.value = true
  errorMsg.value = ''
  successMsg.value = ''
  try {
    if (
      !Number.isFinite(defaultPercent.value)
      || defaultPercent.value < 0
      || defaultPercent.value > 100
    ) {
      errorMsg.value = 'Le taux global doit être entre 0 et 100 %.'
      return
    }

    const serviceRates: Array<{ serviceId: string; rate: number | null }> = []
    for (const row of rows.value) {
      const draft = row.draftPercent.trim()
      const prev =
        row.commissionRate != null ? String(rateToPercent(row.commissionRate)) : ''
      if (!row.dirty && draft === prev) continue
      if (!draft) {
        serviceRates.push({ serviceId: row.id, rate: null })
        continue
      }
      const p = parseDraftPercent(draft)
      if (p == null) {
        errorMsg.value = `Taux invalide pour « ${row.libelle} » (0–100).`
        return
      }
      serviceRates.push({ serviceId: row.id, rate: p / 100 })
    }

    await fetchAdminApi(
      '/admin/commission-settings',
      {
        body: {
          defaultRate: defaultPercent.value / 100,
          serviceRates,
        },
      },
      'PATCH',
    )
    await load({ silent: true })
    successMsg.value = 'Commission enregistrée.'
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
