<template>
  <div class="relative min-h-screen overflow-x-hidden bg-[#F5F6FA] text-slate-900">
    <header class="border-b border-slate-200/80 bg-white">
      <div class="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
        <NuxtLink to="/" class="flex items-center gap-2">
          <img
            src="/images/logo/mille-services-logo-bleu.svg"
            alt="1000 Services"
            class="h-9 w-auto"
          >
        </NuxtLink>
        <NuxtLink
          to="/espace-entreprise/login"
          class="rounded-full border border-[#020B51] px-4 py-2 text-sm font-semibold text-[#020B51]"
        >
          Espace entreprise
        </NuxtLink>
      </div>
    </header>

    <main class="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <h1 class="text-3xl font-extrabold tracking-tight text-[#020B51]">
        Suivre mon dossier
      </h1>
      <p class="mt-2 text-sm text-slate-500">
        Saisissez le <strong class="font-semibold text-[#020B51]">numéro de dossier</strong>
        et le <strong class="font-semibold text-[#020B51]">mot de passe</strong> reçus par e-mail
        après votre souscription.
      </p>

      <form
        v-if="!result && !espaceFerme"
        class="mt-6 space-y-4 rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        @submit.prevent="login"
      >
        <label class="block">
          <span class="mb-1.5 block text-xs font-semibold text-slate-500">Numéro de dossier</span>
          <input
            v-model="query"
            type="text"
            class="w-full rounded-2xl border border-slate-200 bg-[#F8F9FC] px-4 py-3 text-sm font-semibold uppercase tracking-wide text-[#020B51] outline-none ring-[#4478FF] focus:ring-2"
            placeholder="Ex. : SOUS-2026-0140"
            autocomplete="username"
            required
          >
        </label>
        <label class="block">
          <span class="mb-1.5 block text-xs font-semibold text-slate-500">Mot de passe reçu par e-mail</span>
          <input
            v-model="password"
            type="password"
            class="w-full rounded-2xl border border-slate-200 bg-[#F8F9FC] px-4 py-3 text-sm font-semibold text-[#020B51] outline-none ring-[#4478FF] focus:ring-2"
            placeholder="Mot de passe envoyé dans votre e-mail"
            autocomplete="current-password"
            required
          >
        </label>
        <button
          type="submit"
          class="w-full rounded-full bg-[#020B51] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#4478FF] disabled:opacity-60 sm:w-auto"
          :disabled="loading"
        >
          {{ loading ? 'Connexion…' : 'Accéder au suivi' }}
        </button>
      </form>

      <p v-if="errorMsg" class="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
        {{ errorMsg }}
      </p>
      <p v-if="infoMsg" class="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
        {{ infoMsg }}
      </p>

      <section
        v-if="espaceFerme"
        class="mt-8 rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <h2 class="text-xl font-extrabold text-[#020B51]">Cet espace n’existe plus</h2>
        <p class="mt-3 text-sm leading-relaxed text-slate-600">
          {{ espaceFerme.message }}
        </p>
        <a
          :href="espaceFerme.loginUrl"
          class="mt-6 inline-flex rounded-full bg-[#F6C431] px-5 py-2.5 text-sm font-semibold text-[#020B51]"
        >
          Accéder à l’espace entreprise
        </a>
      </section>

      <section
        v-else-if="result"
        class="mt-8 rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wide text-slate-400">Numéro de dossier</p>
            <p class="mt-1 text-2xl font-extrabold text-[#020B51]">{{ result.reference }}</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <span
              class="rounded-full px-3 py-1 text-xs font-semibold"
              :class="statutBadgeClass(result.statut)"
            >
              {{ statutLabel(result.statut) }}
            </span>
            <button
              type="button"
              class="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600"
              @click="logout"
            >
              Se déconnecter
            </button>
          </div>
        </div>

        <dl class="mt-6 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt class="text-slate-400">Entreprise</dt>
            <dd class="font-semibold text-[#020B51]">{{ result.entrepriseNom }}</dd>
          </div>
          <div>
            <dt class="text-slate-400">Offre</dt>
            <dd class="font-semibold text-[#020B51]">{{ result.offre?.name }}</dd>
          </div>
          <div>
            <dt class="text-slate-400">Contact</dt>
            <dd class="font-semibold text-[#020B51]">{{ result.representant }}</dd>
          </div>
          <div>
            <dt class="text-slate-400">E-mail</dt>
            <dd class="font-semibold text-[#020B51]">{{ result.email }}</dd>
          </div>
        </dl>

        <ol class="mt-8 space-y-3">
          <li
            v-for="step in result.timeline"
            :key="step.statut"
            class="flex items-start gap-3 rounded-2xl px-3 py-2"
            :class="step.current ? 'bg-[#F3F5FF]' : ''"
          >
            <span
              class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
              :class="step.done || step.current ? 'bg-[#020B51] text-white' : 'bg-slate-200 text-slate-500'"
            >
              {{ step.done ? '✓' : '' }}
            </span>
            <div>
              <p class="text-sm font-semibold text-[#020B51]">{{ step.label }}</p>
            </div>
          </li>
        </ol>

        <p class="mt-6 rounded-2xl bg-[#F8F9FC] px-4 py-3 text-sm leading-relaxed text-slate-600">
          {{ result.message }}
        </p>

        <!-- Documents -->
        <div class="mt-8">
          <h2 class="text-lg font-bold text-[#020B51]">Documents du dossier</h2>
          <p class="mt-1 text-sm text-slate-500">
            Les documents validés ne peuvent plus être modifiés. En cas de rejet, remplacez le fichier avec le motif indiqué.
          </p>
          <ul class="mt-3 space-y-2">
            <li
              v-for="doc in result.documents || []"
              :key="doc.type"
              class="flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-sm"
              :class="docBorderClass(doc.statut)"
            >
              <div class="min-w-0">
                <p class="font-semibold text-[#020B51]">{{ doc.label }}</p>
                <p class="text-xs text-slate-500">
                  {{ doc.fileName || 'PDF' }}
                  ·
                  <span :class="docStatutTextClass(doc.statut)">{{ docStatutLabel(doc.statut) }}</span>
                </p>
                <p
                  v-if="doc.motif && doc.statut !== 'VALIDE'"
                  class="mt-1 text-xs leading-relaxed text-rose-700"
                >
                  Motif du rejet : {{ doc.motif }}
                </p>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <a
                  v-if="doc.url"
                  :href="doc.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="rounded-full border border-[#020B51] px-3 py-1.5 text-xs font-semibold text-[#020B51]"
                >
                  Voir
                </a>
                <label
                  v-if="docCanReplace(doc)"
                  class="cursor-pointer rounded-full bg-[#020B51] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  {{ uploadingType === doc.type ? 'Envoi…' : 'Remplacer' }}
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    class="hidden"
                    :disabled="!!uploadingType"
                    @change="onReplaceDoc(doc.type, $event)"
                  >
                </label>
              </div>
            </li>
          </ul>
        </div>

        <!-- Signature contrat -->
        <div
          v-if="result.statut === 'CONTRAT_ENVOYE' && result.contratUrl"
          class="mt-8 rounded-[22px] border border-[#DDE3FF] bg-[#F5F7FF] p-5"
        >
          <h2 class="text-lg font-bold text-[#020B51]">Contrat à signer</h2>
          <p class="mt-1 text-sm text-slate-600">
            Consultez le contrat, puis apposez la signature du représentant (dessin ou image).
          </p>
          <button
            type="button"
            class="mt-4 inline-flex rounded-full border border-[#020B51] px-4 py-2 text-sm font-semibold text-[#020B51] transition hover:bg-white"
            @click="openContratPreview"
          >
            Ouvrir le contrat
          </button>
          <dl class="mt-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
            <dt class="text-xs font-semibold text-slate-500">Nom du signataire</dt>
            <dd class="mt-1 font-semibold text-[#020B51]">{{ result.representant }}</dd>
            <p class="mt-1 text-xs text-slate-500">
              Signataire = représentant légal du dossier (non modifiable).
            </p>
          </dl>

          <div class="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              class="rounded-full px-4 py-2 text-sm font-semibold transition"
              :class="signatureMode === 'draw'
                ? 'bg-[#020B51] text-white'
                : 'border border-slate-200 bg-white text-[#020B51]'"
              @click="signatureMode = 'draw'"
            >
              Dessiner
            </button>
            <button
              type="button"
              class="rounded-full px-4 py-2 text-sm font-semibold transition"
              :class="signatureMode === 'upload'
                ? 'bg-[#020B51] text-white'
                : 'border border-slate-200 bg-white text-[#020B51]'"
              @click="signatureMode = 'upload'"
            >
              Importer une image
            </button>
          </div>

          <div v-if="signatureMode === 'draw'" class="mt-4">
            <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <canvas
                ref="signatureCanvasEl"
                class="h-40 w-full touch-none cursor-crosshair"
                @pointerdown="onSigPointerDown"
                @pointermove="onSigPointerMove"
                @pointerup="onSigPointerUp"
                @pointerleave="onSigPointerUp"
                @pointercancel="onSigPointerUp"
              />
            </div>
            <div class="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                class="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600"
                @click="clearSignatureCanvas"
              >
                Effacer
              </button>
            </div>
          </div>

          <div v-else class="mt-4">
            <label class="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center transition hover:border-[#020B51]">
              <span class="text-sm font-semibold text-[#020B51]">Choisir une image de signature</span>
              <span class="mt-1 text-xs text-slate-500">PNG, JPG ou WEBP</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                class="hidden"
                @change="onSignatureFile"
              >
            </label>
            <div
              v-if="signatureUploadPreview"
              class="mt-3 rounded-2xl border border-slate-200 bg-white p-3"
            >
              <img
                :src="signatureUploadPreview"
                alt="Aperçu signature"
                class="mx-auto max-h-28 object-contain"
              >
              <button
                type="button"
                class="mt-2 text-xs font-semibold text-rose-700"
                @click="clearSignatureUpload"
              >
                Retirer
              </button>
            </div>
          </div>

          <button
            type="button"
            class="mt-4 rounded-full bg-[#F6C431] px-5 py-2.5 text-sm font-semibold text-[#020B51] disabled:opacity-60"
            :disabled="signing || !result.representant || !canSubmitSignature"
            @click="signer"
          >
            {{ signing ? 'Signature…' : 'Valider la signature' }}
          </button>
        </div>

        <div
          v-if="result.statut === 'CONTRAT_SIGNE'"
          class="mt-6 space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <p>
            Contrat signé
            <span v-if="result.signatureNom"> par {{ result.signatureNom }}</span>.
            L’équipe active votre espace sous peu.
          </p>
          <img
            v-if="result.signatureUrl"
            :src="result.signatureUrl"
            alt="Signature"
            class="max-h-24 rounded-xl border border-emerald-200 bg-white object-contain p-2"
          >
          <button
            v-if="result.contratUrl"
            type="button"
            class="rounded-full border border-emerald-700/30 bg-white px-4 py-2 text-xs font-semibold text-[#020B51]"
            @click="openContratPreview"
          >
            Revoir le contrat
          </button>
        </div>

      </section>
    </main>

    <Teleport to="body">
      <div
        v-if="isContratPreviewOpen"
        class="fixed inset-0 z-[10050] flex items-center justify-center bg-[#140C44]/50 px-2 py-6 backdrop-blur-md sm:px-4"
        @click.self="closeContratPreview"
      >
        <div class="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF0F6] px-4 py-3">
            <h4 class="min-w-0 flex-1 truncate text-sm font-semibold text-[#020B51]">
              Contrat — {{ result?.reference || 'PDF' }}
            </h4>
            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                class="rounded-full border border-[#020B51] px-3 py-1.5 text-sm font-semibold text-[#020B51] transition hover:bg-[#F7F8FC] disabled:opacity-50"
                :disabled="!contratPreviewUrl || contratPreviewLoading"
                @click="downloadContrat"
              >
                Télécharger
              </button>
              <button
                type="button"
                class="rounded-full border border-[#E2E5EF] px-3 py-1.5 text-sm font-semibold text-[#5B6180] transition hover:bg-[#F7F8FC]"
                @click="closeContratPreview"
              >
                Fermer
              </button>
            </div>
          </div>
          <div class="min-h-[50vh] flex-1 overflow-auto bg-[#F7F8FC]">
            <div
              v-if="contratPreviewLoading"
              class="flex min-h-[50vh] items-center justify-center text-sm text-[#5B6180]"
            >
              Chargement du contrat…
            </div>
            <p
              v-else-if="contratPreviewError"
              class="px-4 py-10 text-center text-sm text-[#C81E1E]"
            >
              {{ contratPreviewError }}
            </p>
            <iframe
              v-else-if="contratPreviewUrl"
              :src="contratPreviewUrl"
              class="h-[min(85vh,800px)] min-h-[min(85vh,800px)] w-full border-0 bg-white"
              title="Aperçu du contrat"
            />
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { fetchEntreprisesApi, uploadDocument } = useEntreprisesApi()

const SUIVI_TOKEN_KEY = 'ms_souscription_suivi_token'

type EspaceFerme = {
  message: string
  loginUrl: string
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

type SuiviResult = {
  reference: string
  entrepriseNom: string
  representant: string
  email: string
  statut: string
  message: string
  motifAdmin?: string
  contratUrl?: string | null
  signatureNom?: string | null
  signatureUrl?: string | null
  offre?: { name: string }
  documents?: DocRow[]
  timeline: Array<{ statut: string; label: string; done: boolean; current: boolean }>
}

const query = ref(String(route.query.ref || '').trim().toUpperCase())
const password = ref('')
const loading = ref(false)
const signing = ref(false)
const uploadingType = ref('')
const errorMsg = ref('')
const infoMsg = ref('')
const token = ref('')
const result = ref<SuiviResult | null>(null)
const espaceFerme = ref<EspaceFerme | null>(null)

const signatureMode = ref<'draw' | 'upload'>('draw')
const signatureCanvasEl = ref<HTMLCanvasElement | null>(null)
const signatureHasInk = ref(false)
const signatureUploadFile = ref<File | null>(null)
const signatureUploadPreview = ref('')
let sigDrawing = false
let sigCtx: CanvasRenderingContext2D | null = null

const canSubmitSignature = computed(() => {
  if (signatureMode.value === 'draw') return signatureHasInk.value
  return !!signatureUploadFile.value
})

function setupSignatureCanvas() {
  const canvas = signatureCanvasEl.value
  if (!canvas || !import.meta.client) return
  const ratio = Math.max(window.devicePixelRatio || 1, 1)
  const width = canvas.clientWidth || 560
  const height = canvas.clientHeight || 160
  canvas.width = Math.floor(width * ratio)
  canvas.height = Math.floor(height * ratio)
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = 2.4
  ctx.strokeStyle = '#020B51'
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
  sigCtx = ctx
  signatureHasInk.value = false
}

function clearSignatureCanvas() {
  setupSignatureCanvas()
}

function pointerPos(event: PointerEvent) {
  const canvas = signatureCanvasEl.value
  if (!canvas) return { x: 0, y: 0 }
  const rect = canvas.getBoundingClientRect()
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  }
}

function onSigPointerDown(event: PointerEvent) {
  if (!sigCtx || !signatureCanvasEl.value) setupSignatureCanvas()
  if (!sigCtx) return
  sigDrawing = true
  signatureCanvasEl.value?.setPointerCapture?.(event.pointerId)
  const { x, y } = pointerPos(event)
  sigCtx.beginPath()
  sigCtx.moveTo(x, y)
}

function onSigPointerMove(event: PointerEvent) {
  if (!sigDrawing || !sigCtx) return
  const { x, y } = pointerPos(event)
  sigCtx.lineTo(x, y)
  sigCtx.stroke()
  signatureHasInk.value = true
}

function onSigPointerUp() {
  sigDrawing = false
}

function clearSignatureUpload() {
  signatureUploadFile.value = null
  if (signatureUploadPreview.value.startsWith('blob:')) {
    URL.revokeObjectURL(signatureUploadPreview.value)
  }
  signatureUploadPreview.value = ''
}

function onSignatureFile(event: Event) {
  const input = event.target as HTMLInputElement | null
  const file = input?.files?.[0]
  clearSignatureUpload()
  if (!file) return
  if (!/^image\/(png|jpeg|webp)$/i.test(file.type)) {
    errorMsg.value = 'Formats acceptés : PNG, JPG ou WEBP.'
    if (input) input.value = ''
    return
  }
  signatureUploadFile.value = file
  signatureUploadPreview.value = URL.createObjectURL(file)
  if (input) input.value = ''
}

async function canvasToSignatureFile(): Promise<File> {
  const canvas = signatureCanvasEl.value
  if (!canvas || !signatureHasInk.value) {
    throw new Error('Dessinez votre signature avant de valider.')
  }
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Export signature impossible'))),
      'image/png',
    )
  })
  return new File([blob], `signature-${result.value?.reference || 'contrat'}.png`, {
    type: 'image/png',
  })
}

watch(signatureMode, async (mode) => {
  if (mode === 'draw') {
    await nextTick()
    setupSignatureCanvas()
  }
})

watch(
  () => result.value?.statut === 'CONTRAT_ENVOYE' && !!result.value?.contratUrl,
  async (open) => {
    if (!open) return
    await nextTick()
    setupSignatureCanvas()
  },
)

const isContratPreviewOpen = ref(false)
const contratPreviewLoading = ref(false)
const contratPreviewError = ref('')
const contratPreviewUrl = ref('')
const contratPreviewObjectUrl = ref<string | null>(null)
const contratPreviewBytes = ref<ArrayBuffer | null>(null)

async function openContratPreview() {
  const rawUrl = (result.value?.contratUrl || '').trim()
  contratPreviewError.value = ''
  contratPreviewLoading.value = true
  isContratPreviewOpen.value = true
  if (contratPreviewObjectUrl.value) {
    URL.revokeObjectURL(contratPreviewObjectUrl.value)
    contratPreviewObjectUrl.value = null
  }
  contratPreviewBytes.value = null
  contratPreviewUrl.value = ''
  if (!rawUrl) {
    contratPreviewError.value = 'Contrat introuvable.'
    contratPreviewLoading.value = false
    return
  }
  try {
    if (!import.meta.client) return
    const proxyUrl = `/api/document-preview?url=${encodeURIComponent(rawUrl)}`
    const res = await fetch(proxyUrl, { credentials: 'same-origin' })
    if (!res.ok) throw new Error(`Proxy ${res.status}`)
    const ab = await res.arrayBuffer()
    if (ab.byteLength === 0) throw new Error('Fichier vide')
    contratPreviewBytes.value = ab
    const blob = new Blob([ab], { type: 'application/pdf' })
    const objectUrl = URL.createObjectURL(blob)
    contratPreviewObjectUrl.value = objectUrl
    contratPreviewUrl.value = objectUrl
  } catch {
    contratPreviewError.value =
      'Impossible d’afficher le contrat. Réessayez ou utilisez le téléchargement si disponible.'
  } finally {
    contratPreviewLoading.value = false
  }
}

function closeContratPreview() {
  isContratPreviewOpen.value = false
  contratPreviewLoading.value = false
  contratPreviewError.value = ''
  if (contratPreviewObjectUrl.value) {
    URL.revokeObjectURL(contratPreviewObjectUrl.value)
    contratPreviewObjectUrl.value = null
  }
  contratPreviewUrl.value = ''
  contratPreviewBytes.value = null
}

function downloadContrat() {
  if (!import.meta.client) return
  const ref = result.value?.reference || 'contrat'
  const name = `contrat-${ref}.pdf`
  if (contratPreviewBytes.value) {
    const blob = new Blob([contratPreviewBytes.value], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = name
    a.rel = 'noopener'
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    return
  }
  if (contratPreviewUrl.value) {
    const a = document.createElement('a')
    a.href = contratPreviewUrl.value
    a.download = name
    a.rel = 'noopener'
    document.body.appendChild(a)
    a.click()
    a.remove()
  }
}

function docCanReplace(doc: DocRow) {
  const s = result.value?.statut
  if (s !== 'DOCS_DEMANDES' && s !== 'RECUE' && s !== 'EN_ETUDE') return false
  if (doc.canReplace === false) return false
  return doc.statut !== 'VALIDE'
}

const typeToPayloadKey: Record<string, string> = {
  BON_COMMANDE: 'bonDeCommande',
  NINEA: 'ninea',
  RCCM: 'rccm',
  PIECE_IDENTITE: 'pieceIdentite',
}

function statutLabel(statut: string) {
  switch (statut) {
    case 'RECUE':
    case 'EN_ETUDE':
      return 'Étude du dossier'
    case 'DOCS_DEMANDES':
      return 'Documents à corriger'
    case 'ACCEPTEE':
      return 'Dossier accepté'
    case 'CONTRAT_ENVOYE':
      return 'Contrat à signer'
    case 'CONTRAT_SIGNE':
      return 'Contrat signé'
    case 'ACTIVE':
      return 'Espace activé'
    case 'REFUSEE':
      return 'Refusé'
    default:
      return statut
  }
}

function statutBadgeClass(statut: string) {
  if (statut === 'ACTIVE' || statut === 'CONTRAT_SIGNE' || statut === 'ACCEPTEE') {
    return 'bg-emerald-100 text-emerald-700'
  }
  if (statut === 'REFUSEE') return 'bg-rose-100 text-rose-700'
  if (statut === 'DOCS_DEMANDES') return 'bg-amber-100 text-amber-800'
  return 'bg-[#E8EEFF] text-[#2F6BFF]'
}

function docStatutLabel(statut: string | null | undefined) {
  switch (statut) {
    case 'VALIDE':
      return 'Accepté'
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
      return 'font-semibold text-emerald-700'
    case 'REFUSE':
    case 'A_REMPLACER':
      return 'font-semibold text-rose-700'
    default:
      return 'font-semibold text-amber-700'
  }
}

function docBorderClass(statut: string | null | undefined) {
  switch (statut) {
    case 'VALIDE':
      return 'border-emerald-200 bg-emerald-50/60'
    case 'REFUSE':
    case 'A_REMPLACER':
      return 'border-rose-200 bg-rose-50/60'
    default:
      return 'border-slate-100 bg-[#F8F9FC]'
  }
}

async function login() {
  errorMsg.value = ''
  infoMsg.value = ''
  result.value = null
  espaceFerme.value = null
  const ref = query.value.trim().toUpperCase()
  const pwd = password.value
  if (!ref || !pwd) {
    errorMsg.value = 'Saisissez le numéro de dossier et le mot de passe.'
    return
  }
  loading.value = true
  try {
    const res = await fetchEntreprisesApi<{
      token?: string
      souscription?: SuiviResult
      espaceActif?: boolean
      message?: string
      loginUrl?: string
    }>('/entreprises/souscriptions/suivi/login', {
      method: 'POST',
      body: { reference: ref, password: pwd },
    })
    if (res.espaceActif) {
      espaceFerme.value = {
        message:
          res.message ||
          "Cet espace n’existe plus. Votre espace est activé, vous pouvez vous y rendre.",
        loginUrl: res.loginUrl || '/espace-entreprise/login',
      }
      if (import.meta.client) sessionStorage.removeItem(SUIVI_TOKEN_KEY)
      token.value = ''
      return
    }
    if (!res.token || !res.souscription) {
      errorMsg.value = 'Identifiants incorrects ou dossier introuvable.'
      return
    }
    token.value = res.token
    result.value = res.souscription
    if (import.meta.client) {
      sessionStorage.setItem(SUIVI_TOKEN_KEY, res.token)
    }
  } catch {
    errorMsg.value = 'Identifiants incorrects ou dossier introuvable.'
  } finally {
    loading.value = false
  }
}

async function refresh() {
  if (!token.value) return
  try {
    const res = await fetchEntreprisesApi<
      SuiviResult & {
        espaceActif?: boolean
        message?: string
        loginUrl?: string
      }
    >('/entreprises/souscriptions/suivi/me', { token: token.value })
    if (res.espaceActif) {
      espaceFerme.value = {
        message:
          res.message ||
          "Cet espace n’existe plus. Votre espace est activé, vous pouvez vous y rendre.",
        loginUrl: res.loginUrl || '/espace-entreprise/login',
      }
      token.value = ''
      result.value = null
      if (import.meta.client) sessionStorage.removeItem(SUIVI_TOKEN_KEY)
      return
    }
    result.value = res
    espaceFerme.value = null
  } catch {
    logout()
  }
}

function logout() {
  closeContratPreview()
  token.value = ''
  result.value = null
  espaceFerme.value = null
  password.value = ''
  if (import.meta.client) sessionStorage.removeItem(SUIVI_TOKEN_KEY)
}

async function onReplaceDoc(type: string, event: Event) {
  const input = event.target as HTMLInputElement | null
  const file = input?.files?.[0]
  if (!file || !token.value) return
  errorMsg.value = ''
  infoMsg.value = ''
  uploadingType.value = type
  try {
    const uploaded = await uploadDocument(file)
    const key = typeToPayloadKey[type]
    if (!key) throw new Error('type')
    result.value = await fetchEntreprisesApi<SuiviResult>(
      '/entreprises/souscriptions/suivi/documents',
      {
        method: 'POST',
        token: token.value,
        body: {
          [key]: {
            url: uploaded.url,
            fileName: uploaded.originalName || file.name,
          },
        },
      },
    )
    infoMsg.value = 'Document mis à jour. Le dossier est de nouveau en étude.'
  } catch {
    errorMsg.value = 'Impossible de remplacer ce document.'
  } finally {
    uploadingType.value = ''
    if (input) input.value = ''
  }
}

async function signer() {
  if (!token.value) return
  errorMsg.value = ''
  infoMsg.value = ''
  signing.value = true
  try {
    const file =
      signatureMode.value === 'draw'
        ? await canvasToSignatureFile()
        : signatureUploadFile.value
    if (!file) {
      errorMsg.value = 'Ajoutez une signature manuscrite ou importez une image.'
      return
    }
    const uploaded = await uploadDocument(file)
    result.value = await fetchEntreprisesApi<SuiviResult>(
      '/entreprises/souscriptions/suivi/signer',
      {
        method: 'POST',
        token: token.value,
        body: { signatureUrl: uploaded.url },
      },
    )
    clearSignatureCanvas()
    clearSignatureUpload()
    infoMsg.value = 'Contrat signé. L’équipe a été notifiée.'
  } catch (e: unknown) {
    const err = e as { data?: { message?: string | string[] }; message?: string }
    const msg = err?.data?.message
    errorMsg.value = Array.isArray(msg)
      ? msg.join(' ')
      : msg || err?.message || 'Signature impossible.'
  } finally {
    signing.value = false
  }
}

onMounted(async () => {
  if (!import.meta.client) return
  const saved = sessionStorage.getItem(SUIVI_TOKEN_KEY)
  if (saved) {
    token.value = saved
    await refresh()
  }
  await nextTick()
  setupSignatureCanvas()
  window.addEventListener('resize', setupSignatureCanvas)
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('resize', setupSignatureCanvas)
  }
  clearSignatureUpload()
  closeContratPreview()
})

useSeoMeta({
  title: 'Suivi de dossier entreprise | Mille Services',
  description:
    'Suivez votre souscription entreprise : documents, validation, signature du contrat.',
})
</script>
