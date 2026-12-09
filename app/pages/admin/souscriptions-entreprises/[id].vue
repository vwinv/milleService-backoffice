<template>
  <div class="space-y-5">
    <NuxtLink
      to="/admin/souscriptions-entreprises"
      class="inline-flex items-center gap-2 text-sm font-semibold text-[#020B51] hover:underline"
    >
      ← Retour aux souscriptions
    </NuxtLink>

    <div
      v-if="loadError"
      class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
    >
      {{ loadError }}
    </div>
    <div
      v-if="infoMsg"
      class="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
    >
      {{ infoMsg }}
    </div>

    <div v-if="loading" class="rounded-[24px] bg-white p-10 text-center text-sm text-[#8B8EA3]">
      Chargement…
    </div>

    <template v-else-if="detail">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div class="min-w-0">
          <span
            class="inline-flex items-center gap-2 rounded-full border border-[#E4E6F0] bg-white px-3.5 py-[7px] text-[12px] font-semibold text-[#5B6180]"
          >
            <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
            {{ detail.reference }}
          </span>
          <h1 class="mt-2.5 text-[28px] font-bold leading-tight text-[#020B51] sm:text-[34px]">
            {{ detail.entrepriseNom }}
          </h1>
          <p class="mt-1 text-sm text-[#5B6180]">
            {{ detail.secteur || '—' }}
            <span v-if="detail.offre?.name"> · {{ detail.offre.name }}</span>
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span
            class="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold"
            :class="statutBadgeClass(detail.statut)"
          >
            <i class="h-2 w-2 rounded-full" :class="statutDot(detail.statut)" aria-hidden="true" />
            {{ statutLabel(detail.statut) }}
          </span>
          <button
            v-if="canActivate"
            type="button"
            class="rounded-full bg-[#020B51] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            :disabled="busy"
            @click="activer"
          >
            Activer l’espace
          </button>
          <NuxtLink
            v-if="detail.entrepriseId"
            :to="`/admin/clients/entreprises/${detail.entrepriseId}`"
            class="rounded-full border border-[#020B51] bg-white px-4 py-2.5 text-sm font-semibold text-[#020B51]"
          >
            Voir l’entreprise
          </NuxtLink>
        </div>
      </div>

      <section class="admin-table-card p-5 sm:p-6">
        <div class="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 class="text-lg font-bold text-[#020B51]">Progression</h2>
            <p class="mt-1 text-sm text-[#5B6180]">
              {{ detail.message || 'Suivi de la demande côté client.' }}
            </p>
          </div>
          <p class="text-sm font-semibold text-[#020B51]">
            {{ progressPercent }}%
          </p>
        </div>

        <div class="h-2.5 overflow-hidden rounded-full bg-[#EEF0F6]">
          <div
            class="h-full rounded-full bg-[#6B8CFF] transition-all duration-500"
            :style="{ width: `${progressPercent}%` }"
          />
        </div>

        <ol class="mt-6 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <li
            v-for="(step, index) in progressSteps"
            :key="step.statut"
            class="relative flex flex-col items-start"
          >
            <div class="flex w-full items-center">
              <span
                class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-bold"
                :class="stepCircleClass(step)"
              >
                <template v-if="step.done && !step.current">✓</template>
                <template v-else>{{ index + 1 }}</template>
              </span>
            </div>
            <p
              class="mt-2 text-[12px] font-semibold leading-snug"
              :class="step.current || step.done ? 'text-[#020B51]' : 'text-[#8B8EA3]'"
            >
              {{ step.label }}
            </p>
          </li>
        </ol>

        <div
          v-if="detail.statut === 'REFUSEE'"
          class="mt-4 rounded-[14px] border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
        >
          {{ detail.motifAdmin || 'Cette demande a été refusée.' }}
        </div>
      </section>

      <div class="grid gap-4 xl:grid-cols-3">
        <section class="admin-table-card p-5 sm:p-6">
          <h2 class="text-lg font-bold text-[#020B51]">Informations entreprise</h2>
          <dl class="mt-4 divide-y divide-[#EEF0F6] text-sm">
            <div v-for="row in entrepriseRows" :key="row.label" class="flex justify-between gap-4 py-3">
              <dt class="text-[#8B8EA3]">{{ row.label }}</dt>
              <dd class="max-w-[60%] text-right font-semibold text-[#020B51]">{{ row.value }}</dd>
            </div>
          </dl>
          <p class="mt-4 text-xs text-[#8B8EA3]">
            Reçue le {{ formatLongDate(detail.createdAt) }}
            · Mise à jour {{ formatLongDate(detail.updatedAt) }}
          </p>
        </section>

        <section class="admin-table-card p-5 sm:p-6">
          <h2 class="text-lg font-bold text-[#020B51]">Contact</h2>
          <dl class="mt-4 divide-y divide-[#EEF0F6] text-sm">
            <div class="flex justify-between gap-4 py-3">
              <dt class="text-[#8B8EA3]">Représentant</dt>
              <dd class="max-w-[60%] text-right font-semibold text-[#020B51]">
                {{ detail.representant || '—' }}
              </dd>
            </div>
            <div class="flex justify-between gap-4 py-3">
              <dt class="text-[#8B8EA3]">Fonction</dt>
              <dd class="max-w-[60%] text-right font-semibold text-[#020B51]">
                {{ detail.fonction || '—' }}
              </dd>
            </div>
            <div class="flex flex-col gap-2 py-3">
              <div class="flex items-center justify-between gap-3">
                <dt class="text-[#8B8EA3]">E-mail de connexion</dt>
                <dd
                  v-if="detail.statut === 'ACTIVE'"
                  class="max-w-[60%] text-right font-semibold text-[#020B51]"
                >
                  {{ detail.email || '—' }}
                </dd>
              </div>
              <template v-if="detail.statut !== 'ACTIVE'">
                <input
                  v-model="editEmail"
                  type="email"
                  class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]"
                  placeholder="email@entreprise.com"
                >
                <button
                  v-if="emailDirty"
                  type="button"
                  class="self-start rounded-full border border-[#020B51] px-3.5 py-1.5 text-xs font-semibold text-[#020B51] disabled:opacity-50"
                  :disabled="busy"
                  @click="saveEmail"
                >
                  Enregistrer l’e-mail
                </button>
              </template>
            </div>
            <div class="flex justify-between gap-4 py-3">
              <dt class="text-[#8B8EA3]">Téléphone</dt>
              <dd class="max-w-[60%] text-right font-semibold text-[#020B51]">
                {{ detail.telephone || '—' }}
              </dd>
            </div>
          </dl>
          <div v-if="detail.info" class="mt-5 rounded-[16px] bg-[#F7F8FC] px-4 py-3 text-sm text-[#5B6180]">
            <p class="font-semibold text-[#020B51]">Informations complémentaires</p>
            <p class="mt-1 whitespace-pre-wrap">{{ detail.info }}</p>
          </div>
        </section>

        <section class="rounded-[24px] bg-[#020B51] p-5 text-white sm:p-6">
          <p class="text-sm font-semibold text-[#C9CFF0]">Offre demandée</p>
          <div class="mt-4">
            <p class="text-xl font-bold">{{ detail.offre?.name || '—' }}</p>
            <p class="mt-1 text-sm text-[#C9CFF0]">
              {{ detail.offre?.priceLabel || '—' }}
              <span v-if="detail.offre?.unit"> / {{ detail.offre.unit }}</span>
            </p>
          </div>
        </section>
      </div>

      <section
        v-if="showDocumentsBlock"
        class="admin-table-card p-5 sm:p-6"
      >
        <h2 class="text-lg font-bold text-[#020B51]">Documents</h2>
        <p class="mt-1 text-sm text-[#5B6180]">
          Validez ou rejetez chaque pièce. Un rejet envoie un e-mail à l’entreprise avec le motif.
        </p>
        <ul class="mt-4 grid gap-3 lg:grid-cols-2">
          <li
            v-for="doc in detail.documents || []"
            :key="doc.type"
            class="rounded-[16px] border border-[#EEF0F6] bg-[#F7F8FC] p-4"
          >
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="font-semibold text-[#020B51]">{{ doc.label }}</p>
                <p class="text-xs text-[#8B8EA3]">
                  {{ doc.fileName || 'PDF' }}
                  ·
                  <span :class="docStatutTextClass(doc.statut)">{{ docStatutLabel(doc.statut) }}</span>
                </p>
                <p
                  v-if="doc.motif && rejectDocType !== doc.type"
                  class="mt-2 text-xs leading-relaxed text-[#C81E1E]"
                >
                  Motif : {{ doc.motif }}
                </p>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <button
                  v-if="doc.url"
                  type="button"
                  class="rounded-full border border-[#020B51] bg-white px-3 py-1.5 text-xs font-semibold text-[#020B51] transition hover:bg-[#020B51]/5"
                  @click="openDocumentPreview(doc)"
                >
                  Ouvrir
                </button>
                <button
                  v-if="doc.statut !== 'VALIDE'"
                  type="button"
                  class="rounded-full bg-[#020B51] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#020B51]/90 disabled:opacity-50"
                  :disabled="busy"
                  @click="reviewDoc(doc.type, 'VALIDE')"
                >
                  Valider
                </button>
                <button
                  v-if="doc.statut !== 'VALIDE' && rejectDocType !== doc.type"
                  type="button"
                  class="rounded-full border border-[#C81E1E] bg-white px-3 py-1.5 text-xs font-semibold text-[#C81E1E] transition hover:bg-[#FFF1F1] disabled:opacity-50"
                  :disabled="busy"
                  @click="startRejectDoc(doc.type)"
                >
                  Rejeter
                </button>
                <span
                  v-if="doc.statut === 'VALIDE'"
                  class="inline-flex items-center gap-2 rounded-full bg-[#E7F7EE] px-3 py-1.5 text-xs font-semibold text-[#127A45]"
                >
                  <i class="h-2 w-2 rounded-full bg-[#127A45]" aria-hidden="true" />
                  Validé
                </span>
              </div>
            </div>

            <div
              v-if="rejectDocType === doc.type"
              class="mt-4 space-y-3 border-t border-[#E2E5EF] pt-4"
            >
              <label class="block text-xs font-semibold text-[#8B8EA3]">
                Motif du rejet
                <textarea
                  v-model="rejectMotif"
                  rows="3"
                  class="mt-1.5 w-full resize-y rounded-[14px] border border-[#E2E5EF] bg-white px-3.5 py-2.5 text-sm text-[#020B51] outline-none focus:border-[#020B51]"
                  placeholder="Indiquez clairement pourquoi ce document est refusé…"
                />
              </label>
              <p v-if="rejectError" class="text-xs font-semibold text-[#C81E1E]">
                {{ rejectError }}
              </p>
              <div class="flex flex-wrap gap-2">
                <button
                  type="button"
                  class="rounded-full bg-[#C81E1E] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#A91818] disabled:opacity-50"
                  :disabled="busy"
                  @click="confirmRejectDoc"
                >
                  Confirmer le rejet
                </button>
                <button
                  type="button"
                  class="rounded-full border border-[#E2E5EF] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#5B6180] transition hover:bg-white disabled:opacity-50"
                  :disabled="busy"
                  @click="cancelRejectDoc"
                >
                  Annuler
                </button>
              </div>
            </div>
          </li>
        </ul>
      </section>

      <section
        v-if="showContratBlock"
        class="admin-table-card p-5 sm:p-6"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 class="text-lg font-bold text-[#020B51]">Contrat à signer</h2>
            <p class="mt-1 text-sm text-[#5B6180]">
              Généré automatiquement depuis la souscription. Durée 2 ans · TTC · mobile money / carte.
            </p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button
              v-if="contratEditable"
              type="button"
              class="rounded-full border border-[#020B51] bg-white px-4 py-2.5 text-sm font-semibold text-[#020B51] disabled:opacity-50"
              :disabled="busy"
              @click="regenererContrat"
            >
              Régénérer
            </button>
            <button
              v-if="detail.contratUrl"
              type="button"
              class="rounded-full border border-[#020B51] bg-white px-4 py-2.5 text-sm font-semibold text-[#020B51]"
              @click="openContratPreview"
            >
              Aperçu PDF
            </button>
          </div>
        </div>

        <div
          v-if="detail.statut === 'CONTRAT_SIGNE'"
          class="mt-4 rounded-[14px] border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
        >
          <p>
            Signé par {{ detail.signatureNom || '—' }}
            <span v-if="detail.contratSigneAt">
              · {{ formatLongDate(detail.contratSigneAt) }}
            </span>
          </p>
          <img
            v-if="detail.signatureUrl"
            :src="detail.signatureUrl"
            alt="Signature"
            class="mt-2 max-h-24 rounded-xl border border-emerald-200 bg-white object-contain p-2"
          >
        </div>
        <div
          v-else-if="detail.statut === 'CONTRAT_ENVOYE'"
          class="mt-4 rounded-[14px] border border-[#DDE3FF] bg-[#F5F7FF] px-3 py-2 text-sm text-[#2F6BFF]"
        >
          Contrat envoyé — en attente de signature entreprise.
        </div>

        <div
          v-if="contratManquants.length"
          class="mt-4 rounded-[14px] border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
        >
          <p class="font-semibold">Informations manquantes — envoi impossible</p>
          <ul class="mt-1.5 space-y-0.5">
            <li v-for="item in contratManquants" :key="item.key">
              {{ item.label }}
            </li>
          </ul>
          <p class="mt-2 text-xs">
            NINEA / RCCM Mille Services :
            <NuxtLink
              to="/admin/parametrages/legal"
              class="font-semibold underline"
            >
              Paramétrages → Légal Mille Services
            </NuxtLink>
          </p>
        </div>

        <dl class="mt-4 divide-y divide-[#EEF0F6] text-sm">
          <div
            v-for="row in contratRecap"
            :key="row.label"
            class="flex justify-between gap-4 py-3"
          >
            <dt class="text-[#8B8EA3]">{{ row.label }}</dt>
            <dd
              class="max-w-[60%] text-right font-semibold"
              :class="row.missing ? 'text-rose-700' : 'text-[#020B51]'"
            >
              {{ row.value }}
            </dd>
          </div>
        </dl>

        <div v-if="contratEditable" class="mt-5">
          <button
            type="button"
            class="rounded-full bg-[#020B51] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            :disabled="busy || contratManquants.length > 0 || !detail.contratUrl"
            @click="validerContrat"
          >
            Valider et envoyer à l’entreprise
          </button>
        </div>
      </section>
    </template>

    <Teleport to="body">
      <div
        v-if="isDocumentPreviewOpen"
        class="fixed inset-0 z-[10050] flex items-center justify-center bg-[#140C44]/50 px-2 py-6 backdrop-blur-md sm:px-4"
        @click.self="closeDocumentPreview"
      >
        <div class="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF0F6] px-4 py-3">
            <h4 class="min-w-0 flex-1 truncate text-sm font-semibold text-[#020B51]">
              {{ documentPreviewTitle }}
            </h4>
            <button
              type="button"
              class="rounded-full border border-[#E2E5EF] px-3 py-1.5 text-sm font-semibold text-[#5B6180] transition hover:bg-[#F7F8FC]"
              @click="closeDocumentPreview"
            >
              Fermer
            </button>
          </div>
          <div class="min-h-[50vh] flex-1 overflow-auto bg-[#F7F8FC]">
            <div
              v-if="documentPreviewLoading"
              class="flex min-h-[50vh] items-center justify-center text-sm text-[#5B6180]"
            >
              Chargement…
            </div>
            <p
              v-else-if="documentPreviewError"
              class="px-4 py-10 text-center text-sm text-[#C81E1E]"
            >
              {{ documentPreviewError }}
            </p>
            <template v-else>
              <img
                v-if="documentPreviewKind === 'image'"
                :src="documentPreviewUrl"
                :alt="documentPreviewTitle"
                class="mx-auto block max-h-[85vh] w-auto object-contain"
              >
              <iframe
                v-else-if="documentPreviewKind === 'pdf'"
                :src="documentPreviewSrc"
                class="h-[min(85vh,800px)] min-h-[min(85vh,800px)] w-full border-0 bg-white"
                title="Aperçu PDF"
              />
              <iframe
                v-else
                :src="documentPreviewSrc"
                class="h-[min(85vh,800px)] min-h-[40vh] w-full border-0 bg-white"
                title="Aperçu"
              />
            </template>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Détail souscription' })

const route = useRoute()
const { fetchAdminApi } = useAdminFetch()

type TimelineStep = {
  statut: string
  label: string
  done: boolean
  current: boolean
}

type DocRow = {
  type: string
  label: string
  url: string | null
  fileName: string | null
  statut: string | null
  motif: string | null
  canReplace?: boolean
}

type Detail = {
  id: string
  reference: string
  entrepriseNom: string
  secteur: string
  representant: string
  fonction: string
  email: string
  telephone: string
  adresse: string
  nineaNumero?: string
  rccmNumero?: string
  info: string
  statut: string
  stepIndex: number
  message?: string
  motifAdmin?: string
  contratData?: Record<string, string> | null
  contratManquants?: Array<{ key: string; label: string }>
  contratUrl?: string | null
  contratEnvoyeAt?: string | null
  contratSigneAt?: string | null
  signatureNom?: string | null
  signatureUrl?: string | null
  createdAt: string
  updatedAt: string
  entrepriseId?: string | null
  offre?: { name: string; code?: string; priceLabel?: string; unit?: string }
  timeline?: TimelineStep[]
  documents?: DocRow[]
}

const detail = ref<Detail | null>(null)
const loading = ref(true)
const loadError = ref('')
const infoMsg = ref('')
const busy = ref(false)
const editEmail = ref('')
const rejectDocType = ref<string | null>(null)
const rejectMotif = ref('')
const rejectError = ref('')

const id = computed(() => String(route.params.id || ''))
const emailDirty = computed(
  () =>
    !!detail.value &&
    editEmail.value.trim().toLowerCase() !== String(detail.value.email || '').trim().toLowerCase(),
)
const canActivate = computed(() => detail.value?.statut === 'CONTRAT_SIGNE')
const showDocumentsBlock = computed(() => {
  const s = detail.value?.statut
  return s === 'EN_ETUDE' || s === 'RECUE' || s === 'DOCS_DEMANDES'
})
const showContratBlock = computed(() => {
  const s = detail.value?.statut
  if (!s || s === 'REFUSEE' || s === 'ACTIVE') return false
  return s === 'ACCEPTEE' || s === 'CONTRAT_ENVOYE' || s === 'CONTRAT_SIGNE'
})
const contratEditable = computed(() => {
  const s = detail.value?.statut
  return s === 'ACCEPTEE' || s === 'CONTRAT_ENVOYE'
})
const contratManquants = computed(() => detail.value?.contratManquants || [])
const contratRecap = computed(() => {
  const d = detail.value?.contratData || {}
  const missing = new Set(contratManquants.value.map((m) => m.key))
  const rows: Array<{ label: string; value: string; missing: boolean; key: string }> = [
    { key: 'clientNom', label: 'Client', value: d.clientNom || '—' },
    { key: 'clientSiege', label: 'Siège social', value: d.clientSiege || '—' },
    { key: 'clientNinea', label: 'NINEA', value: d.clientNinea || '—' },
    { key: 'clientRccm', label: 'RCCM', value: d.clientRccm || '—' },
    { key: 'clientRepresentant', label: 'Représentant', value: d.clientRepresentant || '—' },
    { key: 'offreName', label: 'Offre', value: d.offreName || detail.value?.offre?.name || '—' },
    { key: 'montantAbonnement', label: 'Montant TTC', value: d.montantAbonnement ? `${d.montantAbonnement} FCFA` : '—' },
    { key: 'dureeContrat', label: 'Durée', value: d.dureeContrat || '2 ans' },
    { key: 'modePaiement', label: 'Paiement', value: d.modePaiement || 'Mobile money / carte bancaire' },
    { key: 'msNinea', label: 'Mille Services — NINEA', value: d.msNinea || '—' },
    { key: 'msRccm', label: 'Mille Services — RCCM', value: d.msRccm || '—' },
  ]
  return rows.map((r) => ({
    label: r.label,
    value: r.value,
    missing: missing.has(r.key),
  }))
})

const progressSteps = computed(() => {
  if (detail.value?.timeline?.length) return detail.value.timeline
  return []
})

const progressPercent = computed(() => {
  if (!detail.value) return 0
  if (detail.value.statut === 'REFUSEE') return 0
  const steps = progressSteps.value
  if (!steps.length) return 0
  const idx = detail.value.stepIndex
  if (idx < 0) return 0
  return Math.round(((idx + 1) / steps.length) * 100)
})

const entrepriseRows = computed(() => {
  if (!detail.value) return []
  return [
    { label: 'Raison sociale', value: detail.value.entrepriseNom || '—' },
    { label: 'Secteur', value: detail.value.secteur || '—' },
    { label: 'NINEA', value: detail.value.nineaNumero || '—' },
    { label: 'RCCM', value: detail.value.rccmNumero || '—' },
    { label: 'Siège social', value: detail.value.adresse || '—' },
    { label: 'N° de dossier', value: detail.value.reference || '—' },
  ]
})

function unwrapDetail(payload: unknown): Detail | null {
  if (!payload || typeof payload !== 'object') return null
  const record = payload as Record<string, unknown>
  const inner =
    record.data && typeof record.data === 'object' && !Array.isArray(record.data)
      ? (record.data as Record<string, unknown>)
      : record
  if (!inner.id) return null
  return inner as unknown as Detail
}

function extractErrorMessage(error: unknown, fallback: string) {
  if (typeof error !== 'object' || !error) return fallback
  const data = (error as { data?: unknown }).data
  if (typeof data === 'string' && data.trim()) return data
  if (data && typeof data === 'object') {
    const message = (data as { message?: unknown }).message
    if (typeof message === 'string' && message.trim()) return message
    if (Array.isArray(message) && message.length) return String(message[0])
  }
  const statusMessage = (error as { statusMessage?: unknown }).statusMessage
  if (typeof statusMessage === 'string' && statusMessage.trim()) return statusMessage
  return fallback
}

function applyDetail(next: Detail) {
  detail.value = next
  editEmail.value = next.email || ''
}

async function load() {
  if (!id.value) {
    detail.value = null
    loadError.value = 'Souscription introuvable.'
    loading.value = false
    return
  }
  loading.value = true
  loadError.value = ''
  try {
    const res = unwrapDetail(
      await fetchAdminApi<unknown>(`/admin/souscriptions-entreprises/${id.value}`),
    )
    if (!res) throw new Error('empty')
    applyDetail(res)
  } catch {
    detail.value = null
    loadError.value = 'Souscription introuvable.'
  } finally {
    loading.value = false
  }
}

async function saveEmail() {
  if (!detail.value || !emailDirty.value) return
  busy.value = true
  loadError.value = ''
  infoMsg.value = ''
  try {
    const raw = await fetchAdminApi<unknown>(
      `/admin/souscriptions-entreprises/${detail.value.id}`,
      { body: { email: editEmail.value.trim() } },
      'PATCH',
    )
    const next = unwrapDetail(raw)
    if (next) applyDetail({ ...detail.value, ...next })
    else await load()
    infoMsg.value = 'E-mail de connexion mis à jour.'
  } catch (error) {
    loadError.value = extractErrorMessage(error, "Impossible de mettre à jour l'e-mail.")
  } finally {
    busy.value = false
  }
}

async function reviewDoc(type: string, statut: string, motif?: string) {
  if (!detail.value) return
  busy.value = true
  loadError.value = ''
  infoMsg.value = ''
  try {
    const raw = await fetchAdminApi<unknown>(
      `/admin/souscriptions-entreprises/${detail.value.id}/documents/${type}`,
      { body: { statut, motif } },
      'PATCH',
    )
    const next = unwrapDetail(raw)
    if (next) applyDetail(next)
    else await load()
    if (statut !== 'VALIDE') cancelRejectDoc()
    if (statut === 'VALIDE' && detail.value?.statut === 'ACCEPTEE') {
      infoMsg.value = 'Tous les documents sont validés. Contrat généré — à vérifier puis envoyer.'
    } else {
      infoMsg.value =
        statut === 'VALIDE'
          ? 'Document validé.'
          : 'Document rejeté. L’entreprise a été notifiée par e-mail.'
    }
  } catch (error) {
    loadError.value = extractErrorMessage(error, 'Impossible de mettre à jour le document.')
  } finally {
    busy.value = false
  }
}

function startRejectDoc(type: string) {
  rejectDocType.value = type
  rejectMotif.value = ''
  rejectError.value = ''
}

function cancelRejectDoc() {
  rejectDocType.value = null
  rejectMotif.value = ''
  rejectError.value = ''
}

function confirmRejectDoc() {
  const type = rejectDocType.value
  const motif = rejectMotif.value.trim()
  if (!type) return
  if (motif.length < 3) {
    rejectError.value = 'Indiquez un motif (au moins 3 caractères).'
    return
  }
  rejectError.value = ''
  void reviewDoc(type, 'REFUSE', motif)
}

function openContratPreview() {
  if (!detail.value?.contratUrl) return
  void openDocumentPreview({
    type: 'CONTRAT',
    label: `Contrat — ${detail.value.reference}`,
    url: detail.value.contratUrl,
    fileName: `contrat-${detail.value.reference}.pdf`,
    statut: null,
    motif: null,
  })
}

async function regenererContrat() {
  if (!detail.value) return
  busy.value = true
  loadError.value = ''
  infoMsg.value = ''
  try {
    const raw = await fetchAdminApi<unknown>(
      `/admin/souscriptions-entreprises/${detail.value.id}/contrat`,
      {},
      'PATCH',
    )
    const next = unwrapDetail(raw)
    if (next) applyDetail(next)
    else await load()
    infoMsg.value = 'Contrat régénéré.'
  } catch (error) {
    loadError.value = extractErrorMessage(error, 'Impossible de régénérer le contrat.')
  } finally {
    busy.value = false
  }
}

async function validerContrat() {
  if (!detail.value) return
  if (contratManquants.value.length) {
    loadError.value = 'Des informations obligatoires manquent pour envoyer le contrat.'
    return
  }
  busy.value = true
  loadError.value = ''
  infoMsg.value = ''
  try {
    const raw = await fetchAdminApi<unknown>(
      `/admin/souscriptions-entreprises/${detail.value.id}/contrat`,
      {},
      'POST',
    )
    const next = unwrapDetail(raw)
    if (next) applyDetail(next)
    else await load()
    infoMsg.value = 'Contrat validé et envoyé. L’entreprise peut le signer dans le suivi.'
  } catch (error) {
    loadError.value = extractErrorMessage(error, 'Validation du contrat impossible.')
  } finally {
    busy.value = false
  }
}

async function activer() {
  if (!detail.value) return
  busy.value = true
  loadError.value = ''
  infoMsg.value = ''
  try {
    const body: Record<string, unknown> = { activer: true }
    if (emailDirty.value) {
      body.email = editEmail.value.trim()
    }
    const raw = await fetchAdminApi<unknown>(
      `/admin/souscriptions-entreprises/${detail.value.id}`,
      { body },
      'PATCH',
    )
    const record = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
    const nested =
      record.data && typeof record.data === 'object' && !Array.isArray(record.data)
        ? (record.data as Record<string, unknown>)
        : record
    const next = unwrapDetail(nested.souscription || nested)
    if (next) applyDetail({ ...detail.value, ...next })
    else await load()
    const temporaryPassword = (nested.temporaryPassword ?? record.temporaryPassword) as
      | string
      | null
      | undefined
    const message = String(nested.message ?? record.message ?? '')
    infoMsg.value = temporaryPassword
      ? `${message || 'Activé.'} Mot de passe temporaire : ${temporaryPassword}`
      : message || 'Espace entreprise activé.'
  } catch (error) {
    loadError.value = extractErrorMessage(
      error,
      "Impossible d'activer l'espace entreprise.",
    )
  } finally {
    busy.value = false
  }
}

function stepCircleClass(step: TimelineStep) {
  if (step.current) return 'bg-[#020B51] text-white ring-4 ring-[#DDE3FF]'
  if (step.done) return 'bg-[#6B8CFF] text-white'
  return 'bg-[#EEF0F6] text-[#8B8EA3]'
}

function statutLabel(statut: string) {
  switch (statut) {
    case 'RECUE':
    case 'EN_ETUDE':
      return 'Étude du dossier'
    case 'DOCS_DEMANDES':
      return 'Documents demandés'
    case 'ACCEPTEE':
    case 'PROPOSITION':
      return 'Accepté'
    case 'CONTRAT_ENVOYE':
    case 'CONTRAT':
      return 'Contrat envoyé'
    case 'CONTRAT_SIGNE':
      return 'Contrat signé'
    case 'ACTIVE':
      return 'Espace actif'
    case 'REFUSEE':
      return 'Refusée'
    default:
      return statut
  }
}

function statutBadgeClass(statut: string) {
  switch (statut) {
    case 'RECUE':
    case 'EN_ETUDE':
      return 'bg-[#FFE8C7] text-[#C45C12]'
    case 'DOCS_DEMANDES':
      return 'bg-amber-100 text-amber-800'
    case 'ACCEPTEE':
    case 'CONTRAT_SIGNE':
    case 'ACTIVE':
      return 'bg-[#E7F7EE] text-[#127A45]'
    case 'CONTRAT_ENVOYE':
      return 'bg-[#E8EEFF] text-[#2F6BFF]'
    case 'REFUSEE':
      return 'bg-[#FFF1F1] text-[#C81E1E]'
    default:
      return 'bg-[#EEF0F4] text-[#5B6180]'
  }
}

function statutDot(statut: string) {
  switch (statut) {
    case 'ACTIVE':
    case 'CONTRAT_SIGNE':
      return 'bg-[#22A35A]'
    case 'REFUSEE':
      return 'bg-[#C81E1E]'
    default:
      return 'bg-current opacity-70'
  }
}

function docStatutLabel(statut: string | null | undefined) {
  switch (statut) {
    case 'VALIDE':
      return 'Validé'
    case 'A_REMPLACER':
      return 'À remplacer'
    case 'REFUSE':
      return 'Refusé'
    default:
      return 'En attente'
  }
}

function docStatutTextClass(statut: string | null | undefined) {
  switch (statut) {
    case 'VALIDE':
      return 'font-semibold text-[#127A45]'
    case 'REFUSE':
    case 'A_REMPLACER':
      return 'font-semibold text-[#C81E1E]'
    default:
      return 'font-semibold text-[#C45C12]'
  }
}

function formatLongDate(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

const isDocumentPreviewOpen = ref(false)
const documentPreviewLoading = ref(false)
const documentPreviewError = ref('')
const documentPreviewUrl = ref('')
const documentPreviewObjectUrl = ref<string | null>(null)
const documentPreviewTitle = ref('')
const documentPreviewKind = ref<'image' | 'pdf' | 'other'>('pdf')

const documentPreviewSrc = computed(() => {
  const base = documentPreviewUrl.value
  if (!base) return ''
  const isBlob = base.startsWith('blob:')
  const hash =
    documentPreviewKind.value === 'pdf' && !isBlob && !base.includes('/api/document-preview')
      ? '#toolbar=0'
      : ''
  return `${base}${hash}`
})

function inferDocumentKind(fichierUrl: string, nomFichier?: string | null): 'image' | 'pdf' | 'other' {
  const name = (nomFichier || '').toLowerCase()
  const url = fichierUrl.toLowerCase()
  const candidates = name ? [name, url] : [url]
  const test = (re: RegExp) => candidates.some((s) => s && re.test(s))
  if (test(/\.pdf(\?|#|$|\/)/)) return 'pdf'
  if (test(/\.(png|jpe?g|gif|webp|bmp|svg)(\?|#|$|\/)/)) return 'image'
  if (url.includes('/raw/upload/')) return 'pdf'
  return 'other'
}

function toInlineDeliveryUrl(url: string, kind: 'image' | 'pdf' | 'other') {
  if (kind === 'image') return url
  try {
    const u = new URL(url)
    if (!u.hostname.includes('cloudinary.com')) return url
    if (u.pathname.includes('/raw/upload/') && !u.pathname.includes('/fl_inline/')) {
      u.pathname = u.pathname.replace('/raw/upload/', '/raw/upload/fl_inline/')
      return u.toString()
    }
    if (kind === 'pdf' && u.pathname.includes('/image/upload/') && !u.pathname.includes('/fl_inline/')) {
      u.pathname = u.pathname.replace('/image/upload/', '/image/upload/fl_inline/')
      return u.toString()
    }
  } catch {
    /* ignore */
  }
  return url
}

async function openDocumentPreview(doc: DocRow) {
  documentPreviewError.value = ''
  documentPreviewLoading.value = true
  isDocumentPreviewOpen.value = true
  if (documentPreviewObjectUrl.value) {
    URL.revokeObjectURL(documentPreviewObjectUrl.value)
    documentPreviewObjectUrl.value = null
  }
  const rawUrl = (doc.url || '').trim()
  documentPreviewTitle.value = doc.label || doc.fileName || 'Document'
  if (!rawUrl) {
    documentPreviewKind.value = 'other'
    documentPreviewUrl.value = ''
    documentPreviewError.value = 'URL du document manquante.'
    documentPreviewLoading.value = false
    return
  }
  const kind = inferDocumentKind(rawUrl, doc.fileName)
  const deliveryUrl = kind === 'image' ? rawUrl : toInlineDeliveryUrl(rawUrl, kind)
  documentPreviewKind.value = kind
  try {
    if (kind === 'image') {
      documentPreviewUrl.value = rawUrl
    } else if (kind === 'pdf' && import.meta.client) {
      const proxyUrl = `/api/document-preview?url=${encodeURIComponent(rawUrl)}`
      const res = await fetch(proxyUrl, { credentials: 'same-origin' })
      if (!res.ok) throw new Error(`Proxy document ${res.status}`)
      const ab = await res.arrayBuffer()
      if (ab.byteLength === 0) throw new Error('Fichier vide')
      const blob = new Blob([ab], { type: 'application/pdf' })
      const objectUrl = URL.createObjectURL(blob)
      documentPreviewObjectUrl.value = objectUrl
      documentPreviewUrl.value = objectUrl
    } else if (import.meta.client) {
      const res = await fetch(deliveryUrl, { mode: 'cors', credentials: 'omit' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const blob = await res.blob()
      const objectUrl = URL.createObjectURL(blob)
      documentPreviewObjectUrl.value = objectUrl
      documentPreviewUrl.value = objectUrl
    } else {
      documentPreviewUrl.value = deliveryUrl
    }
  } catch {
    documentPreviewUrl.value = ''
    documentPreviewError.value =
      'Impossible de charger l’aperçu. Réessayez ou vérifiez le fichier.'
  } finally {
    documentPreviewLoading.value = false
  }
}

function closeDocumentPreview() {
  isDocumentPreviewOpen.value = false
  documentPreviewLoading.value = false
  documentPreviewError.value = ''
  if (documentPreviewObjectUrl.value) {
    URL.revokeObjectURL(documentPreviewObjectUrl.value)
    documentPreviewObjectUrl.value = null
  }
  documentPreviewUrl.value = ''
  documentPreviewTitle.value = ''
}

watch(id, () => {
  void load()
})

onMounted(() => {
  void load()
})

onBeforeUnmount(() => {
  closeDocumentPreview()
})
</script>
