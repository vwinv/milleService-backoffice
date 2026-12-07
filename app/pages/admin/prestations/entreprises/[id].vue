<template>
  <div class="space-y-5">
    <NuxtLink
      to="/admin/prestations/entreprises"
      class="inline-flex items-center gap-2 text-sm font-semibold text-[#020B51] hover:underline"
    >
      ← Retour aux prestations entreprises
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
            <i class="h-[7px] w-[7px] rounded-full bg-[#6B8CFF]" aria-hidden="true" />
            {{ demandeRef(detail.id) }}
          </span>
          <div class="mt-2.5 flex items-center gap-3">
            <span
              class="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-[16px] text-2xl"
              :class="prestationIconBg(detail.serviceType || detail.titre)"
            >
              {{ prestationEmoji(detail.serviceType || detail.titre) }}
            </span>
            <div class="min-w-0">
              <h1 class="text-[28px] font-bold leading-tight text-[#020B51] sm:text-[34px]">
                {{ detail.serviceType || detail.titre }}
              </h1>
              <p class="mt-1 text-sm text-[#5B6180]">
                {{ detail.entrepriseNom }}
                <template v-if="detail.siteNom"> · {{ detail.siteNom }}</template>
              </p>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span
            class="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold"
            :class="badgeClass(detail.statut)"
          >
            <i class="h-2 w-2 rounded-full" :class="dotClass(detail.statut)" aria-hidden="true" />
            {{ statutLabel(detail.statut) }}
          </span>
          <select
            class="rounded-full border border-[#E2E5EF] bg-white px-4 py-2.5 text-sm font-semibold text-[#020B51] outline-none focus:border-[#020B51] disabled:opacity-50"
            :value="detail.statut"
            :disabled="saving"
            @change="updateStatut(($event.target as HTMLSelectElement).value)"
          >
            <option value="EN_ATTENTE">En attente</option>
            <option value="EN_COURS">En cours</option>
            <option value="TERMINEE">Terminée</option>
            <option value="ANNULEE">Annulée</option>
          </select>
        </div>
      </div>

      <div class="grid gap-4 xl:grid-cols-[1.15fr_1fr_0.95fr]">
        <section class="admin-table-card p-5 sm:p-6">
          <h2 class="text-lg font-bold text-[#020B51]">Demande</h2>
          <dl class="mt-4 divide-y divide-[#EEF0F6] text-sm">
            <div v-for="row in demandeRows" :key="row.label" class="flex justify-between gap-4 py-3">
              <dt class="text-[#8B8EA3]">{{ row.label }}</dt>
              <dd class="max-w-[65%] text-right font-semibold text-[#020B51]">{{ row.value }}</dd>
            </div>
          </dl>

          <div v-if="detail.prestations?.length" class="mt-5">
            <p class="text-sm font-bold text-[#020B51]">Prestations demandées</p>
            <ul class="mt-3 space-y-2">
              <li
                v-for="(p, i) in detail.prestations"
                :key="`${p}-${i}`"
                class="flex items-center gap-2 rounded-[14px] bg-[#F7F8FC] px-3.5 py-2.5 text-sm font-semibold text-[#020B51]"
              >
                <span class="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-[11px] text-[#5B6180]">
                  {{ i + 1 }}
                </span>
                {{ p }}
              </li>
            </ul>
          </div>

          <div v-if="detail.instructions" class="mt-5">
            <p class="text-sm font-bold text-[#020B51]">Instructions</p>
            <p class="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#5B6180]">
              {{ detail.instructions }}
            </p>
          </div>
        </section>

        <section class="admin-table-card p-5 sm:p-6">
          <h2 class="text-lg font-bold text-[#020B51]">Site &amp; entreprise</h2>
          <dl class="mt-4 divide-y divide-[#EEF0F6] text-sm">
            <div v-for="row in siteRows" :key="row.label" class="flex justify-between gap-4 py-3">
              <dt class="text-[#8B8EA3]">{{ row.label }}</dt>
              <dd class="max-w-[65%] text-right font-semibold text-[#020B51]">{{ row.value }}</dd>
            </div>
          </dl>
          <div class="mt-5 flex flex-wrap gap-2">
            <NuxtLink
              v-if="detail.entrepriseId"
              :to="`/admin/clients/entreprises/${detail.entrepriseId}`"
              class="inline-flex items-center gap-2 rounded-full border border-[#020B51] bg-white px-4 py-2.5 text-sm font-semibold text-[#020B51]"
            >
              Voir l’entreprise
            </NuxtLink>
          </div>
        </section>

        <div class="space-y-4">
          <section class="rounded-[24px] bg-[#020B51] p-5 text-white sm:p-6">
            <p class="text-sm font-semibold text-[#C9CFF0]">Affectation</p>
            <div class="mt-4 space-y-4">
              <label class="block">
                <span class="mb-1.5 block text-xs font-semibold text-[#C9CFF0]">Superviseur</span>
                <select
                  v-model="superviseurIdDraft"
                  class="h-11 w-full rounded-[14px] border border-white/15 bg-white/10 px-3.5 text-sm text-white outline-none focus:border-[#FFC000]"
                >
                  <option value="" class="text-[#020B51]">À affecter</option>
                  <option
                    v-for="s in superviseurOptions"
                    :key="s.id"
                    :value="s.id"
                    class="text-[#020B51]"
                  >
                    {{ s.displayName }}
                  </option>
                </select>
              </label>
              <label class="block">
                <span class="mb-1.5 block text-xs font-semibold text-[#C9CFF0]">Prestataire (salarié MS)</span>
                <select
                  v-model="prestataireInterneIdDraft"
                  class="h-11 w-full rounded-[14px] border border-white/15 bg-white/10 px-3.5 text-sm text-white outline-none focus:border-[#FFC000]"
                >
                  <option value="" class="text-[#020B51]">À affecter</option>
                  <option
                    v-for="p in prestataireOptions"
                    :key="p.id"
                    :value="p.id"
                    class="text-[#020B51]"
                  >
                    {{ p.displayName }}{{ p.metier ? ` · ${p.metier}` : '' }}
                  </option>
                </select>
              </label>
              <button
                type="button"
                class="w-full rounded-full bg-[#FFC000] px-4 py-2.5 text-sm font-semibold text-[#020B51] disabled:opacity-50"
                :disabled="saving || !affectationDirty"
                @click="saveAffectation"
              >
                Enregistrer l’affectation
              </button>
            </div>
          </section>

          <section class="admin-table-card p-5 sm:p-6">
            <h2 class="text-lg font-bold text-[#020B51]">Suivi</h2>
            <dl class="mt-4 space-y-3 text-sm">
              <div class="flex justify-between gap-3">
                <dt class="text-[#8B8EA3]">Créée le</dt>
                <dd class="font-semibold text-[#020B51]">{{ formatDate(detail.createdAt) }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-[#8B8EA3]">Mise à jour</dt>
                <dd class="font-semibold text-[#020B51]">{{ formatDate(detail.updatedAt) }}</dd>
              </div>
              <div class="flex justify-between gap-3 border-t border-[#EEF0F6] pt-3">
                <dt class="text-[#8B8EA3]">Date souhaitée</dt>
                <dd class="font-semibold text-[#020B51]">{{ detail.dateSouhaitee || '—' }}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { fetchAdminApi } = useAdminFetch()

useHead({ title: 'Détail prestation entreprise' })

type Detail = {
  id: string
  titre: string
  description?: string
  serviceType: string
  prestations: string[]
  prestationsCount?: number
  dateSouhaitee?: string | null
  instructions?: string
  statut: string
  siteId: string | null
  siteNom: string | null
  siteAdresse?: string
  siteContact?: string
  siteTelephone?: string
  siteAcces?: string
  superviseurId?: string | null
  superviseurNom?: string | null
  prestataireId?: string | null
  prestataireInterneId?: string | null
  prestataireNom?: string | null
  createdAt: string
  updatedAt: string
  entrepriseId: string
  entrepriseNom: string
}

type SuperviseurOption = { id: string; displayName: string; actif?: boolean }
type PrestataireOption = { id: string; displayName: string; metier?: string | null; actif?: boolean }

const detail = ref<Detail | null>(null)
const loading = ref(true)
const loadError = ref('')
const saving = ref(false)
const superviseurIdDraft = ref('')
const prestataireInterneIdDraft = ref('')
const superviseurOptions = ref<SuperviseurOption[]>([])
const prestataireOptions = ref<PrestataireOption[]>([])

const demandeId = computed(() => String(route.params.id || ''))

const affectationDirty = computed(() => {
  if (!detail.value) return false
  return (
    superviseurIdDraft.value !== (detail.value.superviseurId || '') ||
    prestataireInterneIdDraft.value !== (detail.value.prestataireInterneId || '')
  )
})

const demandeRows = computed(() => {
  if (!detail.value) return []
  return [
    { label: 'Référence', value: demandeRef(detail.value.id) },
    { label: 'Titre', value: detail.value.titre || '—' },
    { label: 'Type', value: detail.value.serviceType || '—' },
    {
      label: 'Nb. prestations',
      value: String(detail.value.prestationsCount ?? detail.value.prestations?.length ?? 0),
    },
  ]
})

const siteRows = computed(() => {
  if (!detail.value) return []
  return [
    { label: 'Entreprise', value: detail.value.entrepriseNom || '—' },
    { label: 'Site', value: detail.value.siteNom || '—' },
    { label: 'Adresse', value: detail.value.siteAdresse || '—' },
    { label: 'Contact', value: detail.value.siteContact || '—' },
    { label: 'Téléphone', value: detail.value.siteTelephone || '—' },
    { label: 'Accès', value: detail.value.siteAcces || '—' },
  ]
})

function demandeRef(id: string) {
  const tail = id.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase() || '0000'
  return `DEM-${tail}`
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

function statutLabel(statut: string) {
  switch (statut) {
    case 'EN_ATTENTE':
      return 'En attente'
    case 'EN_COURS':
      return 'En cours'
    case 'TERMINEE':
      return 'Terminée'
    case 'ANNULEE':
      return 'Annulée'
    default:
      return statut
  }
}

function badgeClass(statut: string) {
  switch (statut) {
    case 'EN_ATTENTE':
      return 'bg-[#FFF3DC] text-[#9A6200]'
    case 'EN_COURS':
      return 'bg-[#E8EAFF] text-[#3B46C4]'
    case 'TERMINEE':
      return 'bg-[#E7F7EE] text-[#127A45]'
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
    case 'EN_COURS':
      return 'bg-[#5B63E6]'
    case 'TERMINEE':
      return 'bg-[#22A35A]'
    default:
      return 'bg-[#8B8EA3]'
  }
}

function prestationEmoji(label: string) {
  const s = label.toLowerCase()
  if (s.includes('vidéo') || s.includes('video') || s.includes('surveill')) return '📷'
  if (s.includes('jardin')) return '🌿'
  if (s.includes('ménage') || s.includes('menage') || s.includes('nettoyage')) return '🧴'
  if (s.includes('plomb')) return '🔧'
  if (s.includes('électric') || s.includes('electric')) return '💡'
  if (s.includes('sécur') || s.includes('secur')) return '🛡️'
  if (s.includes('clim')) return '❄️'
  return '🧰'
}

function prestationIconBg(label: string) {
  const s = label.toLowerCase()
  if (s.includes('vidéo') || s.includes('video') || s.includes('surveill')) return 'bg-[#EEF2FF]'
  if (s.includes('ménage') || s.includes('menage') || s.includes('nettoyage')) return 'bg-[#FFF4E5]'
  if (s.includes('plomb')) return 'bg-[#E8F4FF]'
  if (s.includes('électric') || s.includes('electric')) return 'bg-[#FFF8E0]'
  return 'bg-[#F3F5FC]'
}

function unwrapDetail(response: unknown): Detail | null {
  if (!response || typeof response !== 'object') return null
  const r = response as { data?: Detail } & Detail
  return r.data ?? r
}

function unwrapList<T>(response: unknown): T[] {
  if (!response || typeof response !== 'object') return []
  const record = response as Record<string, unknown>
  const inner = record.data
  const payload =
    inner && typeof inner === 'object' && !Array.isArray(inner)
      ? (inner as Record<string, unknown>)
      : record
  return Array.isArray(payload.items) ? (payload.items as T[]) : []
}

async function loadAffectationOptions() {
  try {
    const [supRes, prestRes] = await Promise.all([
      fetchAdminApi<unknown>('/admin/superviseurs'),
      fetchAdminApi<unknown>('/admin/prestataires-internes'),
    ])
    superviseurOptions.value = unwrapList<SuperviseurOption>(supRes).filter(
      (s) => s.actif !== false,
    )
    prestataireOptions.value = unwrapList<PrestataireOption>(prestRes).filter(
      (p) => p.actif !== false,
    )
  } catch {
    superviseurOptions.value = []
    prestataireOptions.value = []
  }
}

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    const [res] = await Promise.all([
      fetchAdminApi<unknown>(`/admin/entreprises-demandes/${demandeId.value}`),
      loadAffectationOptions(),
    ])
    const next = unwrapDetail(res)
    if (!next?.id) throw new Error('introuvable')
    detail.value = next
    superviseurIdDraft.value = next.superviseurId || ''
    prestataireInterneIdDraft.value = next.prestataireInterneId || ''
  } catch {
    detail.value = null
    loadError.value = 'Chargement impossible.'
  } finally {
    loading.value = false
  }
}

async function updateStatut(statut: string) {
  if (!detail.value || detail.value.statut === statut) return
  saving.value = true
  loadError.value = ''
  try {
    const updated = await fetchAdminApi<unknown>(
      `/admin/entreprises-demandes/${detail.value.id}`,
      { body: { statut } },
      'PATCH',
    )
    const next = unwrapDetail(updated)
    if (next) detail.value = { ...detail.value, ...next }
  } catch {
    loadError.value = 'Mise à jour du statut impossible.'
  } finally {
    saving.value = false
  }
}

async function saveAffectation() {
  if (!detail.value || !affectationDirty.value) return
  saving.value = true
  loadError.value = ''
  try {
    const updated = await fetchAdminApi<unknown>(
      `/admin/entreprises-demandes/${detail.value.id}`,
      {
        body: {
          superviseurId: superviseurIdDraft.value || null,
          prestataireInterneId: prestataireInterneIdDraft.value || null,
        },
      },
      'PATCH',
    )
    const next = unwrapDetail(updated)
    if (next) {
      detail.value = { ...detail.value, ...next }
      superviseurIdDraft.value = next.superviseurId || ''
      prestataireInterneIdDraft.value = next.prestataireInterneId || ''
    }
  } catch {
    loadError.value = 'Affectation impossible.'
  } finally {
    saving.value = false
  }
}

watch(demandeId, () => {
  void load()
})

onMounted(() => {
  void load()
})
</script>
