<template>
  <div class="space-y-5">
    <NuxtLink
      to="/admin/prestations"
      class="inline-flex items-center gap-2 text-sm font-semibold text-[#020B51] hover:underline"
    >
      ← Retour aux prestations particuliers
    </NuxtLink>

    <div
      v-if="loadError"
      class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
    >
      {{ loadError }}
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
            Particulier
          </span>
          <h1 class="mt-2.5 text-[28px] font-bold leading-tight text-[#020B51] sm:text-[34px]">
            {{ detail.serviceLibelle || detail.typeDeTache || 'Prestation' }}
          </h1>
          <p class="mt-1 text-sm text-[#5B6180]">
            {{ detail.particulier.nomComplet }}
            <template v-if="detail.prestataire.nom"> · {{ detail.prestataire.nom }}</template>
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span
            class="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold"
            :class="badgeClass(detail.statut)"
          >
            <i class="h-2 w-2 rounded-full" :class="dotClass(detail.statut)" aria-hidden="true" />
            {{ detail.statutLabel }}
          </span>
        </div>
      </div>

      <div class="grid gap-4 xl:grid-cols-[1.15fr_1fr_0.95fr]">
        <section class="admin-table-card p-5 sm:p-6">
          <h2 class="text-lg font-bold text-[#020B51]">Prestation</h2>
          <dl class="mt-4 divide-y divide-[#EEF0F6] text-sm">
            <div v-for="row in prestationRows" :key="row.label" class="flex justify-between gap-4 py-3">
              <dt class="text-[#8B8EA3]">{{ row.label }}</dt>
              <dd class="max-w-[65%] text-right font-semibold text-[#020B51]">{{ row.value }}</dd>
            </div>
          </dl>

          <div v-if="detail.description" class="mt-5">
            <p class="text-sm font-bold text-[#020B51]">Description</p>
            <p class="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#5B6180]">
              {{ detail.description }}
            </p>
          </div>

          <div v-if="detail.noteParticulier" class="mt-5">
            <p class="text-sm font-bold text-[#020B51]">Note client</p>
            <p class="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#5B6180]">
              {{ detail.noteParticulier }}
            </p>
          </div>

          <div v-if="detail.imageUrl" class="mt-5">
            <p class="text-sm font-bold text-[#020B51]">Photo</p>
            <img
              :src="detail.imageUrl"
              alt=""
              class="mt-3 max-h-64 w-full rounded-[18px] object-cover"
            >
          </div>

          <div v-if="detail.lignes?.length" class="mt-5">
            <p class="text-sm font-bold text-[#020B51]">Lignes de prestation</p>
            <ul class="mt-3 space-y-2">
              <li
                v-for="ligne in detail.lignes"
                :key="ligne.id"
                class="flex items-center justify-between gap-3 rounded-[14px] bg-[#F7F8FC] px-3.5 py-2.5 text-sm"
              >
                <span class="font-semibold text-[#020B51]">{{ ligne.libelle }}</span>
                <span class="shrink-0 font-semibold text-[#5B6180]">
                  {{ ligne.prix != null ? `${formatInt(ligne.prix)} FCFA` : '—' }}
                </span>
              </li>
            </ul>
          </div>
        </section>

        <section class="admin-table-card p-5 sm:p-6">
          <h2 class="text-lg font-bold text-[#020B51]">Intervenants</h2>
          <div class="mt-4 space-y-5">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wide text-[#8B8EA3]">Client</p>
              <p class="mt-1 text-base font-bold text-[#020B51]">{{ detail.particulier.nomComplet }}</p>
              <p v-if="detail.particulier.telephone" class="mt-1 text-sm text-[#5B6180]">
                {{ detail.particulier.telephone }}
              </p>
              <div class="mt-3 flex flex-wrap gap-2">
                <NuxtLink
                  :to="`/admin/clients/${detail.particulier.id}`"
                  class="inline-flex items-center gap-2 rounded-full border border-[#020B51] bg-white px-4 py-2 text-sm font-semibold text-[#020B51]"
                >
                  Voir le client
                </NuxtLink>
                <a
                  v-if="phoneDigits(detail.particulier.telephone)"
                  :href="telHref(detail.particulier.telephone)"
                  class="inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-white"
                >
                  Appeler
                </a>
              </div>
            </div>

            <div class="border-t border-[#EEF0F6] pt-5">
              <p class="text-xs font-semibold uppercase tracking-wide text-[#8B8EA3]">Prestataire</p>
              <div class="mt-2 flex items-center gap-3">
                <div
                  class="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8EEFF] text-xs font-bold text-[#020B51]"
                >
                  <img
                    v-if="detail.prestataire.avatarUrl && !avatarFailed"
                    :src="detail.prestataire.avatarUrl"
                    alt=""
                    class="h-full w-full object-cover"
                    @error="avatarFailed = true"
                  >
                  <span v-else>{{ prestataireInitials }}</span>
                </div>
                <div>
                  <p class="text-base font-bold text-[#020B51]">{{ detail.prestataire.nom }}</p>
                  <p v-if="detail.prestataire.telephone" class="text-sm text-[#5B6180]">
                    {{ detail.prestataire.telephone }}
                  </p>
                </div>
              </div>
              <div class="mt-3 flex flex-wrap gap-2">
                <NuxtLink
                  :to="`/admin/prestataires/${detail.prestataire.id}`"
                  class="inline-flex items-center gap-2 rounded-full border border-[#020B51] bg-white px-4 py-2 text-sm font-semibold text-[#020B51]"
                >
                  Voir le prestataire
                </NuxtLink>
              </div>
            </div>
          </div>
        </section>

        <div class="space-y-4">
          <section class="rounded-[24px] bg-[#020B51] p-5 text-white sm:p-6">
            <p class="text-sm font-semibold text-[#C9CFF0]">Budget</p>
            <p class="mt-3 text-3xl font-bold">
              {{ detail.budget != null ? `${formatInt(detail.budget)} FCFA` : '—' }}
            </p>
            <dl class="mt-5 space-y-2 text-sm">
              <div class="flex justify-between gap-3">
                <dt class="text-[#C9CFF0]">Points utilisés</dt>
                <dd class="font-semibold">{{ formatInt(detail.pointsUtilises) }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-[#C9CFF0]">Réduction points</dt>
                <dd class="font-semibold">{{ formatInt(detail.reductionPointsFcfa) }} FCFA</dd>
              </div>
            </dl>
          </section>

          <section class="admin-table-card p-5 sm:p-6">
            <h2 class="text-lg font-bold text-[#020B51]">Suivi</h2>
            <dl class="mt-4 space-y-3 text-sm">
              <div class="flex justify-between gap-3">
                <dt class="text-[#8B8EA3]">Créée le</dt>
                <dd class="font-semibold text-[#020B51]">{{ formatDate(detail.createdAt) }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-[#8B8EA3]">Acceptée</dt>
                <dd class="font-semibold text-[#020B51]">{{ formatDate(detail.acceptedAt) }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-[#8B8EA3]">Démarrée</dt>
                <dd class="font-semibold text-[#020B51]">{{ formatDate(detail.startedAt) }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-[#8B8EA3]">Terminée</dt>
                <dd class="font-semibold text-[#020B51]">{{ formatDate(detail.completedAt) }}</dd>
              </div>
              <div v-if="detail.annulePar" class="flex justify-between gap-3 border-t border-[#EEF0F6] pt-3">
                <dt class="text-[#8B8EA3]">Annulée par</dt>
                <dd class="font-semibold text-[#020B51]">{{ detail.annulePar }}</dd>
              </div>
            </dl>
          </section>

          <section v-if="detail.avis" class="admin-table-card p-5 sm:p-6">
            <h2 class="text-lg font-bold text-[#020B51]">Avis</h2>
            <p class="mt-3 text-sm font-semibold text-[#020B51]">
              {{ detail.avis.note }}/5
            </p>
            <p v-if="detail.avis.commentaire" class="mt-2 text-sm text-[#5B6180]">
              {{ detail.avis.commentaire }}
            </p>
            <p class="mt-2 text-xs text-[#8B8EA3]">{{ formatDate(detail.avis.createdAt) }}</p>
          </section>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { fetchAdminApi } = useAdminFetch()

useHead({ title: 'Détail prestation' })

type Detail = {
  id: string
  statut: string
  statutLabel: string
  typeDeTache: string | null
  description: string | null
  imageUrl: string | null
  budget: number | null
  adresse: string | null
  latitude: number | null
  longitude: number | null
  codePostal: string | null
  ville: string | null
  noteParticulier: string | null
  acceptedAt: string | null
  startedAt: string | null
  completedAt: string | null
  annulePar: string | null
  pointsUtilises: number
  reductionPointsFcfa: number
  createdAt: string
  updatedAt: string
  serviceLibelle: string | null
  serviceSlug: string | null
  particulier: { id: string; userId?: string; nomComplet: string; telephone: string | null }
  prestataire: { id: string; nom: string; telephone: string | null; avatarUrl: string | null }
  lignes: Array<{ id: string; libelle: string; prix: number | null }>
  avis: { id: string; note: number; commentaire: string | null; createdAt: string } | null
}

const detail = ref<Detail | null>(null)
const loading = ref(true)
const loadError = ref('')
const avatarFailed = ref(false)

const prestationId = computed(() => String(route.params.id || ''))

const prestataireInitials = computed(() => {
  const name = detail.value?.prestataire.nom || ''
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || '?'
})

const prestationRows = computed(() => {
  if (!detail.value) return []
  return [
    { label: 'Service', value: detail.value.serviceLibelle || '—' },
    { label: 'Type / tâche', value: detail.value.typeDeTache || '—' },
    { label: 'Adresse', value: detail.value.adresse || '—' },
    {
      label: 'Ville',
      value: [detail.value.codePostal, detail.value.ville].filter(Boolean).join(' ') || '—',
    },
  ]
})

function formatInt(n: number) {
  return new Intl.NumberFormat('fr-FR').format(n)
}

function formatDate(value?: string | null) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function phoneDigits(value?: string | null) {
  return (value || '').replace(/\D/g, '')
}

function telHref(value?: string | null) {
  const digits = phoneDigits(value)
  return digits ? `tel:${digits}` : '#'
}

function badgeClass(statut: string) {
  switch (statut) {
    case 'EN_ATTENTE':
      return 'bg-[#FFF3DC] text-[#9A6200]'
    case 'ACCEPTEE':
      return 'bg-[#E4F0FF] text-[#1F5FBF]'
    case 'EN_COURS':
      return 'bg-[#E8EAFF] text-[#3B46C4]'
    case 'TERMINEE':
      return 'bg-[#E7F7EE] text-[#127A45]'
    case 'PAYEE':
      return 'bg-[#020B51]/10 text-[#020B51]'
    case 'REFUSEE':
      return 'bg-[#FFF1F1] text-rose-600'
    case 'ANNULEE':
      return 'bg-[#EEF0F4] text-[#5B6180]'
    default:
      return 'bg-[#EEF0F4] text-[#5B6180]'
  }
}

function dotClass(statut: string) {
  switch (statut) {
    case 'EN_ATTENTE':
      return 'bg-[#F5A524]'
    case 'ACCEPTEE':
      return 'bg-[#2F80ED]'
    case 'EN_COURS':
      return 'bg-[#5B63E6]'
    case 'TERMINEE':
      return 'bg-[#22A35A]'
    case 'PAYEE':
      return 'bg-[#020B51]'
    case 'REFUSEE':
      return 'bg-rose-500'
    default:
      return 'bg-[#8B8EA3]'
  }
}

function unwrapDetail(response: unknown): Detail | null {
  if (!response || typeof response !== 'object') return null
  const r = response as { data?: Detail } & Detail
  return r.data ?? r
}

async function load() {
  loading.value = true
  loadError.value = ''
  avatarFailed.value = false
  try {
    const res = await fetchAdminApi<unknown>(`/admin/demandes-mille-services/${prestationId.value}`)
    const next = unwrapDetail(res)
    if (!next?.id) throw new Error('introuvable')
    detail.value = next
  } catch {
    detail.value = null
    loadError.value = 'Chargement impossible.'
  } finally {
    loading.value = false
  }
}

watch(prestationId, () => {
  void load()
})

onMounted(() => {
  void load()
})
</script>
