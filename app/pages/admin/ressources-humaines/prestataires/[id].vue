<template>
  <div class="space-y-5">
    <NuxtLink
      to="/admin/ressources-humaines"
      class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3448C5] hover:underline"
    >
      ← Équipe terrain
    </NuxtLink>

    <div v-if="errorMsg" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
      {{ errorMsg }}
    </div>

    <div v-if="loading" class="admin-table-card p-8 text-sm text-[#8B8EA3]">Chargement…</div>

    <template v-else-if="row">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div class="flex items-center gap-4">
          <div
            class="flex h-16 w-16 items-center justify-center rounded-full bg-[#FFE6C7] text-lg font-bold text-[#020B51]"
          >
            {{ initials(row.displayName) }}
          </div>
          <div>
            <span
              class="inline-flex items-center gap-2 rounded-full border border-[#DDE3FF] bg-white px-3.5 py-[7px] text-[12px] font-semibold text-[#3448C5]"
            >
              <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
              Prestataire salarié
            </span>
            <h1 class="mt-2 text-[28px] font-bold text-[#020B51]">{{ row.displayName }}</h1>
            <p class="text-sm text-[#5B6180]">Prestations entreprise uniquement · sans wallet</p>
          </div>
        </div>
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
      </div>

      <section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-[22px] border border-[#E8EBF5] bg-white p-5">
          <p class="text-xs font-semibold uppercase tracking-wide text-[#8B8EA3]">Téléphone</p>
          <p class="mt-2 text-lg font-semibold text-[#020B51]">{{ row.telephone || '—' }}</p>
        </div>
        <div class="rounded-[22px] border border-[#E8EBF5] bg-white p-5">
          <p class="text-xs font-semibold uppercase tracking-wide text-[#8B8EA3]">Métier</p>
          <p class="mt-2 text-lg font-semibold text-[#020B51]">{{ row.metier || '—' }}</p>
        </div>
        <div class="rounded-[22px] border border-[#E8EBF5] bg-white p-5">
          <p class="text-xs font-semibold uppercase tracking-wide text-[#8B8EA3]">Affectées</p>
          <p class="mt-2 text-lg font-semibold text-[#020B51]">{{ formatInt(row.affectees) }}</p>
        </div>
        <div class="rounded-[22px] border border-[#E8EBF5] bg-white p-5">
          <p class="text-xs font-semibold uppercase tracking-wide text-[#8B8EA3]">En cours</p>
          <p class="mt-2 text-lg font-semibold text-[#020B51]">{{ formatInt(row.enCours) }}</p>
        </div>
      </section>

      <div class="grid gap-4 xl:grid-cols-2">
        <section class="admin-table-card p-5 sm:p-6">
          <h2 class="mb-4 text-lg font-semibold text-[#020B51]">Modifier</h2>
          <form class="grid gap-3" @submit.prevent="save">
            <label class="text-sm font-semibold text-[#020B51]">
              Nom
              <input
                v-model="form.displayName"
                type="text"
                required
                class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
              >
            </label>
            <label class="text-sm font-semibold text-[#020B51]">
              Téléphone
              <input
                v-model="form.telephone"
                type="tel"
                class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
              >
            </label>
            <label class="text-sm font-semibold text-[#020B51]">
              Métier
              <select
                v-model="form.serviceId"
                class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] bg-white px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
              >
                <option value="">—</option>
                <option v-for="s in metiers" :key="s.id" :value="s.id">{{ s.libelle }}</option>
              </select>
            </label>
            <label class="text-sm font-semibold text-[#020B51]">
              Quartier
              <input
                v-model="form.quartier"
                type="text"
                class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
              >
            </label>
            <label class="inline-flex items-center gap-2 text-sm font-semibold text-[#020B51]">
              <input v-model="form.actif" type="checkbox" class="rounded border-slate-300">
              Actif
            </label>
            <p v-if="saveError" class="text-sm text-rose-600">{{ saveError }}</p>
            <p v-if="saveOk" class="text-sm text-emerald-600">Enregistré.</p>
            <div class="flex flex-wrap gap-2 pt-1">
              <button
                type="submit"
                class="rounded-full bg-[#020B51] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                :disabled="saving"
              >
                {{ saving ? '…' : 'Enregistrer' }}
              </button>
              <button
                type="button"
                class="rounded-full border border-rose-200 px-5 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                :disabled="deleting"
                @click="remove"
              >
                {{ deleting ? '…' : 'Supprimer' }}
              </button>
            </div>
          </form>
        </section>

        <AdminRhContratCard
          kind="PRESTATAIRE_INTERNE"
          :id="row.id"
          :model="row"
          @updated="onContratUpdated"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Prestataire salarié' })

type Row = {
  id: string
  displayName: string
  telephone: string | null
  serviceId: string | null
  metier: string | null
  quartier: string | null
  actif: boolean
  statut: string
  affectees: number
  enCours: number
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

const route = useRoute()
const router = useRouter()
const { fetchAdminApi } = useAdminFetch()

const id = computed(() => String(route.params.id || ''))
const loading = ref(true)
const errorMsg = ref('')
const row = ref<Row | null>(null)
const metiers = ref<{ id: string; libelle: string }[]>([])
const saving = ref(false)
const deleting = ref(false)
const saveError = ref('')
const saveOk = ref(false)

const form = reactive({
  displayName: '',
  telephone: '',
  serviceId: '',
  quartier: '',
  actif: true,
})

function initials(name: string) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase()
}

function formatInt(n: number) {
  return new Intl.NumberFormat('fr-FR').format(n || 0)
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

function fillForm(data: Row) {
  form.displayName = data.displayName
  form.telephone = data.telephone || ''
  form.serviceId = data.serviceId || ''
  form.quartier = data.quartier || ''
  form.actif = data.actif
}

async function loadMetiers() {
  try {
    const response = await fetchAdminApi<unknown>('/admin/services')
    const payload = unwrap(response)
    const items = Array.isArray(payload.items) ? payload.items : []
    metiers.value = items
      .map((raw) => {
        const s = raw as { id?: string; libelle?: string; actif?: boolean }
        return { id: String(s.id || ''), libelle: String(s.libelle || ''), actif: s.actif !== false }
      })
      .filter((s) => s.id && s.libelle && s.actif)
      .map(({ id: mid, libelle }) => ({ id: mid, libelle }))
  } catch {
    metiers.value = []
  }
}

async function load() {
  loading.value = true
  errorMsg.value = ''
  try {
    const [response] = await Promise.all([
      fetchAdminApi<unknown>(`/admin/prestataires-internes/${id.value}`),
      loadMetiers(),
    ])
    const data = unwrap(response) as unknown as Row
    row.value = data
    fillForm(data)
  } catch {
    errorMsg.value = 'Prestataire introuvable.'
    row.value = null
  } finally {
    loading.value = false
  }
}

async function save() {
  saving.value = true
  saveError.value = ''
  saveOk.value = false
  try {
    const response = await fetchAdminApi(
      `/admin/prestataires-internes/${id.value}`,
      {
        body: {
          displayName: form.displayName.trim(),
          telephone: form.telephone.trim() || null,
          serviceId: form.serviceId || null,
          quartier: form.quartier.trim() || null,
          actif: form.actif,
        },
      },
      'PATCH',
    )
    const data = unwrap(response) as unknown as Row
    row.value = data
    fillForm(data)
    saveOk.value = true
  } catch {
    saveError.value = 'Enregistrement impossible.'
  } finally {
    saving.value = false
  }
}

async function remove() {
  if (!confirm('Supprimer ce prestataire salarié ?')) return
  deleting.value = true
  try {
    await fetchAdminApi(`/admin/prestataires-internes/${id.value}`, {}, 'DELETE')
    await router.replace('/admin/ressources-humaines')
  } catch {
    saveError.value = 'Suppression impossible.'
  } finally {
    deleting.value = false
  }
}

function onContratUpdated(payload: Partial<Row>) {
  if (!row.value) return
  row.value = { ...row.value, ...payload }
}

onMounted(() => {
  void load()
})
</script>
