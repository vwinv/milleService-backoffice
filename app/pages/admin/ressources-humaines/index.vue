<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <span
          class="inline-flex items-center gap-2 rounded-full border border-[#DDE3FF] bg-white px-3.5 py-[7px] text-[12px] font-semibold text-[#3448C5]"
        >
          <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
          Ressources humaines
        </span>
        <h1 class="mt-2.5 text-[28px] font-bold leading-tight text-[#020B51] sm:text-[32px]">
          Équipe
          <span class="rounded-[14px] bg-[#6B8CFF] px-[0.28em] text-white">terrain</span>
        </h1>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-full bg-[#020B51] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#020B51]/90"
        @click="openCreate"
      >
        <span class="text-lg leading-none">+</span>
        {{ activeTab === 'superviseurs' ? 'Ajouter un superviseur' : 'Ajouter un prestataire' }}
      </button>
    </div>

    <section
      class="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border px-5 py-4"
      :class="salaires.unpaidCount
        ? 'border-rose-200 bg-rose-50'
        : 'border-[#E8EBF5] bg-white'"
    >
      <div class="min-w-0">
        <p class="text-[12px] font-semibold uppercase tracking-wide text-[#8B8EA3]">
          Salaires · {{ salaires.periodeLabel || salaires.periode || '…' }}
        </p>
        <p class="mt-1 text-sm font-semibold text-[#020B51]">
          <template v-if="salaires.unpaidCount">
            <span class="text-rose-700">{{ salaires.unpaidCount }} non payé(s)</span>
            · {{ formatMoney(salaires.totalUnpaid) }}
          </template>
          <template v-else-if="salaires.paidCount">
            Tous les salaires sont payés ({{ formatMoney(salaires.totalPaid) }})
          </template>
          <template v-else>
            Aucun salarié avec salaire renseigné
          </template>
        </p>
        <p class="mt-1 text-[12px] text-[#5B6180]">
          Le paiement groupé s’active à partir du {{ salaires.payUnlockDay || 5 }} de chaque mois
          <template v-if="!salaires.canPay">
            (aujourd’hui : {{ salaires.dayOfMonth }})
          </template>
          · débit wallet Mille Services
        </p>
        <p v-if="salaireMsg" class="mt-1 text-[12px] font-medium text-emerald-700">{{ salaireMsg }}</p>
        <p v-if="salaireError" class="mt-1 text-[12px] font-medium text-rose-700">{{ salaireError }}</p>
      </div>
      <button
        type="button"
        class="inline-flex h-12 items-center rounded-full px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
        :class="salaires.canPay && salaires.unpaidCount ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#C3C7D9]'"
        :disabled="!salaires.canPay || !salaires.unpaidCount || payingSalaires"
        :title="salaires.canPay ? 'Payer tous les salaires non réglés' : `Disponible à partir du ${salaires.payUnlockDay || 5}`"
        @click="payerSalaires"
      >
        {{ payingSalaires ? 'Paiement…' : 'Payer tous les salaires' }}
      </button>
    </section>

    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="admin-filter-pill"
          :class="activeTab === 'superviseurs' ? 'admin-filter-pill-active' : 'admin-filter-pill-idle'"
          @click="activeTab = 'superviseurs'"
        >
          Superviseurs · {{ stats.total }}
        </button>
        <button
          type="button"
          class="admin-filter-pill"
          :class="activeTab === 'prestataires' ? 'admin-filter-pill-active' : 'admin-filter-pill-idle'"
          @click="activeTab = 'prestataires'"
        >
          Prestataires · {{ stats.prestataires }}
        </button>
      </div>
      <label class="relative block w-full max-w-md">
        <input
          v-model="searchQ"
          type="search"
          :placeholder="activeTab === 'superviseurs' ? 'Rechercher un superviseur…' : 'Rechercher un prestataire…'"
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
      v-if="errorMsg"
      class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
    >
      {{ errorMsg }}
    </div>

    <section v-show="activeTab === 'superviseurs'" class="admin-table-card">
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Superviseur</th>
              <th>Téléphone</th>
              <th>Zone supervisée</th>
              <th>Salaire</th>
              <th>Affectées</th>
              <th>En cours</th>
              <th>Depuis le</th>
              <th>Statut</th>
              <th class="admin-table-action">Voir</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loadingSup" class="admin-table-empty">
              <td colspan="9" class="px-5 py-10 text-center text-[#8B8EA3]">Chargement…</td>
            </tr>
            <tr v-else-if="!superviseurs.length" class="admin-table-empty">
              <td colspan="9" class="px-5 py-10 text-center text-[#8B8EA3]">
                Aucun superviseur. Ajoutez-en un pour commencer.
              </td>
            </tr>
            <tr
              v-for="(row, index) in superviseurs"
              :key="row.id"
              :class="isUnpaid('SUPERVISEUR', row.id) ? 'bg-rose-50' : ''"
            >
              <td>
                <div class="flex items-center gap-3">
                  <div
                    class="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full text-[12px] font-bold text-[#020B51]"
                    :style="{ background: avatarColor(index) }"
                  >
                    {{ initials(row.displayName) }}
                  </div>
                  <div class="min-w-0">
                    <p
                      class="truncate font-semibold"
                      :class="isUnpaid('SUPERVISEUR', row.id) ? 'text-rose-700' : 'text-[#020B51]'"
                    >
                      {{ row.displayName }}
                    </p>
                    <p class="truncate text-[12px] text-[#8B8EA3]">{{ row.email }}</p>
                  </div>
                </div>
              </td>
              <td class="text-[#5B6180]">{{ row.telephone || '—' }}</td>
              <td class="text-[#5B6180]">{{ formatZones(row.zones) }}</td>
              <td>
                <span
                  class="font-semibold"
                  :class="isUnpaid('SUPERVISEUR', row.id) ? 'text-rose-700' : 'text-[#020B51]'"
                >
                  {{ salaireLabel('SUPERVISEUR', row.id, row.salaireMensuel) }}
                </span>
              </td>
              <td class="font-semibold text-[#020B51]">{{ formatInt(row.affectees) }}</td>
              <td class="text-[#5B6180]">{{ formatInt(row.enCours) }}</td>
              <td class="text-[#5B6180]">{{ formatDate(row.startedAt) }}</td>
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
                  {{ row.statut }}
                </span>
              </td>
              <td class="admin-table-action">
                <AdminViewButton
                  :to="`/admin/ressources-humaines/superviseurs/${row.id}`"
                  title="Voir le superviseur"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section v-show="activeTab === 'prestataires'" class="admin-table-card">
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Prestataire</th>
              <th>Téléphone</th>
              <th>Métier</th>
              <th>Quartier</th>
              <th>Salaire</th>
              <th>Affectées</th>
              <th>En cours</th>
              <th>Statut</th>
              <th class="admin-table-action">Voir</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loadingPrest" class="admin-table-empty">
              <td colspan="9" class="px-5 py-10 text-center text-[#8B8EA3]">Chargement…</td>
            </tr>
            <tr v-else-if="!prestataires.length" class="admin-table-empty">
              <td colspan="9" class="px-5 py-10 text-center text-[#8B8EA3]">
                Aucun prestataire salarié. Ajoutez-en un pour les prestations entreprise.
              </td>
            </tr>
            <tr
              v-for="(p, index) in prestataires"
              :key="p.id"
              :class="isUnpaid('PRESTATAIRE_INTERNE', p.id) ? 'bg-rose-50' : ''"
            >
              <td>
                <div class="flex items-center gap-3">
                  <div
                    class="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full text-[12px] font-bold text-[#020B51]"
                    :style="{ background: avatarColor(index + 3) }"
                  >
                    {{ initials(p.displayName) }}
                  </div>
                  <div class="min-w-0">
                    <p
                      class="truncate font-semibold"
                      :class="isUnpaid('PRESTATAIRE_INTERNE', p.id) ? 'text-rose-700' : 'text-[#020B51]'"
                    >
                      {{ p.displayName }}
                    </p>
                    <p class="text-[11px] text-[#8B8EA3]">Salarié MS · sans wallet</p>
                  </div>
                </div>
              </td>
              <td class="text-[#5B6180]">{{ p.telephone || '—' }}</td>
              <td class="font-semibold text-[#020B51]">{{ p.metier || '—' }}</td>
              <td class="text-[#5B6180]">{{ p.quartier || '—' }}</td>
              <td>
                <span
                  class="font-semibold"
                  :class="isUnpaid('PRESTATAIRE_INTERNE', p.id) ? 'text-rose-700' : 'text-[#020B51]'"
                >
                  {{ salaireLabel('PRESTATAIRE_INTERNE', p.id, p.salaireMensuel) }}
                </span>
              </td>
              <td class="font-semibold text-[#020B51]">{{ formatInt(p.affectees) }}</td>
              <td class="text-[#5B6180]">{{ formatInt(p.enCours) }}</td>
              <td>
                <span
                  class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
                  :class="p.actif ? 'bg-[#E7F7EE] text-[#127A45]' : 'bg-[#EEF0F4] text-[#5B6180]'"
                >
                  <i
                    class="h-2 w-2 rounded-full"
                    :class="p.actif ? 'bg-[#22A35A]' : 'bg-[#8B8EA3]'"
                    aria-hidden="true"
                  />
                  {{ p.statut }}
                </span>
              </td>
              <td class="admin-table-action">
                <AdminViewButton
                  :to="`/admin/ressources-humaines/prestataires/${p.id}`"
                  title="Voir le prestataire"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Modal superviseur -->
    <Teleport to="body">
      <div
        v-if="createOpen && activeTab === 'superviseurs'"
        class="fixed inset-0 z-[10050] flex items-center justify-center bg-[#140C44]/50 p-4 backdrop-blur-md"
        @click.self="closeCreate"
      >
        <form
          class="relative w-full max-w-md rounded-[24px] bg-white p-6 shadow-xl"
          @submit.prevent="submitCreateSuperviseur"
        >
        <button
          type="button"
          class="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full text-[#8B8EA3] hover:bg-[#F3F5FC]"
          aria-label="Fermer"
          @click="closeCreate"
        >
          ×
        </button>
        <h3 class="pr-8 text-lg font-bold text-[#020B51]">Ajouter un superviseur</h3>
        <p class="mt-1 text-sm text-[#5B6180]">
          Un compte est créé automatiquement et un e-mail d’accès est envoyé.
        </p>

        <label class="mt-4 block text-sm font-semibold text-[#020B51]">
          Prénom et nom
          <input
            v-model="supForm.displayName"
            type="text"
            required
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
            placeholder="Prénom et nom"
          >
        </label>
        <label class="mt-3 block text-sm font-semibold text-[#020B51]">
          Téléphone
          <input
            v-model="supForm.telephone"
            type="tel"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
            placeholder="+221 77 000 00 00"
          >
        </label>
        <label class="mt-3 block text-sm font-semibold text-[#020B51]">
          E-mail
          <input
            v-model="supForm.email"
            type="email"
            required
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
            placeholder="prenom.nom@mille-services.com"
          >
        </label>
        <label class="mt-3 block text-sm font-semibold text-[#020B51]">
          Zone supervisée
          <input
            v-model="supForm.zonesText"
            type="text"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
            placeholder="Ex : Mermoz - Sacré-Cœur"
          >
        </label>

        <p v-if="createError" class="mt-3 text-sm text-rose-600">{{ createError }}</p>
        <p v-if="createOk" class="mt-3 text-sm text-emerald-600">{{ createOk }}</p>

          <div class="mt-5 flex justify-end gap-2">
            <button
              type="button"
              class="rounded-full border border-[#E2E5EF] px-4 py-2.5 text-sm font-semibold text-[#5B6180] hover:bg-[#F3F5FC]"
              @click="closeCreate"
            >
              Annuler
            </button>
            <button
              type="submit"
              class="rounded-full bg-[#020B51] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              :disabled="creating"
            >
              {{ creating ? '…' : 'Ajouter' }}
            </button>
          </div>
        </form>
      </div>
    </Teleport>

    <!-- Modal prestataire interne -->
    <Teleport to="body">
      <div
        v-if="createOpen && activeTab === 'prestataires'"
        class="fixed inset-0 z-[10050] flex items-center justify-center bg-[#140C44]/50 p-4 backdrop-blur-md"
        @click.self="closeCreate"
      >
        <form
          class="relative w-full max-w-md rounded-[24px] bg-white p-6 shadow-xl"
          @submit.prevent="submitCreatePrestataire"
        >
        <button
          type="button"
          class="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full text-[#8B8EA3] hover:bg-[#F3F5FC]"
          aria-label="Fermer"
          @click="closeCreate"
        >
          ×
        </button>
        <h3 class="pr-8 text-lg font-bold text-[#020B51]">Ajouter un prestataire</h3>
        <p class="mt-1 text-sm text-[#5B6180]">
          Salarié Mille Services pour les prestations entreprise uniquement. Pas de wallet.
        </p>

        <label class="mt-4 block text-sm font-semibold text-[#020B51]">
          Prénom et nom
          <input
            v-model="prestForm.displayName"
            type="text"
            required
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
            placeholder="Prénom et nom"
          >
        </label>
        <label class="mt-3 block text-sm font-semibold text-[#020B51]">
          Téléphone
          <input
            v-model="prestForm.telephone"
            type="tel"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
            placeholder="+221 77 000 00 00"
          >
        </label>
        <label class="mt-3 block text-sm font-semibold text-[#020B51]">
          Métier
          <select
            v-model="prestForm.serviceId"
            required
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] bg-white px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
          >
            <option disabled value="">Choisir un métier</option>
            <option v-for="s in metiers" :key="s.id" :value="s.id">{{ s.libelle }}</option>
          </select>
        </label>
        <label class="mt-3 block text-sm font-semibold text-[#020B51]">
          Quartier
          <input
            v-model="prestForm.quartier"
            type="text"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
            placeholder="Ex : Mermoz - Sacré-Cœur"
          >
        </label>

          <p v-if="createError" class="mt-3 text-sm text-rose-600">{{ createError }}</p>
          <p v-if="createOk" class="mt-3 text-sm text-emerald-600">{{ createOk }}</p>

          <div class="mt-5 flex justify-end gap-2">
            <button
              type="button"
              class="rounded-full border border-[#E2E5EF] px-4 py-2.5 text-sm font-semibold text-[#5B6180] hover:bg-[#F3F5FC]"
              @click="closeCreate"
            >
              Annuler
            </button>
            <button
              type="submit"
              class="rounded-full bg-[#020B51] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              :disabled="creating"
            >
              {{ creating ? '…' : 'Ajouter' }}
            </button>
          </div>
        </form>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Ressources humaines' })

type Superviseur = {
  id: string
  displayName: string
  email: string
  telephone: string | null
  zones: string[]
  actif: boolean
  statut: string
  startedAt: string
  affectees: number
  enCours: number
  salaireMensuel?: number | null
}

type PrestataireInterne = {
  id: string
  displayName: string
  telephone: string | null
  metier: string | null
  quartier: string | null
  actif: boolean
  statut: string
  affectees: number
  enCours: number
  salaireMensuel?: number | null
}

type Metier = { id: string; libelle: string }

type SalaireItem = {
  kind: 'SUPERVISEUR' | 'PRESTATAIRE_INTERNE'
  id: string
  montant: number
  paid: boolean
}

type SalairesStatus = {
  periode: string
  periodeLabel: string
  dayOfMonth: number
  canPay: boolean
  payUnlockDay: number
  unpaidCount: number
  paidCount: number
  totalDue: number
  totalPaid: number
  totalUnpaid: number
  items: SalaireItem[]
}

const { fetchAdminApi } = useAdminFetch()

const activeTab = ref<'superviseurs' | 'prestataires'>('superviseurs')
const loadingSup = ref(true)
const loadingPrest = ref(false)
const errorMsg = ref('')
const searchQ = ref('')
const superviseurs = ref<Superviseur[]>([])
const prestataires = ref<PrestataireInterne[]>([])
const metiers = ref<Metier[]>([])
const stats = reactive({ total: 0, prestataires: 0 })
const salaires = reactive<SalairesStatus>({
  periode: '',
  periodeLabel: '',
  dayOfMonth: new Date().getDate(),
  canPay: false,
  payUnlockDay: 5,
  unpaidCount: 0,
  paidCount: 0,
  totalDue: 0,
  totalPaid: 0,
  totalUnpaid: 0,
  items: [],
})
const payingSalaires = ref(false)
const salaireMsg = ref('')
const salaireError = ref('')
let searchTimer: ReturnType<typeof setTimeout> | null = null

const unpaidKeys = computed(() => {
  const set = new Set<string>()
  for (const item of salaires.items) {
    if (!item.paid) set.add(`${item.kind}:${item.id}`)
  }
  return set
})

const paidKeys = computed(() => {
  const map = new Map<string, number>()
  for (const item of salaires.items) {
    if (item.paid) map.set(`${item.kind}:${item.id}`, item.montant)
  }
  return map
})

const createOpen = ref(false)
const creating = ref(false)
const createError = ref('')
const createOk = ref('')

const supForm = reactive({
  displayName: '',
  email: '',
  telephone: '',
  zonesText: '',
})

const prestForm = reactive({
  displayName: '',
  telephone: '',
  serviceId: '',
  quartier: '',
})

const AVATAR_COLORS = ['#D7E4FF', '#FFE6C7', '#D9F2E5', '#F3D9FF', '#FFE0E8', '#E8EEFF']

function avatarColor(index: number) {
  return AVATAR_COLORS[index % AVATAR_COLORS.length]
}

function initials(name: string) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase()
}

function formatZones(zones: string[]) {
  if (!zones?.length) return '—'
  return zones.join(' · ')
}

function formatInt(n: number) {
  return new Intl.NumberFormat('fr-FR').format(n || 0)
}

function formatMoney(n: number) {
  return `${new Intl.NumberFormat('fr-FR').format(Math.round(n || 0))} F`
}

function formatDate(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

function isUnpaid(kind: 'SUPERVISEUR' | 'PRESTATAIRE_INTERNE', id: string) {
  return unpaidKeys.value.has(`${kind}:${id}`)
}

function salaireLabel(
  kind: 'SUPERVISEUR' | 'PRESTATAIRE_INTERNE',
  id: string,
  fallback?: number | null,
) {
  const key = `${kind}:${id}`
  if (unpaidKeys.value.has(key)) {
    const item = salaires.items.find((i) => `${i.kind}:${i.id}` === key)
    return item ? `${formatMoney(item.montant)} · impayé` : 'Impayé'
  }
  if (paidKeys.value.has(key)) {
    return `${formatMoney(paidKeys.value.get(key) || 0)} · payé`
  }
  if (fallback != null && fallback > 0) return formatMoney(fallback)
  return '—'
}

function applySalairesPayload(payload: Record<string, unknown>) {
  salaires.periode = String(payload.periode || '')
  salaires.periodeLabel = String(payload.periodeLabel || '')
  salaires.dayOfMonth = Number(payload.dayOfMonth) || new Date().getDate()
  salaires.canPay = Boolean(payload.canPay)
  salaires.payUnlockDay = Number(payload.payUnlockDay) || 5
  salaires.unpaidCount = Number(payload.unpaidCount) || 0
  salaires.paidCount = Number(payload.paidCount) || 0
  salaires.totalDue = Number(payload.totalDue) || 0
  salaires.totalPaid = Number(payload.totalPaid) || 0
  salaires.totalUnpaid = Number(payload.totalUnpaid) || 0
  salaires.items = Array.isArray(payload.items)
    ? (payload.items as SalaireItem[])
    : []
}

async function loadSalaires() {
  try {
    const response = await fetchAdminApi<unknown>('/admin/rh/salaires')
    applySalairesPayload(unwrap(response))
  } catch {
    /* non bloquant pour la liste */
  }
}

async function payerSalaires() {
  if (!salaires.canPay || !salaires.unpaidCount) return
  if (
    !confirm(
      `Payer ${salaires.unpaidCount} salaire(s) pour un total de ${formatMoney(salaires.totalUnpaid)} ? Le wallet Mille Services sera débité.`,
    )
  ) {
    return
  }
  payingSalaires.value = true
  salaireError.value = ''
  salaireMsg.value = ''
  try {
    const response = await fetchAdminApi('/admin/rh/salaires/payer', {}, 'POST')
    const payload = unwrap(response)
    applySalairesPayload(payload)
    salaireMsg.value =
      typeof payload.message === 'string'
        ? payload.message
        : 'Salaires payés.'
  } catch (error) {
    salaireError.value = extractErrorMessage(error)
  } finally {
    payingSalaires.value = false
  }
}

function parseZones(text: string) {
  return text
    .split(/\s*[·,;/|]\s*|\s+-\s+/)
    .map((z) => z.trim())
    .filter(Boolean)
}

function unwrap(response: unknown): Record<string, unknown> {
  if (!response || typeof response !== 'object') return {}
  const record = response as Record<string, unknown>
  const inner = record.data
  if (inner && typeof inner === 'object' && !Array.isArray(inner)) {
    return inner as Record<string, unknown>
  }
  return record
}

function extractErrorMessage(error: unknown) {
  if (typeof error !== 'object' || !error) return 'Création impossible.'
  const data = (error as { data?: unknown }).data
  if (typeof data === 'string' && data.trim()) return data
  if (data && typeof data === 'object') {
    const message = (data as { message?: unknown }).message
    if (typeof message === 'string' && message.trim()) return message
    if (Array.isArray(message) && message.length) return String(message[0])
  }
  return 'Création impossible.'
}

async function loadSuperviseurs() {
  loadingSup.value = true
  errorMsg.value = ''
  try {
    const query: Record<string, unknown> = {}
    if (searchQ.value.trim() && activeTab.value === 'superviseurs') {
      query.q = searchQ.value.trim()
    }
    const response = await fetchAdminApi<unknown>('/admin/superviseurs', { query })
    const payload = unwrap(response)
    superviseurs.value = Array.isArray(payload.items)
      ? (payload.items as Superviseur[])
      : []
    const s = (payload.stats || {}) as Record<string, number>
    stats.total = Number(s.total ?? superviseurs.value.length) || 0
    if (s.prestataires != null) stats.prestataires = Number(s.prestataires) || 0
  } catch (error) {
    const detail = extractErrorMessage(error)
    errorMsg.value =
      detail && detail !== 'Création impossible.'
        ? `Impossible de charger les superviseurs. ${detail}`
        : 'Impossible de charger les superviseurs.'
    superviseurs.value = []
  } finally {
    loadingSup.value = false
  }
}

async function loadPrestataires(force = false) {
  if (!force && loadingPrest.value) return
  loadingPrest.value = true
  if (activeTab.value === 'prestataires') errorMsg.value = ''
  try {
    const query: Record<string, unknown> = {}
    if (searchQ.value.trim() && activeTab.value === 'prestataires') {
      query.q = searchQ.value.trim()
    }
    const response = await fetchAdminApi<unknown>('/admin/prestataires-internes', { query })
    const payload = unwrap(response)
    prestataires.value = Array.isArray(payload.items)
      ? (payload.items as PrestataireInterne[])
      : []
    const s = (payload.stats || {}) as Record<string, number>
    stats.prestataires = Number(s.total ?? prestataires.value.length) || 0
  } catch {
    if (activeTab.value === 'prestataires') {
      errorMsg.value = 'Impossible de charger les prestataires.'
    }
    prestataires.value = []
  } finally {
    loadingPrest.value = false
  }
}

async function loadMetiers() {
  if (metiers.value.length) return
  try {
    const response = await fetchAdminApi<unknown>('/admin/services')
    const payload = unwrap(response)
    const items = Array.isArray(payload.items) ? payload.items : []
    metiers.value = items
      .map((raw) => {
        const s = raw as { id?: string; libelle?: string; actif?: boolean }
        return {
          id: String(s.id || ''),
          libelle: String(s.libelle || ''),
          actif: s.actif !== false,
        }
      })
      .filter((s) => s.id && s.libelle && s.actif !== false)
      .map(({ id, libelle }) => ({ id, libelle }))
  } catch {
    metiers.value = []
  }
}

function openCreate() {
  createError.value = ''
  createOk.value = ''
  if (activeTab.value === 'superviseurs') {
    supForm.displayName = ''
    supForm.email = ''
    supForm.telephone = ''
    supForm.zonesText = ''
  } else {
    prestForm.displayName = ''
    prestForm.telephone = ''
    prestForm.serviceId = metiers.value[0]?.id || ''
    prestForm.quartier = ''
    void loadMetiers()
  }
  createOpen.value = true
}

function closeCreate() {
  createOpen.value = false
}

async function submitCreateSuperviseur() {
  creating.value = true
  createError.value = ''
  createOk.value = ''
  try {
    const response = await fetchAdminApi<unknown>(
      '/admin/superviseurs',
      {
        body: {
          displayName: supForm.displayName.trim(),
          email: supForm.email.trim(),
          telephone: supForm.telephone.trim() || null,
          zones: parseZones(supForm.zonesText),
          actif: true,
        },
      },
      'POST',
    )
    const payload = unwrap(response)
    createOk.value =
      typeof payload.message === 'string'
        ? payload.message
        : 'Superviseur créé. Un e-mail d’accès a été envoyé.'
    await loadSuperviseurs()
    setTimeout(() => {
      createOpen.value = false
    }, 900)
  } catch (error) {
    createError.value = extractErrorMessage(error)
  } finally {
    creating.value = false
  }
}

async function submitCreatePrestataire() {
  creating.value = true
  createError.value = ''
  createOk.value = ''
  try {
    await fetchAdminApi(
      '/admin/prestataires-internes',
      {
        body: {
          displayName: prestForm.displayName.trim(),
          telephone: prestForm.telephone.trim() || null,
          serviceId: prestForm.serviceId || null,
          quartier: prestForm.quartier.trim() || null,
          actif: true,
        },
      },
      'POST',
    )
    createOk.value = 'Prestataire salarié ajouté.'
    await loadPrestataires(true)
    setTimeout(() => {
      createOpen.value = false
    }, 700)
  } catch (error) {
    createError.value = extractErrorMessage(error)
  } finally {
    creating.value = false
  }
}

watch(activeTab, (tab) => {
  searchQ.value = ''
  if (tab === 'prestataires') {
    void loadPrestataires(true)
    void loadMetiers()
  } else {
    void loadSuperviseurs()
  }
})

watch(searchQ, () => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    if (activeTab.value === 'superviseurs') void loadSuperviseurs()
    else void loadPrestataires(true)
  }, 280)
})

onMounted(() => {
  void loadSuperviseurs()
  void loadSalaires()
})

onActivated(() => {
  void loadSuperviseurs()
  void loadSalaires()
  if (activeTab.value === 'prestataires') void loadPrestataires(true)
})
</script>
