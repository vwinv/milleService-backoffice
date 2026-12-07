<template>
      <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <span
          class="inline-flex items-center gap-2 rounded-full border border-[#DDE3FF] bg-white px-3.5 py-[7px] text-[13px] font-semibold text-[#3448C5] shadow-[0_4px_14px_rgba(2,11,81,.06)]"
        >
          <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
          Mon entreprise
        </span>
        <h1 class="mt-2.5 text-[32px] font-bold leading-[1.15] text-[#020B51]">
          Mes <span class="rounded-[14px] bg-[#4A7DF2] px-[0.22em] text-white">sites</span>
        </h1>
      </div>
      <button
        type="button"
        class="inline-flex h-12 items-center gap-2 rounded-full bg-[#020B51] px-[22px] text-sm font-semibold text-white"
        @click="toggleForm"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6">
          <path stroke-linecap="round" d="M12 5v14M5 12h14" />
        </svg>
        Ajouter un site
      </button>
    </div>

    <form
      v-if="showForm"
      class="mb-3.5 rounded-[28px] border border-[#E8EBF5] bg-white p-[22px]"
      @submit.prevent="saveSite"
    >
      <b class="text-base">{{ editingId ? 'Modifier le site' : 'Nouveau site' }}</b>

      <div class="mt-1.5 grid gap-x-3 gap-y-1 sm:grid-cols-2">
        <label class="block">
          <span class="mb-1.5 mt-2 block text-[13px] font-semibold text-[#020B51]">Nom du site</span>
          <input
            v-model="siteForm.nom"
            required
            class="h-[50px] w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
            placeholder="Ex : Agence · Saint-Louis"
          >
        </label>
        <label class="block">
          <span class="mb-1.5 mt-2 block text-[13px] font-semibold text-[#020B51]">Adresse</span>
          <input
            v-model="siteForm.adresse"
            class="h-[50px] w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
            placeholder="Rue, quartier, ville"
          >
        </label>
        <label class="block">
          <span class="mb-1.5 mt-2 block text-[13px] font-semibold text-[#020B51]">Contact sur place</span>
          <input
            v-model="siteForm.contact"
            class="h-[50px] w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
            placeholder="Prénom et nom"
          >
        </label>
        <label class="block">
          <span class="mb-1.5 mt-2 block text-[13px] font-semibold text-[#020B51]">Téléphone</span>
          <input
            v-model="siteForm.telephone"
            class="h-[50px] w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
            placeholder="+221 77 000 00 00"
          >
        </label>
        <label class="col-span-full block">
          <span class="mb-1.5 mt-2 block text-[13px] font-semibold text-[#020B51]">Accès (étage, code, horaires)</span>
          <input
            v-model="siteForm.acces"
            class="h-[50px] w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
            placeholder="Ex : 2e étage, badge à l’accueil"
          >
        </label>
      </div>

      <p v-if="formError" class="mt-3 text-sm font-semibold text-[#B42318]">{{ formError }}</p>

      <div class="mt-4 flex flex-wrap gap-2.5">
        <button
          type="submit"
          class="inline-flex h-11 items-center rounded-full bg-[#020B51] px-5 text-sm font-semibold text-white disabled:opacity-60"
          :disabled="saving"
        >
          {{ saving ? 'Enregistrement…' : editingId ? 'Enregistrer les modifications' : 'Enregistrer le site' }}
        </button>
        <button
          type="button"
          class="inline-flex h-11 items-center rounded-full border-[1.5px] border-[#020B51] px-5 text-sm font-semibold"
          @click="closeForm"
        >
          Annuler
        </button>
      </div>
    </form>

    <div
      v-if="loading"
      class="rounded-[28px] border border-[#E8EBF5] bg-white"
    >
      <EspaceEntrepriseLoader
        title="Chargement des sites…"
        subtitle="Récupération de vos adresses"
      />
    </div>

    <div
      v-else-if="!sites.length && !showForm"
      class="rounded-[28px] border border-[#E8EBF5] bg-white px-10 py-10 text-center"
    >
      <b class="text-base">Aucun site</b>
      <p class="mt-1.5 text-sm text-[#5B6180]">
        Ajoutez un site pour y faire intervenir nos prestataires.
      </p>
    </div>

    <div v-else class="grid gap-3.5 md:grid-cols-2">
      <article
        v-for="(site, idx) in sites"
        :key="site.id"
        class="flex gap-4 rounded-[28px] border border-[#E8EBF5] bg-white p-[22px]"
      >
        <span
          class="inline-flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[16px]"
          :style="{
            background: idx % 2 ? '#4A7DF2' : '#FFC000',
            color: idx % 2 ? '#fff' : '#020B51',
          }"
          v-html="buildIcon"
        />
        <div class="min-w-0 flex-1">
          <b class="block text-[17px]">{{ site.nom }}</b>
          <span class="mt-0.5 block text-[13px] text-[#5B6180]">
            {{ site.adresse || 'Adresse à compléter' }}
          </span>
          <span v-if="site.acces" class="mt-0.5 block text-xs text-[#5B6180]">
            Accès : {{ site.acces }}
          </span>

          <div class="mt-3.5 flex gap-[22px] text-[13px]">
            <span>
              <span class="block text-[#5B6180]">Contact</span>
              <b>{{ site.contact || '—' }}</b>
            </span>
            <span>
              <span class="block text-[#5B6180]">Téléphone</span>
              <b>{{ site.telephone || '—' }}</b>
            </span>
          </div>

          <div class="mt-3.5 flex flex-wrap gap-2">
            <NuxtLink
              :to="`/espace-entreprise/${slug}/nouvelle?site=${site.id}`"
              class="inline-flex h-[42px] items-center rounded-full border-[1.5px] border-[#020B51] px-4 text-[13px] font-semibold"
            >
              Nouvelle demande ici
            </NuxtLink>
            <button
              type="button"
              class="inline-flex h-[42px] w-[42px] items-center justify-center rounded-full border-[1.5px] border-[#D5D9E8] bg-white"
              aria-label="Modifier le site"
              @click="editSite(site)"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />
              </svg>
            </button>
            <button
              type="button"
              class="inline-flex h-[42px] w-[42px] items-center justify-center rounded-full border-[1.5px] border-[#F3C5C5] bg-[#FDE8E8] text-[#B42318]"
              aria-label="Supprimer le site"
              @click="removeSite(site)"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
              </svg>
            </button>
          </div>
        </div>
      </article>
    </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'espace-entreprise',
  pageTransition: false,
  layoutTransition: false,
})

const route = useRoute()
const slug = computed(() => String(route.params.slug || ''))
const { fetchEntreprisesApi } = useEntreprisesApi()
const {loadEspace} = useEntrepriseEspace()
const token = computed(() => getEntrepriseAccessToken())

type Site = {
  id: string
  nom: string
  adresse: string
  ville: string
  contact: string
  telephone: string
  acces: string
}

const sites = ref<Site[]>([])
const loading = ref(true)
const showForm = ref(false)
const editingId = ref<string | null>(null)
const saving = ref(false)
const formError = ref('')
const siteForm = reactive({
  nom: '',
  adresse: '',
  contact: '',
  telephone: '',
  acces: '',
})

const buildIcon = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"/></svg>`

function resetForm() {
  siteForm.nom = ''
  siteForm.adresse = ''
  siteForm.contact = ''
  siteForm.telephone = ''
  siteForm.acces = ''
  editingId.value = null
  formError.value = ''
}

function toggleForm() {
  if (showForm.value && !editingId.value) {
    showForm.value = false
    return
  }
  resetForm()
  showForm.value = true
}

function closeForm() {
  showForm.value = false
  resetForm()
}

function editSite(site: Site) {
  editingId.value = site.id
  siteForm.nom = site.nom
  siteForm.adresse = site.adresse
  siteForm.contact = site.contact
  siteForm.telephone = site.telephone
  siteForm.acces = site.acces
  showForm.value = true
  formError.value = ''
}

async function loadSites() {
  loading.value = true
  try {
    const res = await fetchEntreprisesApi<{ items: Site[] }>('/entreprises/sites', {
      token: token.value,
    })
    sites.value = res.items
  } finally {
    loading.value = false
  }
}

async function saveSite() {
  formError.value = ''
  if (!siteForm.nom.trim()) {
    formError.value = 'Indiquez le nom du site.'
    return
  }
  saving.value = true
  try {
    const body = {
      nom: siteForm.nom.trim(),
      adresse: siteForm.adresse.trim() || undefined,
      contact: siteForm.contact.trim() || undefined,
      telephone: siteForm.telephone.trim() || undefined,
      acces: siteForm.acces.trim() || undefined,
    }
    if (editingId.value) {
      const updated = await fetchEntreprisesApi<Site>(`/entreprises/sites/${editingId.value}`, {
        method: 'PATCH',
        token: token.value,
        body,
      })
      sites.value = sites.value.map((s) => (s.id === updated.id ? updated : s))
    } else {
      const created = await fetchEntreprisesApi<Site>('/entreprises/sites', {
        method: 'POST',
        token: token.value,
        body,
      })
      sites.value = [...sites.value, created]
    }
    await loadEspace(slug.value, { force: true })
    closeForm()
  } catch {
    formError.value = 'Impossible d’enregistrer le site.'
  } finally {
    saving.value = false
  }
}

async function removeSite(site: Site) {
  if (!confirm(`Supprimer le site « ${site.nom} » ?`)) return
  try {
    await fetchEntreprisesApi(`/entreprises/sites/${site.id}`, {
      method: 'DELETE',
      token: token.value,
    })
    sites.value = sites.value.filter((s) => s.id !== site.id)
    await loadEspace(slug.value, { force: true })
  } catch {
    formError.value = 'Impossible de supprimer le site.'
  }
}

onMounted(async () => {
  try {
    await loadSites()
  } catch {
    sites.value = []
  }
  if (route.query.add === '1') {
    showForm.value = true
  }
})

useSeoMeta({ title: 'Mes sites — Espace entreprise' })
</script>
