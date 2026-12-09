<template>
  <div class="min-h-screen bg-[#F5F6FB] px-4 py-8 sm:px-6">
    <div class="mx-auto w-full max-w-2xl">
      <div class="mb-6 text-center">
        <p class="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#3448C5]">
          Mille Services
        </p>
        <h1 class="mt-2 text-2xl font-bold text-[#020B51] sm:text-3xl">
          Signature du contrat de travail
        </h1>
      </div>

      <div
        v-if="errorMsg"
        class="mb-4 rounded-[16px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
      >
        {{ errorMsg }}
      </div>
      <div
        v-if="infoMsg"
        class="mb-4 rounded-[16px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
      >
        {{ infoMsg }}
      </div>

      <div v-if="loading" class="rounded-[24px] bg-white p-8 text-center text-[#8B8EA3]">
        Chargement…
      </div>

      <template v-else-if="detail">
        <section class="rounded-[24px] border border-[#E8EBF5] bg-white p-5 sm:p-6">
          <p class="text-sm text-[#5B6180]">{{ detail.fonctionLabel }}</p>
          <h2 class="mt-1 text-xl font-bold text-[#020B51]">{{ detail.displayName }}</h2>
          <p v-if="detail.salaireMensuel" class="mt-2 text-sm text-[#5B6180]">
            Salaire mensuel brut :
            <b class="text-[#020B51]">{{ formatMoney(detail.salaireMensuel) }} FCFA</b>
          </p>

          <a
            v-if="detail.contratUrl"
            :href="previewUrl(detail.contratUrl)"
            target="_blank"
            rel="noopener"
            class="mt-4 inline-flex rounded-full bg-[#EEF2FF] px-4 py-2.5 text-sm font-semibold text-[#2149C4]"
          >
            Consulter le contrat PDF
          </a>

          <div v-if="detail.dejaSigne" class="mt-5 rounded-[16px] bg-[#E7F7EE] px-4 py-3 text-sm text-[#127A45]">
            Contrat déjà signé
            <span v-if="detail.contratSigneAt"> le {{ formatDate(detail.contratSigneAt) }}</span>.
            <div v-if="detail.signatureUrl" class="mt-3">
              <img :src="detail.signatureUrl" alt="Signature" class="max-h-24 rounded-lg border border-emerald-200 bg-white">
            </div>
          </div>

          <template v-else>
            <div class="mt-5">
              <p class="text-sm font-semibold text-[#020B51]">Votre signature</p>
              <div class="mt-2 flex gap-2">
                <button
                  type="button"
                  class="rounded-full px-3.5 py-1.5 text-[12px] font-semibold"
                  :class="signatureMode === 'draw' ? 'bg-[#020B51] text-white' : 'bg-[#EEF0F4] text-[#5B6180]'"
                  @click="signatureMode = 'draw'"
                >
                  Dessiner
                </button>
                <button
                  type="button"
                  class="rounded-full px-3.5 py-1.5 text-[12px] font-semibold"
                  :class="signatureMode === 'upload' ? 'bg-[#020B51] text-white' : 'bg-[#EEF0F4] text-[#5B6180]'"
                  @click="signatureMode = 'upload'"
                >
                  Importer
                </button>
              </div>

              <div v-show="signatureMode === 'draw'" class="mt-3">
                <canvas
                  ref="signatureCanvasEl"
                  class="h-40 w-full touch-none rounded-[16px] border border-[#E2E5EF] bg-white"
                  @pointerdown="onPointerDown"
                  @pointermove="onPointerMove"
                  @pointerup="onPointerUp"
                  @pointerleave="onPointerUp"
                />
                <button
                  type="button"
                  class="mt-2 text-[12px] font-semibold text-[#5B6180] hover:underline"
                  @click="clearSignatureCanvas"
                >
                  Effacer
                </button>
              </div>

              <div v-show="signatureMode === 'upload'" class="mt-3">
                <input
                  type="file"
                  accept="image/*"
                  class="block w-full text-sm text-[#5B6180]"
                  @change="onSignatureFile"
                >
              </div>
            </div>

            <button
              type="button"
              class="mt-5 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#020B51] text-sm font-semibold text-white disabled:opacity-50"
              :disabled="signing"
              @click="signer"
            >
              {{ signing ? 'Signature…' : 'Signer le contrat' }}
            </button>
          </template>
        </section>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ ssr: false })
useHead({ title: 'Signature contrat salarié — Mille Services' })

type Detail = {
  kind: string
  id: string
  displayName: string
  telephone: string | null
  salaireMensuel: number | null
  contratUrl: string | null
  contratSigneUrl: string | null
  signatureUrl: string | null
  contratSigneAt: string | null
  dejaSigne: boolean
  fonctionLabel: string
}

const route = useRoute()
const config = useRuntimeConfig()
const { uploadDocument } = useEntreprisesApi()

const token = computed(() => String(route.query.token || '').trim())
const loading = ref(true)
const signing = ref(false)
const errorMsg = ref('')
const infoMsg = ref('')
const detail = ref<Detail | null>(null)

const signatureMode = ref<'draw' | 'upload'>('draw')
const signatureCanvasEl = ref<HTMLCanvasElement | null>(null)
const signatureHasInk = ref(false)
const signatureUploadFile = ref<File | null>(null)
let drawing = false

function apiBase() {
  return String(config.public.apiBase || 'http://127.0.0.1:3001').replace(/\/$/, '')
}

function unwrap<T>(payload: unknown): T {
  if (!payload || typeof payload !== 'object') return payload as T
  const raw = payload as { data?: T }
  return (raw.data ?? payload) as T
}

function formatMoney(n: number) {
  return Math.round(n).toLocaleString('fr-FR').replace(/\u202f/g, ' ')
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
  if (/\.pdf($|\?)/i.test(url) || url.includes('/raw/upload/')) {
    return `/api/document-preview?url=${encodeURIComponent(url)}`
  }
  return url
}

async function load() {
  loading.value = true
  errorMsg.value = ''
  try {
    if (!token.value) {
      errorMsg.value = 'Lien invalide : jeton manquant.'
      detail.value = null
      return
    }
    const raw = await $fetch<unknown>('/rh/contrats/suivi', {
      baseURL: apiBase(),
      query: { token: token.value },
    })
    detail.value = unwrap<Detail>(raw)
  } catch (e: unknown) {
    const err = e as { data?: { message?: string }; message?: string }
    errorMsg.value =
      err?.data?.message || err?.message || 'Lien de signature invalide ou expiré.'
    detail.value = null
  } finally {
    loading.value = false
    await nextTick()
    setupCanvas()
  }
}

function setupCanvas() {
  const canvas = signatureCanvasEl.value
  if (!canvas || !import.meta.client) return
  const ratio = window.devicePixelRatio || 1
  const width = canvas.clientWidth || 560
  const height = canvas.clientHeight || 160
  canvas.width = Math.floor(width * ratio)
  canvas.height = Math.floor(height * ratio)
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  ctx.lineWidth = 2.2
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#020B51'
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
  signatureHasInk.value = false
}

function pointerPos(event: PointerEvent) {
  const canvas = signatureCanvasEl.value
  if (!canvas) return { x: 0, y: 0 }
  const rect = canvas.getBoundingClientRect()
  return { x: event.clientX - rect.left, y: event.clientY - rect.top }
}

function onPointerDown(event: PointerEvent) {
  const canvas = signatureCanvasEl.value
  const ctx = canvas?.getContext('2d')
  if (!canvas || !ctx) return
  drawing = true
  canvas.setPointerCapture(event.pointerId)
  const { x, y } = pointerPos(event)
  ctx.beginPath()
  ctx.moveTo(x, y)
}

function onPointerMove(event: PointerEvent) {
  if (!drawing) return
  const canvas = signatureCanvasEl.value
  const ctx = canvas?.getContext('2d')
  if (!ctx) return
  const { x, y } = pointerPos(event)
  ctx.lineTo(x, y)
  ctx.stroke()
  signatureHasInk.value = true
}

function onPointerUp(event: PointerEvent) {
  drawing = false
  try {
    signatureCanvasEl.value?.releasePointerCapture(event.pointerId)
  } catch {
    /* ignore */
  }
}

function clearSignatureCanvas() {
  setupCanvas()
}

function onSignatureFile(event: Event) {
  const input = event.target as HTMLInputElement | null
  signatureUploadFile.value = input?.files?.[0] || null
}

async function canvasToSignatureFile(): Promise<File> {
  const canvas = signatureCanvasEl.value
  if (!canvas || !signatureHasInk.value) {
    throw new Error('Ajoutez une signature manuscrite.')
  }
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Signature invalide'))),
      'image/png',
    )
  })
  return new File([blob], 'signature-contrat.png', { type: 'image/png' })
}

async function signer() {
  if (!token.value) return
  signing.value = true
  errorMsg.value = ''
  infoMsg.value = ''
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
    const raw = await $fetch<unknown>('/rh/contrats/suivi/signer', {
      baseURL: apiBase(),
      method: 'POST',
      body: { token: token.value, signatureUrl: uploaded.url },
    })
    detail.value = unwrap<Detail>(raw)
    infoMsg.value = 'Contrat signé. Merci.'
    clearSignatureCanvas()
    signatureUploadFile.value = null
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

onMounted(() => {
  void load()
})
</script>
