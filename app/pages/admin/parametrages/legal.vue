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
        Identité légale Mille Services utilisée dans les contrats de souscription entreprise.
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

    <section v-else class="admin-table-card p-5 sm:p-6">
      <h2 class="text-lg font-bold text-[#020B51]">Mille Services — informations légales</h2>
      <p class="mt-1 text-sm text-[#5B6180]">
        Ces informations alimentent automatiquement les contrats. NINEA et RCCM sont obligatoires.
      </p>

      <div class="mt-5 grid gap-3 sm:grid-cols-2">
        <label class="block text-xs font-semibold text-[#8B8EA3] sm:col-span-2">
          Siège social
          <input
            v-model="form.siege"
            type="text"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-medium text-[#020B51] outline-none focus:border-[#020B51]"
            placeholder="Dakar, République du Sénégal"
          >
        </label>
        <label class="block text-xs font-semibold text-[#8B8EA3]">
          NINEA
          <input
            v-model="form.ninea"
            type="text"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-medium text-[#020B51] outline-none focus:border-[#020B51]"
            placeholder="Numéro NINEA"
          >
        </label>
        <label class="block text-xs font-semibold text-[#8B8EA3]">
          RCCM
          <input
            v-model="form.rccm"
            type="text"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-medium text-[#020B51] outline-none focus:border-[#020B51]"
            placeholder="Numéro RCCM"
          >
        </label>
        <label class="block text-xs font-semibold text-[#8B8EA3]">
          Représentant
          <input
            v-model="form.representant"
            type="text"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-medium text-[#020B51] outline-none focus:border-[#020B51]"
            placeholder="Nom du signataire"
          >
        </label>
        <label class="block text-xs font-semibold text-[#8B8EA3]">
          Fonction
          <input
            v-model="form.fonction"
            type="text"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-medium text-[#020B51] outline-none focus:border-[#020B51]"
            placeholder="Représentant légal"
          >
        </label>
      </div>

      <div class="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          class="rounded-full bg-[#020B51] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          :disabled="saving || !dirty"
          @click="save"
        >
          {{ saving ? 'Enregistrement…' : 'Enregistrer' }}
        </button>
        <p v-if="form.updatedAt" class="text-xs text-[#8B8EA3]">
          Dernière mise à jour · {{ formatDate(form.updatedAt) }}
        </p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Paramétrages — Légal Mille Services' })

const { fetchAdminApi } = useAdminFetch()

type LegalForm = {
  siege: string
  rccm: string
  ninea: string
  representant: string
  fonction: string
  updatedAt: string | null
}

const loading = ref(true)
const saving = ref(false)
const errorMsg = ref('')
const successMsg = ref('')
const saved = ref<LegalForm | null>(null)
const form = reactive<LegalForm>({
  siege: '',
  rccm: '',
  ninea: '',
  representant: '',
  fonction: '',
  updatedAt: null,
})

const dirty = computed(() => {
  if (!saved.value) return true
  return (
    form.siege !== saved.value.siege ||
    form.rccm !== saved.value.rccm ||
    form.ninea !== saved.value.ninea ||
    form.representant !== saved.value.representant ||
    form.fonction !== saved.value.fonction
  )
})

function apply(data: Partial<LegalForm>) {
  form.siege = String(data.siege || '')
  form.rccm = String(data.rccm || '')
  form.ninea = String(data.ninea || '')
  form.representant = String(data.representant || '')
  form.fonction = String(data.fonction || '')
  form.updatedAt = data.updatedAt || null
  saved.value = {
    siege: form.siege,
    rccm: form.rccm,
    ninea: form.ninea,
    representant: form.representant,
    fonction: form.fonction,
    updatedAt: form.updatedAt,
  }
}

function formatDate(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('fr-FR')
}

async function load() {
  loading.value = true
  errorMsg.value = ''
  try {
    const data = await fetchAdminApi<LegalForm>('/admin/legal-settings')
    apply(data || {})
  } catch (e) {
    errorMsg.value =
      (e as { message?: string })?.message ||
      'Impossible de charger les paramètres légaux.'
  } finally {
    loading.value = false
  }
}

async function save() {
  saving.value = true
  errorMsg.value = ''
  successMsg.value = ''
  try {
    const data = await fetchAdminApi<LegalForm>(
      '/admin/legal-settings',
      {
        body: {
          siege: form.siege,
          rccm: form.rccm,
          ninea: form.ninea,
          representant: form.representant,
          fonction: form.fonction,
        },
      },
      'PATCH',
    )
    apply(data || form)
    successMsg.value = 'Paramètres légaux enregistrés.'
  } catch (e) {
    errorMsg.value =
      (e as { message?: string })?.message ||
      'Impossible d’enregistrer les paramètres.'
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  void load()
})
</script>
