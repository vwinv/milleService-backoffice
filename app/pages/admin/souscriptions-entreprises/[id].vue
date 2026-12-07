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
            v-if="detail.statut !== 'ACTIVE' && detail.statut !== 'REFUSEE'"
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

      <!-- Progression des étapes -->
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

        <ol class="mt-6 grid gap-3 sm:grid-cols-3">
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
              <span
                v-if="index < progressSteps.length - 1"
                class="mx-2 hidden h-[3px] flex-1 rounded-full sm:block"
                :class="step.done ? 'bg-[#6B8CFF]' : 'bg-[#E4E6F0]'"
              />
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
          Cette demande a été refusée. Les étapes normales sont interrompues.
        </div>
      </section>

      <div class="grid gap-4 xl:grid-cols-[1.1fr_1.1fr_0.9fr]">
        <section class="admin-table-card p-5 sm:p-6">
          <h2 class="text-lg font-bold text-[#020B51]">Informations entreprise</h2>
          <dl class="mt-4 divide-y divide-[#EEF0F6] text-sm">
            <div v-for="row in entrepriseRows" :key="row.label" class="flex justify-between gap-4 py-3">
              <dt class="text-[#8B8EA3]">{{ row.label }}</dt>
              <dd class="max-w-[60%] text-right font-semibold text-[#020B51]">{{ row.value }}</dd>
            </div>
          </dl>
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
                <p class="text-[12px] leading-relaxed text-[#8B8EA3]">
                  Doit être un e-mail dédié (pas déjà utilisé à un client ou prestataire).
                </p>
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

        <div class="space-y-4">
          <section class="rounded-[24px] bg-[#020B51] p-5 text-white sm:p-6">
            <p class="text-sm font-semibold text-[#C9CFF0]">Offre demandée</p>
            <div class="mt-4 flex items-start gap-3">
              <span class="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
                <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 21h16.5M4.5 3h15l.75 18H3.75L4.5 3Zm4.5 4.5v3m3-3v3m3-3v3M9 21v-4.5h6V21" />
                </svg>
              </span>
              <div>
                <p class="text-xl font-bold">{{ detail.offre?.name || '—' }}</p>
                <p class="mt-1 text-sm text-[#C9CFF0]">
                  {{ detail.offre?.priceLabel || '—' }}
                  <span v-if="detail.offre?.unit"> / {{ detail.offre.unit }}</span>
                </p>
              </div>
            </div>
            <div class="mt-5">
              <div class="flex items-center justify-between text-sm">
                <span class="text-[#C9CFF0]">Avancement</span>
                <span class="font-bold">{{ progressPercent }}%</span>
              </div>
              <div class="mt-2 h-2 overflow-hidden rounded-full bg-white/15">
                <div
                  class="h-full rounded-full bg-[#FFC000] transition-all duration-500"
                  :style="{ width: `${progressPercent}%` }"
                />
              </div>
            </div>
          </section>

          <section class="admin-table-card p-5 sm:p-6">
            <h2 class="text-lg font-bold text-[#020B51]">Mettre à jour le statut</h2>
            <p class="mt-1 text-sm text-[#5B6180]">
              Chaque étape met à jour la page « Suivre ma demande » du site.
            </p>
            <select
              class="mt-4 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]"
              :value="detail.statut"
              :disabled="busy"
              @change="onStatutSelectChange"
            >
              <option value="RECUE">Demande reçue</option>
              <option value="EN_ETUDE">En cours d’étude</option>
              <option value="ACTIVE">Offre active</option>
              <option value="REFUSEE">Refusée</option>
            </select>
            <dl class="mt-5 space-y-3 text-sm">
              <div class="flex justify-between gap-3">
                <dt class="text-[#8B8EA3]">Reçue le</dt>
                <dd class="font-semibold text-[#020B51]">{{ formatLongDate(detail.createdAt) }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-[#8B8EA3]">Mise à jour</dt>
                <dd class="font-semibold text-[#020B51]">{{ formatLongDate(detail.updatedAt) }}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </template>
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
  info: string
  statut: string
  stepIndex: number
  message?: string
  createdAt: string
  updatedAt: string
  entrepriseId?: string | null
  offre?: { name: string; code?: string; priceLabel?: string; unit?: string }
  timeline?: TimelineStep[]
}

const detail = ref<Detail | null>(null)
const loading = ref(true)
const loadError = ref('')
const infoMsg = ref('')
const busy = ref(false)
const editEmail = ref('')

const id = computed(() => String(route.params.id || ''))
const emailDirty = computed(
  () =>
    !!detail.value &&
    editEmail.value.trim().toLowerCase() !== String(detail.value.email || '').trim().toLowerCase(),
)

const progressSteps = computed(() => {
  if (detail.value?.timeline?.length) return detail.value.timeline
  return [
    { statut: 'RECUE', label: 'Demande reçue', done: false, current: false },
    { statut: 'EN_ETUDE', label: 'Étude en cours', done: false, current: false },
    { statut: 'ACTIVE', label: 'Offre active', done: false, current: false },
  ]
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
    { label: 'Adresse', value: detail.value.adresse || '—' },
    { label: 'N° de suivi', value: detail.value.reference || '—' },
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

function onStatutSelectChange(event: Event) {
  const value = (event.target as HTMLSelectElement | null)?.value || ''
  void onStatutChange(value)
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

async function onStatutChange(statut: string) {
  if (!detail.value || !statut || statut === detail.value.statut) return
  if (statut === 'ACTIVE') {
    await activer()
    return
  }
  busy.value = true
  infoMsg.value = ''
  loadError.value = ''
  try {
    const raw = await fetchAdminApi<unknown>(
      `/admin/souscriptions-entreprises/${detail.value.id}`,
      { body: { statut } },
      'PATCH',
    )
    const record = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
    const nested =
      record.data && typeof record.data === 'object' && !Array.isArray(record.data)
        ? (record.data as Record<string, unknown>)
        : record
    const next = unwrapDetail(nested.souscription || nested) || unwrapDetail(raw)
    if (next) applyDetail({ ...detail.value, ...next })
    else await load()
  } catch (error) {
    loadError.value = extractErrorMessage(error, 'Mise à jour impossible.')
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
      return 'Demande reçue'
    case 'EN_ETUDE':
    case 'PROPOSITION':
    case 'CONTRAT':
      return "En cours d'étude"
    case 'ACTIVE':
      return 'Offre active'
    case 'REFUSEE':
      return 'Refusée'
    default:
      return statut
  }
}

function statutBadgeClass(statut: string) {
  switch (statut) {
    case 'RECUE':
      return 'bg-[#FFF3CD] text-[#9A6B00]'
    case 'EN_ETUDE':
    case 'PROPOSITION':
    case 'CONTRAT':
      return 'bg-[#FFE8C7] text-[#C45C12]'
    case 'ACTIVE':
      return 'bg-[#E7F7EE] text-[#127A45]'
    case 'REFUSEE':
      return 'bg-[#FFF1F1] text-[#C81E1E]'
    default:
      return 'bg-[#EEF0F4] text-[#5B6180]'
  }
}

function statutDot(statut: string) {
  switch (statut) {
    case 'ACTIVE':
      return 'bg-[#22A35A]'
    case 'REFUSEE':
      return 'bg-[#C81E1E]'
    default:
      return 'bg-current opacity-70'
  }
}

function formatLongDate(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

watch(id, () => {
  void load()
})

onMounted(() => {
  void load()
})
</script>
