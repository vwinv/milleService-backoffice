<template>
  <section class="admin-table-card p-5 sm:p-6">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 class="text-lg font-semibold text-[#020B51]">Contrat de travail</h2>
        <p class="mt-1 text-[12px] text-[#5B6180]">
          Génération PDF, lien de signature, ou dépôt du contrat signé en présentiel.
        </p>
      </div>
      <span
        class="inline-flex rounded-full px-3 py-1.5 text-[11px] font-semibold"
        :class="statutClass"
      >
        {{ statutLabel }}
      </span>
    </div>

    <form class="mt-4 grid gap-3" @submit.prevent="saveContratFields">
      <div class="grid gap-3 sm:grid-cols-2">
        <label class="text-sm font-semibold text-[#020B51]">
          Salaire mensuel brut (FCFA) *
          <input
            v-model="form.salaireMensuel"
            type="text"
            inputmode="numeric"
            required
            placeholder="ex. 250000"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
          >
        </label>
        <label class="text-sm font-semibold text-[#020B51]">
          Type de contrat
          <select
            v-model="form.typeContrat"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] bg-white px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
          >
            <option value="CDI">CDI</option>
            <option value="CDD">CDD</option>
          </select>
        </label>
        <label class="text-sm font-semibold text-[#020B51]">
          Date de naissance
          <input
            v-model="form.dateNaissance"
            type="date"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
          >
        </label>
        <label class="text-sm font-semibold text-[#020B51]">
          Lieu de naissance
          <input
            v-model="form.lieuNaissance"
            type="text"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
          >
        </label>
        <label class="text-sm font-semibold text-[#020B51] sm:col-span-2">
          Adresse
          <input
            v-model="form.adresse"
            type="text"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
          >
        </label>
        <label class="text-sm font-semibold text-[#020B51]">
          N° pièce d'identité
          <input
            v-model="form.pieceIdentite"
            type="text"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
          >
        </label>
        <label v-if="form.typeContrat === 'CDD'" class="text-sm font-semibold text-[#020B51]">
          Fin de CDD
          <input
            v-model="form.dateFinCdd"
            type="date"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
          >
        </label>
        <label class="text-sm font-semibold text-[#020B51]">
          Période d'essai
          <input
            v-model="form.periodeEssai"
            type="text"
            placeholder="ex. 3 mois"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
          >
        </label>
        <label class="text-sm font-semibold text-[#020B51]">
          Horaires / planning
          <input
            v-model="form.horaires"
            type="text"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
          >
        </label>
        <label class="text-sm font-semibold text-[#020B51]">
          Mode de paiement
          <input
            v-model="form.modePaiement"
            type="text"
            placeholder="ex. Virement mensuel"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
          >
        </label>
        <label class="text-sm font-semibold text-[#020B51] sm:col-span-2">
          Indemnités / primes
          <input
            v-model="form.indemnites"
            type="text"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
          >
        </label>
        <label class="text-sm font-semibold text-[#020B51] sm:col-span-2">
          Avantages
          <input
            v-model="form.avantages"
            type="text"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
          >
        </label>
      </div>

      <p v-if="errorMsg" class="text-sm text-rose-600">{{ errorMsg }}</p>
      <p v-if="okMsg" class="text-sm text-emerald-600">{{ okMsg }}</p>

      <div class="flex flex-wrap gap-2 pt-1">
        <button
          type="submit"
          class="rounded-full bg-[#020B51] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          :disabled="busy"
        >
          {{ saving ? '…' : 'Enregistrer les infos contrat' }}
        </button>
        <button
          type="button"
          class="rounded-full border border-[#E2E5EF] px-5 py-2.5 text-sm font-semibold text-[#020B51] disabled:opacity-50"
          :disabled="busy"
          @click="generer"
        >
          {{ generating ? 'Génération…' : 'Générer le PDF' }}
        </button>
        <button
          v-if="!isSigne"
          type="button"
          class="rounded-full border border-[#E2E5EF] px-5 py-2.5 text-sm font-semibold text-[#020B51] disabled:opacity-50"
          :disabled="busy"
          @click="creerLien"
        >
          {{ linking ? '…' : 'Lien de signature' }}
        </button>
        <label
          v-if="!isSigne"
          class="inline-flex cursor-pointer items-center rounded-full border border-[#E2E5EF] px-5 py-2.5 text-sm font-semibold text-[#020B51]"
          :class="busy ? 'pointer-events-none opacity-50' : ''"
        >
          {{ uploading ? 'Upload…' : 'Uploader contrat signé' }}
          <input
            type="file"
            accept="application/pdf,image/*"
            class="hidden"
            :disabled="busy"
            @change="onUploadSigne"
          >
        </label>
      </div>
    </form>

    <div v-if="model.contratUrl || model.contratSigneUrl || signatureLink || model.signatureUrl" class="mt-4 space-y-2 border-t border-[#EEF0F6] pt-4">
      <a
        v-if="model.contratUrl && !isSigne"
        :href="previewUrl(model.contratUrl)"
        target="_blank"
        rel="noopener"
        class="block text-sm font-semibold text-[#3448C5] hover:underline"
      >
        Voir le contrat généré
      </a>
      <a
        v-if="model.contratSigneUrl"
        :href="previewUrl(model.contratSigneUrl)"
        target="_blank"
        rel="noopener"
        class="block text-sm font-semibold text-[#3448C5] hover:underline"
      >
        Voir le contrat signé
      </a>
      <div v-if="model.signatureUrl" class="rounded-[14px] border border-[#D7ECDF] bg-[#F4FBF7] px-3.5 py-3">
        <p class="text-[12px] font-semibold text-[#127A45]">Signature électronique</p>
        <img
          :src="model.signatureUrl"
          alt="Signature du salarié"
          class="mt-2 max-h-20 rounded-lg border border-[#C8E6D4] bg-white"
        >
      </div>
      <div v-if="signatureLink && !isSigne" class="rounded-[14px] bg-[#EEF2FF] px-3.5 py-3">
        <p class="text-[12px] font-semibold text-[#2149C4]">Lien de signature</p>
        <p class="mt-1 break-all text-[12px] text-[#020B51]">{{ signatureLink }}</p>
        <button
          type="button"
          class="mt-2 text-[12px] font-semibold text-[#2149C4] hover:underline"
          @click="copyLink"
        >
          Copier le lien
        </button>
      </div>
      <p v-if="model.contratSigneAt" class="text-[12px] text-[#5B6180]">
        Signé le {{ formatDate(model.contratSigneAt) }}
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
export type RhContratModel = {
  salaireMensuel?: number | null
  dateNaissance?: string | null
  lieuNaissance?: string | null
  adresse?: string | null
  pieceIdentite?: string | null
  typeContrat?: string | null
  dateFinCdd?: string | null
  periodeEssai?: string | null
  horaires?: string | null
  indemnites?: string | null
  avantages?: string | null
  modePaiement?: string | null
  contratUrl?: string | null
  contratSigneUrl?: string | null
  contratEnvoyeAt?: string | null
  contratSigneAt?: string | null
  signatureUrl?: string | null
  hasSalaire?: boolean
  contratStatut?: string
}

const props = defineProps<{
  kind: 'SUPERVISEUR' | 'PRESTATAIRE_INTERNE'
  id: string
  model: RhContratModel
}>()

const emit = defineEmits<{
  updated: [payload: RhContratModel]
}>()

const { fetchAdminApi } = useAdminFetch()

const form = reactive({
  salaireMensuel: '',
  typeContrat: 'CDI',
  dateNaissance: '',
  lieuNaissance: '',
  adresse: '',
  pieceIdentite: '',
  dateFinCdd: '',
  periodeEssai: '',
  horaires: '',
  indemnites: '',
  avantages: '',
  modePaiement: '',
})

const saving = ref(false)
const generating = ref(false)
const linking = ref(false)
const uploading = ref(false)
const restamping = ref(false)
const errorMsg = ref('')
const okMsg = ref('')
const signatureLink = ref('')

const busy = computed(
  () =>
    saving.value ||
    generating.value ||
    linking.value ||
    uploading.value ||
    restamping.value,
)

const isSigne = computed(
  () =>
    props.model.contratStatut === 'SIGNE' || Boolean(props.model.contratSigneAt),
)

const basePath = computed(() =>
  props.kind === 'SUPERVISEUR'
    ? `/admin/superviseurs/${props.id}`
    : `/admin/prestataires-internes/${props.id}`,
)

const statutLabel = computed(() => {
  switch (props.model.contratStatut) {
    case 'SIGNE':
      return 'Signé'
    case 'EN_ATTENTE_SIGNATURE':
      return 'En attente de signature'
    case 'GENERE':
      return 'PDF généré'
    default:
      return 'À générer'
  }
})

const statutClass = computed(() => {
  switch (props.model.contratStatut) {
    case 'SIGNE':
      return 'bg-[#E7F7EE] text-[#127A45]'
    case 'EN_ATTENTE_SIGNATURE':
      return 'bg-[#FFF3CC] text-[#8A5A00]'
    case 'GENERE':
      return 'bg-[#E1E7FF] text-[#2149C4]'
    default:
      return 'bg-[#EEF0F4] text-[#5B6180]'
  }
})

function syncForm(m: RhContratModel) {
  form.salaireMensuel =
    m.salaireMensuel != null && Number.isFinite(m.salaireMensuel)
      ? String(Math.round(m.salaireMensuel))
      : ''
  form.typeContrat = m.typeContrat === 'CDD' ? 'CDD' : 'CDI'
  form.dateNaissance = m.dateNaissance || ''
  form.lieuNaissance = m.lieuNaissance || ''
  form.adresse = m.adresse || ''
  form.pieceIdentite = m.pieceIdentite || ''
  form.dateFinCdd = m.dateFinCdd || ''
  form.periodeEssai = m.periodeEssai || ''
  form.horaires = m.horaires || ''
  form.indemnites = m.indemnites || ''
  form.avantages = m.avantages || ''
  form.modePaiement = m.modePaiement || ''
}

watch(
  () => props.model,
  (m) => {
    syncForm(m)
    if (isSigne.value) signatureLink.value = ''
  },
  { immediate: true, deep: true },
)

/** Anciens contrats : PDF « signé » = PDF non tamponné → apposition silencieuse une fois. */
watch(
  () =>
    [
      props.model.signatureUrl,
      props.model.contratUrl,
      props.model.contratSigneUrl,
      props.model.contratStatut,
    ] as const,
  async ([signatureUrl, contratUrl, contratSigneUrl, statut]) => {
    if (restamping.value) return
    if (statut !== 'SIGNE' || !signatureUrl) return
    if (!contratUrl || contratSigneUrl !== contratUrl) return
    restamping.value = true
    try {
      const response = await fetchAdminApi(
        `${basePath.value}/contrat/apposer-signature`,
        {},
        'POST',
      )
      const data = unwrap(response) as RhContratModel
      emit('updated', data)
    } catch {
      // silencieux : le PDF non tamponné reste consultable
    } finally {
      restamping.value = false
    }
  },
  { immediate: true },
)

function unwrap(response: unknown): Record<string, unknown> {
  if (!response || typeof response !== 'object') return {}
  const record = response as Record<string, unknown>
  const inner = record.data
  if (inner && typeof inner === 'object' && !Array.isArray(inner)) {
    return inner as Record<string, unknown>
  }
  return record
}

function extractError(e: unknown, fallback: string) {
  const err = e as { data?: { message?: string | string[] }; message?: string }
  const msg = err?.data?.message
  if (typeof msg === 'string' && msg.trim()) return msg
  if (Array.isArray(msg) && msg[0]) return String(msg[0])
  if (typeof err?.message === 'string' && err.message.trim()) return err.message
  return fallback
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

function previewUrl(url: string) {
  if (!url) return '#'
  if (/\.pdf($|\?)/i.test(url) || url.includes('/raw/upload/')) {
    return `/api/document-preview?url=${encodeURIComponent(url)}`
  }
  return url
}

function contratPayload() {
  const salaireRaw = String(form.salaireMensuel || '').replace(/\s/g, '').replace(',', '.')
  return {
    salaireMensuel: salaireRaw ? Number(salaireRaw) : null,
    typeContrat: form.typeContrat,
    dateNaissance: form.dateNaissance || null,
    lieuNaissance: form.lieuNaissance.trim() || null,
    adresse: form.adresse.trim() || null,
    pieceIdentite: form.pieceIdentite.trim() || null,
    dateFinCdd: form.typeContrat === 'CDD' ? form.dateFinCdd || null : null,
    periodeEssai: form.periodeEssai.trim() || null,
    horaires: form.horaires.trim() || null,
    indemnites: form.indemnites.trim() || null,
    avantages: form.avantages.trim() || null,
    modePaiement: form.modePaiement.trim() || null,
  }
}

async function saveContratFields(): Promise<boolean> {
  saving.value = true
  errorMsg.value = ''
  okMsg.value = ''
  try {
    const response = await fetchAdminApi(basePath.value, { body: contratPayload() }, 'PATCH')
    const data = unwrap(response) as RhContratModel
    emit('updated', data)
    okMsg.value = 'Informations contrat enregistrées.'
    return true
  } catch (e) {
    errorMsg.value = extractError(e, 'Enregistrement impossible.')
    return false
  } finally {
    saving.value = false
  }
}

async function generer() {
  generating.value = true
  errorMsg.value = ''
  okMsg.value = ''
  try {
    const saved = await saveContratFields()
    if (!saved) return
    const response = await fetchAdminApi(
      `${basePath.value}/contrat/generer`,
      {},
      'POST',
    )
    const data = unwrap(response) as RhContratModel & { message?: string }
    emit('updated', data)
    okMsg.value = data.message || 'Contrat généré.'
  } catch (e) {
    errorMsg.value = extractError(e, 'Génération impossible.')
  } finally {
    generating.value = false
  }
}

async function creerLien() {
  linking.value = true
  errorMsg.value = ''
  okMsg.value = ''
  try {
    const saved = await saveContratFields()
    if (!saved) return
    const response = await fetchAdminApi(
      `${basePath.value}/contrat/lien-signature`,
      {},
      'POST',
    )
    const data = unwrap(response) as RhContratModel & {
      signatureLink?: string
      message?: string
    }
    emit('updated', data)
    signatureLink.value = data.signatureLink || ''
    okMsg.value = data.message || 'Lien généré.'
  } catch (e) {
    errorMsg.value = extractError(e, 'Impossible de créer le lien.')
  } finally {
    linking.value = false
  }
}

async function onUploadSigne(event: Event) {
  const input = event.target as HTMLInputElement | null
  const file = input?.files?.[0]
  if (!file) return
  uploading.value = true
  errorMsg.value = ''
  okMsg.value = ''
  try {
    const formData = new FormData()
    formData.append('file', file)
    const uploadedRaw = await fetchAdminApi<unknown>(
      '/documents/upload',
      { body: formData },
      'POST',
    )
    const uploaded = unwrap(uploadedRaw) as { url?: string }
    if (!uploaded.url) throw new Error('Upload sans URL')
    const response = await fetchAdminApi(
      `${basePath.value}/contrat/upload-signe`,
      { body: { url: uploaded.url } },
      'POST',
    )
    const data = unwrap(response) as RhContratModel & { message?: string }
    emit('updated', data)
    okMsg.value = data.message || 'Contrat signé enregistré.'
  } catch (e) {
    errorMsg.value = extractError(e, 'Upload impossible.')
  } finally {
    uploading.value = false
    if (input) input.value = ''
  }
}

async function copyLink() {
  if (!signatureLink.value || !import.meta.client) return
  try {
    await navigator.clipboard.writeText(signatureLink.value)
    okMsg.value = 'Lien copié.'
  } catch {
    errorMsg.value = 'Copie impossible.'
  }
}
</script>
