<template>
      <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <span
          class="inline-flex items-center gap-2 rounded-full border border-[#DDE3FF] bg-white px-3.5 py-[7px] text-[13px] font-semibold text-[#3448C5] shadow-[0_4px_14px_rgba(2,11,81,.06)]"
        >
          <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
          Gestion des demandes
        </span>
        <h1 class="mt-2.5 text-[32px] font-bold leading-[1.15] text-[#020B51]">
          Nouvelle <span class="rounded-[14px] bg-[#4A7DF2] px-[0.22em] text-white">demande</span>
        </h1>
      </div>
      <NuxtLink
        :to="`/espace-entreprise/${slug}/demandes`"
        class="inline-flex h-10 items-center rounded-full border-[1.5px] border-[#020B51] px-4 text-sm font-semibold"
      >
        Annuler
      </NuxtLink>
    </div>

    <EspaceEntrepriseLoader
      v-if="loadingSites"
      title="Chargement du formulaire…"
      subtitle="Récupération de vos sites"
    />

    <div
      v-else-if="!canCreateDemandes"
      class="rounded-[28px] border border-[#F5C2C0] bg-[#FDE8E8] p-8 text-center"
    >
      <b class="text-lg text-[#B42318]">Payer votre abonnement</b>
      <p class="mt-2 text-sm text-[#5B6180]">
        Payer votre abonnement pour commencer à utiliser nos services. Votre facture est disponible dans Facturation.
      </p>
      <NuxtLink
        :to="`/espace-entreprise/${slug}/facturation`"
        class="mt-5 inline-flex h-11 items-center rounded-full bg-[#B42318] px-5 text-sm font-semibold text-white"
      >
        Aller à la facturation
      </NuxtLink>
    </div>

    <div v-else class="grid items-start gap-4 xl:grid-cols-[1fr_320px]">
      <form class="min-w-0 space-y-3.5" @submit.prevent="create">
        <!-- 1. Type de prestation -->
        <section class="rounded-[28px] border border-[#E8EBF5] bg-white p-6">
          <div class="mb-4 flex items-center gap-3">
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#020B51] text-sm font-bold text-white">1</span>
            <b class="text-lg">Type de prestation</b>
          </div>

          <div class="relative mb-3.5">
            <svg
              class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5B6180]"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
            >
              <circle cx="11" cy="11" r="7" />
              <path stroke-linecap="round" d="M20 20l-3.5-3.5" />
            </svg>
            <input
              v-model="svcQ"
              type="search"
              placeholder="Rechercher parmi tous les métiers…"
              class="h-[50px] w-full rounded-[14px] border border-[#E2E5EF] bg-white pl-11 pr-4 text-sm outline-none focus:border-[#020B51]"
            >
          </div>

          <p v-if="loadingServices" class="mb-3 text-sm text-[#8B8EA3]">Chargement des métiers…</p>
          <p v-else-if="!catalogServices.length" class="mb-3 text-sm text-amber-700">
            Aucun métier professionnel disponible pour le moment.
          </p>

          <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
            <button
              v-for="s in shownServices"
              :key="s.id"
              type="button"
              class="flex flex-col items-center gap-1.5 rounded-[20px] px-1 pb-3 pt-3.5 text-center text-[12px] font-semibold leading-snug transition"
              :class="form.svcId === s.id
                ? 'border-2 border-[#020B51] bg-[#EEF2FF]'
                : 'border-2 border-[#EEF0F6] bg-[#F8F9FD] hover:border-[#D5D9E8]'"
              @click="selectSvc(s)"
            >
              <span
                v-if="s.icone"
                class="inline-flex h-[42px] w-[42px] items-center justify-center"
              >
                <img :src="s.icone" :alt="s.libelle" class="h-9 w-9 object-contain">
              </span>
              <span
                v-else
                class="inline-flex h-[42px] w-[42px] items-center justify-center"
                v-html="serviceIconHtml(s.libelle, 42)"
              />
              {{ s.libelle }}
            </button>
          </div>

          <template v-if="form.svcId">
            <b class="mt-5 block text-sm">Prestations souhaitées (facultatif)</b>
            <p v-if="loadingSpecs" class="mt-2 text-sm text-[#8B8EA3]">Chargement des prestations…</p>
            <div v-else-if="specsForSvc.length" class="mt-1.5">
              <button
                v-for="opt in specsForSvc"
                :key="opt"
                type="button"
                class="flex w-full items-center gap-3 border-0 border-b border-[#F1F2F7] bg-transparent py-3 text-left text-sm"
                @click="toggleOpt(opt)"
              >
                <span
                  class="inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[7px] border-2"
                  :class="form.opts[opt]
                    ? 'border-[#020B51] bg-[#020B51] text-white'
                    : 'border-[#C3C7D9] bg-white'"
                >
                  <svg v-if="form.opts[opt]" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <span class="flex-1">{{ opt }}</span>
              </button>
            </div>
            <p v-else class="mt-2 text-sm text-[#8B8EA3]">
              Aucune prestation catalogue pour ce métier.
            </p>
          </template>
        </section>

        <!-- 2. Site -->
        <section class="rounded-[28px] border border-[#E8EBF5] bg-white p-6">
          <div class="mb-4 flex items-center gap-3">
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#020B51] text-sm font-bold text-white">2</span>
            <b class="text-lg">Site d’intervention</b>
          </div>

          <div class="flex flex-wrap gap-2">
            <button
              v-for="m in siteModes"
              :key="m.key"
              type="button"
              class="h-[42px] rounded-full px-[18px] text-sm font-semibold"
              :class="form.siteMode === m.key
                ? 'border-[1.5px] border-[#020B51] bg-[#020B51] text-white'
                : 'border-[1.5px] border-[#E2E5EF] bg-white text-[#020B51]'"
              @click="form.siteMode = m.key"
            >
              {{ m.label }}
            </button>
          </div>

          <div v-if="form.siteMode === 'exist'" class="mt-3.5">
            <p v-if="!sites.length" class="rounded-[14px] bg-[#F5F7FE] px-4 py-3 text-sm text-[#5B6180]">
              Aucun site enregistré. Passez sur « Nouveau site ».
            </p>
            <div v-else class="grid gap-2.5 sm:grid-cols-2">
              <button
                v-for="site in sites"
                :key="site.id"
                type="button"
                class="flex items-start gap-3 rounded-[18px] border-2 p-3.5 text-left transition"
                :class="form.siteId === site.id
                  ? 'border-[#020B51] bg-[#EEF2FF]'
                  : 'border-[#EEF0F6] bg-white hover:border-[#D5D9E8]'"
                @click="form.siteId = site.id"
              >
                <span
                  class="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[12px]"
                  :style="{
                    background: form.siteId === site.id ? '#020B51' : '#EEF1FF',
                    color: form.siteId === site.id ? '#fff' : '#020B51',
                  }"
                  v-html="buildIcon"
                />
                <span>
                  <b class="block text-sm">{{ site.nom }}</b>
                  <span class="mt-0.5 block text-xs text-[#5B6180]">{{ site.adresse || site.ville || 'Adresse à compléter' }}</span>
                </span>
              </button>
            </div>
            <div
              v-if="selectedSite"
              class="mt-3 rounded-[14px] bg-[#F5F7FE] px-3.5 py-3 text-[13px]"
            >
              Contact sur place :
              <b>{{ selectedSite.contact || espace?.representant || '—' }}</b>
              <template v-if="selectedSite.telephone || espace?.telephone">
                · {{ selectedSite.telephone || espace?.telephone }}
              </template>
            </div>
          </div>

          <div v-else class="mt-1.5 grid gap-x-3 gap-y-1 sm:grid-cols-2">
            <label class="block">
              <span class="mb-1.5 mt-2 block text-[13px] font-semibold text-[#020B51]">Nom du site</span>
              <input
                v-model="form.ns.nom"
                class="h-[50px] w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
                placeholder="Ex : Agence · Saint-Louis"
              >
            </label>
            <label class="block">
              <span class="mb-1.5 mt-2 block text-[13px] font-semibold text-[#020B51]">Adresse</span>
              <input
                v-model="form.ns.adresse"
                class="h-[50px] w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
                placeholder="Rue, quartier, ville"
              >
            </label>
            <label class="block">
              <span class="mb-1.5 mt-2 block text-[13px] font-semibold text-[#020B51]">Contact sur place</span>
              <input
                v-model="form.ns.contact"
                class="h-[50px] w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
                placeholder="Prénom et nom"
              >
            </label>
            <label class="block">
              <span class="mb-1.5 mt-2 block text-[13px] font-semibold text-[#020B51]">Téléphone du contact</span>
              <input
                v-model="form.ns.tel"
                class="h-[50px] w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
                placeholder="+221 77 000 00 00"
              >
            </label>
            <label class="col-span-full block">
              <span class="mb-1.5 mt-2 block text-[13px] font-semibold text-[#020B51]">Accès (étage, code, horaires)</span>
              <input
                v-model="form.ns.acces"
                class="h-[50px] w-full rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
                placeholder="Ex : 2e étage, badge à l’accueil"
              >
            </label>
          </div>
        </section>

        <!-- 3. Date -->
        <section class="rounded-[28px] border border-[#E8EBF5] bg-white p-6">
          <div class="mb-4 flex items-center gap-3">
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#020B51] text-sm font-bold text-white">3</span>
            <b class="text-lg">Date ou période souhaitée</b>
          </div>

          <div class="flex flex-wrap gap-2">
            <button
              v-for="m in whenModes"
              :key="m.key"
              type="button"
              class="h-[42px] rounded-full px-[18px] text-sm font-semibold"
              :class="form.whenMode === m.key
                ? 'border-[1.5px] border-[#020B51] bg-[#020B51] text-white'
                : 'border-[1.5px] border-[#E2E5EF] bg-white text-[#020B51]'"
              @click="form.whenMode = m.key"
            >
              {{ m.label }}
            </button>
          </div>

          <div v-if="form.whenMode === 'date'" class="mt-1.5 flex flex-wrap items-end gap-3">
            <label>
              <span class="mb-1.5 mt-2 block text-[12px] font-semibold text-[#5B6180]">Date</span>
              <input
                v-model="form.date"
                type="date"
                class="h-[50px] w-[200px] rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
              >
            </label>
            <div>
              <span class="mb-1.5 mt-2 block text-[12px] font-semibold text-[#5B6180]">Créneau</span>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="slot in slots"
                  :key="slot"
                  type="button"
                  class="h-[42px] rounded-full px-[18px] text-sm font-semibold"
                  :class="form.slot === slot
                    ? 'border-[1.5px] border-[#020B51] bg-[#020B51] text-white'
                    : 'border-[1.5px] border-[#E2E5EF] bg-white text-[#020B51]'"
                  @click="form.slot = slot"
                >
                  {{ slot }}
                </button>
              </div>
            </div>
          </div>

          <div v-else-if="form.whenMode === 'period'" class="mt-1.5 flex flex-wrap gap-3">
            <label>
              <span class="mb-1.5 mt-2 block text-[12px] font-semibold text-[#5B6180]">Du</span>
              <input
                v-model="form.from"
                type="date"
                class="h-[50px] w-[200px] rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
              >
            </label>
            <label>
              <span class="mb-1.5 mt-2 block text-[12px] font-semibold text-[#5B6180]">Au</span>
              <input
                v-model="form.to"
                type="date"
                class="h-[50px] w-[200px] rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
              >
            </label>
          </div>

          <p v-else class="mt-3.5 text-sm text-[#5B6180]">
            Nous vous proposons le premier créneau disponible, en général sous 24 h avec
            {{ offerLabel }}.
          </p>
        </section>

        <!-- 4. Instructions -->
        <section class="rounded-[28px] border border-[#E8EBF5] bg-white p-6">
          <div class="mb-4 flex items-center gap-3">
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#020B51] text-sm font-bold text-white">4</span>
            <b class="text-lg">Instructions et pièces jointes</b>
          </div>

          <label class="block">
            <span class="mb-1.5 block text-[12px] font-semibold text-[#5B6180]">Instructions particulières (facultatif)</span>
            <textarea
              v-model="form.instr"
              rows="4"
              class="w-full resize-none rounded-[14px] border border-[#E2E5EF] px-3.5 py-3.5 text-sm outline-none focus:border-[#020B51]"
              placeholder="Accès, matériel, horaires, interlocuteur…"
            />
          </label>

          <span class="mb-1.5 mt-3.5 block text-[12px] font-semibold text-[#5B6180]">Documents ou photos (facultatif)</span>
          <label
            class="flex h-[76px] cursor-pointer items-center justify-center gap-2.5 rounded-[18px] border-2 border-dashed border-[#C9CFEA] text-sm font-semibold text-[#2149C4]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
              <path stroke-linecap="round" d="M12 5v14M5 12h14" />
            </svg>
            Ajouter des fichiers
            <span class="font-normal text-[#5B6180]">PDF, JPG, PNG</span>
            <input
              type="file"
              multiple
              accept="image/*,.pdf"
              class="hidden"
              @change="onFiles"
            >
          </label>

          <div v-if="form.files.length" class="mt-3 flex flex-wrap gap-2.5">
            <span
              v-for="(f, i) in form.files"
              :key="`${f.name}-${i}`"
              class="inline-flex items-center gap-2 rounded-[14px] bg-[#F5F7FE] py-1.5 pl-1.5 pr-2 text-[13px]"
            >
              <span class="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-white text-[#5B6180]">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" />
                  <path stroke-linecap="round" d="M14 3v5h5" />
                </svg>
              </span>
              {{ f.name }}
              <button
                type="button"
                class="inline-flex h-[26px] w-[26px] items-center justify-center rounded-full bg-white text-[#5B6180]"
                aria-label="Retirer"
                @click="form.files.splice(i, 1)"
              >
                ✕
              </button>
            </span>
          </div>
        </section>

        <p v-if="formError" class="text-sm font-semibold text-[#B42318]">{{ formError }}</p>
      </form>

      <!-- Récap sticky -->
      <aside class="rounded-[28px] border border-[#E8EBF5] bg-white p-[22px] xl:sticky xl:top-[90px]">
        <b class="text-[17px]">Récapitulatif</b>

        <div class="mt-3.5 flex items-center gap-3">
          <template v-if="form.svc">
            <span
              class="inline-flex h-[50px] w-[50px] items-center justify-center rounded-[16px] bg-[#F3F5FC]"
              v-html="serviceIconHtml(form.svc, 36)"
            />
            <b class="text-base">{{ form.svc }}</b>
          </template>
          <span v-else class="text-sm text-[#5B6180]">Choisissez un type de prestation</span>
        </div>

        <div
          v-for="row in recapRows"
          :key="row.label"
          class="flex justify-between gap-2.5 border-b border-[#F1F2F7] py-[11px] text-[13px]"
        >
          <span class="text-[#5B6180]">{{ row.label }}</span>
          <b class="text-right">{{ row.value }}</b>
        </div>

        <div class="mt-3.5 rounded-[18px] bg-[#F5F7FE] p-3.5">
          <div class="flex justify-between text-[13px]">
            <b>Prestations ce mois</b>
            <b>{{ quotaUsed }} / {{ quotaMax == null ? '∞' : quotaMax }}</b>
          </div>
          <span class="mt-2 block h-[10px] overflow-hidden rounded-[5px] bg-[#E6E9F4]">
            <span
              class="block h-full rounded-[5px]"
              :class="quotaBarClass"
              :style="{ width: `${quotaPct}%` }"
            />
          </span>
          <p class="mt-2 text-xs leading-relaxed text-[#5B6180]">
            {{ quotaHint }} Incluse dans votre {{ offerLabel }}, sans frais supplémentaires.
          </p>
        </div>

        <button
          type="button"
          class="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#020B51] text-sm font-semibold text-white disabled:opacity-60"
          :disabled="saving || !canSubmit"
          @click="create"
        >
          {{ saving ? 'Envoi…' : 'Envoyer la demande' }}
          <svg v-if="!saving" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </aside>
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
const {espace,loadEspace} = useEntrepriseEspace()
const token = computed(() => getEntrepriseAccessToken())

type CatalogService = {
  id: string
  libelle: string
  slug?: string
  icone?: string | null
}

type Site = {
  id: string
  nom: string
  adresse?: string
  ville?: string
  contact?: string
  telephone?: string
  acces?: string
}

const sites = ref<Site[]>([])
const catalogServices = ref<CatalogService[]>([])
const loadingSites = ref(true)
const loadingServices = ref(true)
const loadingSpecs = ref(false)
const specsForSvc = ref<string[]>([])
const svcQ = ref('')
const saving = ref(false)
const formError = ref('')

const form = reactive({
  svcId: '' as string,
  svc: '' as string,
  opts: {} as Record<string, boolean>,
  siteMode: 'exist' as 'exist' | 'new',
  siteId: '',
  ns: { nom: '', adresse: '', contact: '', tel: '', acces: '' },
  whenMode: 'date' as 'date' | 'period' | 'asap',
  date: '',
  slot: 'Matin',
  from: '',
  to: '',
  instr: '',
  files: [] as File[],
})

const siteModes = [
  { key: 'exist' as const, label: 'Un de mes sites' },
  { key: 'new' as const, label: 'Nouveau site' },
]
const whenModes = [
  { key: 'date' as const, label: 'Date précise' },
  { key: 'period' as const, label: 'Période' },
  { key: 'asap' as const, label: 'Dès que possible' },
]
const slots = ['Matin', 'Après-midi', 'Soir']

const buildIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"/></svg>`

function norm(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

const shownServices = computed(() => {
  const q = norm(svcQ.value.trim())
  const list = catalogServices.value
  if (!q) return list
  return list.filter((s) => norm(s.libelle).includes(q)).slice(0, 30)
})

async function selectSvc(s: CatalogService) {
  form.svcId = s.id
  form.svc = s.libelle
  form.opts = {}
  specsForSvc.value = []
  loadingSpecs.value = true
  try {
    const rows = await fetchEntreprisesApi<Array<{ id?: string; libelle?: string }>>(
      `/services/${encodeURIComponent(s.id)}/prestations`,
    )
    specsForSvc.value = (Array.isArray(rows) ? rows : [])
      .map((r) => String(r?.libelle || '').trim())
      .filter(Boolean)
  } catch {
    specsForSvc.value = []
  } finally {
    loadingSpecs.value = false
  }
}

async function loadCatalogServices() {
  loadingServices.value = true
  try {
    const rows = await fetchEntreprisesApi<CatalogService[]>(
      '/services?audience=professionnel',
    )
    catalogServices.value = Array.isArray(rows) ? rows : []
  } catch {
    catalogServices.value = []
  } finally {
    loadingServices.value = false
  }
}

function toggleOpt(opt: string) {
  form.opts[opt] = !form.opts[opt]
}

const selectedSite = computed(() => sites.value.find((s) => s.id === form.siteId) || null)

const selectedOpts = computed(() => Object.keys(form.opts).filter((k) => form.opts[k]))

function formatFrDate(iso: string) {
  if (!iso) return ''
  const d = new Date(`${iso}T12:00:00`)
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

const whenLabel = computed(() => {
  if (form.whenMode === 'asap') return 'Dès que possible'
  if (form.whenMode === 'period') {
    if (form.from && form.to) return `Du ${formatFrDate(form.from)} au ${formatFrDate(form.to)}`
    return 'Période à préciser'
  }
  if (form.date) return `${formatFrDate(form.date)} · ${form.slot}`
  return `Date à préciser · ${form.slot}`
})

const siteLabel = computed(() => {
  if (form.siteMode === 'exist') return selectedSite.value?.nom || '—'
  return form.ns.nom.trim() || 'Nouveau site'
})

const recapRows = computed(() => [
  { label: 'Site', value: siteLabel.value },
  { label: 'Date', value: whenLabel.value },
  {
    label: 'Prestations',
    value: selectedOpts.value.length
      ? `${selectedOpts.value.length} · ${selectedOpts.value.join(', ')}`
      : '1 · Intervention de base',
  },
  {
    label: 'Pièces jointes',
    value: form.files.length ? String(form.files.length) : 'Aucune',
  },
])

const quotaUsed = computed(() => espace.value?.quota?.used ?? 0)
const quotaMax = computed(() => espace.value?.quota?.max ?? null)
const offerLabel = computed(() => {
  const n = espace.value?.offre?.name
  if (!n) return 'votre offre'
  return n.startsWith('Offre') ? n : `Offre ${n}`
})
const quotaPct = computed(() => {
  if (quotaMax.value == null) return 100
  if (quotaMax.value <= 0) return 0
  return Math.min(100, Math.round((quotaUsed.value / quotaMax.value) * 100))
})
const quotaFull = computed(
  () => quotaMax.value != null && quotaMax.value > 0 && quotaUsed.value >= quotaMax.value,
)
const quotaBarClass = computed(() => {
  if (quotaMax.value == null) return 'bg-[#1E9E63]'
  if (quotaFull.value) return 'bg-[#E5484D]'
  if (quotaPct.value >= 75) return 'bg-[#FFC000]'
  return 'bg-[#4A7DF2]'
})
const prestationsNeeded = computed(() => Math.max(1, selectedOpts.value.length))

const quotaHint = computed(() => {
  if (quotaMax.value == null) return 'Prestations illimitées.'
  if (quotaUsed.value >= quotaMax.value) {
    return 'Vous avez atteint le nombre de prestations de votre offre.'
  }
  const after = Math.max(0, quotaMax.value - quotaUsed.value - prestationsNeeded.value)
  if (quotaUsed.value + prestationsNeeded.value > quotaMax.value) {
    return `Cette demande consomme ${prestationsNeeded.value} prestation${prestationsNeeded.value > 1 ? 's' : ''} : quota insuffisant.`
  }
  return `Cette demande compte pour ${prestationsNeeded.value} prestation${prestationsNeeded.value > 1 ? 's' : ''}. Il vous en restera ${after}.`
})

const canCreateDemandes = computed(() => {
  const billing = espace.value?.billing
  if (typeof billing?.canCreateDemandes === 'boolean') return billing.canCreateDemandes
  return !(billing?.paymentRequired || billing?.servicesSuspended)
})

const canSubmit = computed(() => {
  if (!canCreateDemandes.value) return false
  if (!form.svcId || !form.svc) return false
  if (quotaMax.value != null && quotaUsed.value + prestationsNeeded.value > quotaMax.value) {
    return false
  }
  if (form.siteMode === 'exist') return Boolean(form.siteId)
  return Boolean(form.ns.nom.trim())
})

function onFiles(e: Event) {
  const input = e.target as HTMLInputElement
  const list = Array.from(input.files || [])
  form.files.push(...list)
  input.value = ''
}

function buildDescription() {
  const parts: string[] = []
  parts.push(`Date souhaitée : ${whenLabel.value}`)
  if (selectedOpts.value.length) parts.push(`Prestations : ${selectedOpts.value.join(', ')}`)
  if (form.siteMode === 'new') {
    const bits = [
      form.ns.contact && `Contact : ${form.ns.contact}`,
      form.ns.tel && form.ns.tel,
      form.ns.acces && `Accès : ${form.ns.acces}`,
    ].filter(Boolean)
    if (bits.length) parts.push(bits.join(' · '))
  }
  if (form.instr.trim()) parts.push(form.instr.trim())
  if (form.files.length) parts.push(`Pièces jointes : ${form.files.map((f) => f.name).join(', ')}`)
  return parts.join('\n')
}

async function create() {
  formError.value = ''
  if (!canCreateDemandes.value) {
    formError.value = 'Payer votre abonnement pour commencer à utiliser nos services.'
    return
  }
  if (!canSubmit.value) {
    formError.value = 'Choisissez un type de prestation et un site.'
    return
  }
  saving.value = true
  try {
    let siteId = form.siteId || undefined
    if (form.siteMode === 'new') {
      const created = await fetchEntreprisesApi<Site>('/entreprises/sites', {
        method: 'POST',
        token: token.value,
        body: {
          nom: form.ns.nom.trim(),
          adresse: form.ns.adresse.trim() || undefined,
          contact: form.ns.contact.trim() || undefined,
          telephone: form.ns.tel.trim() || undefined,
          acces: form.ns.acces.trim() || undefined,
        },
      })
      siteId = created.id
      await loadEspace(slug.value, { force: true })
    }

    const demande = await fetchEntreprisesApi<{ id: string }>('/entreprises/demandes', {
      method: 'POST',
      token: token.value,
      body: {
        titre: form.svc,
        serviceType: form.svc,
        siteId,
        description: buildDescription() || undefined,
        prestations: selectedOpts.value,
      },
    })
    await loadEspace(slug.value, { force: true })
    const demandesCache = useState<unknown[]>('entreprise-demandes-items', () => [])
    demandesCache.value = []
    await navigateTo(`/espace-entreprise/${slug.value}/demandes/${demande.id}`)
  } catch (e: unknown) {
    const err = e as { data?: { message?: string | string[] }; message?: string }
    const msg = err?.data?.message
    formError.value = Array.isArray(msg)
      ? msg.join(' ')
      : msg || err?.message || 'Impossible d’envoyer la demande.'
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  loadingSites.value = true
  void loadCatalogServices()
  try {
    const res = await fetchEntreprisesApi<{ items: Site[] }>('/entreprises/sites', {
      token: token.value,
    })
    sites.value = res.items
    const qSite = String(route.query.site || '')
    if (qSite && sites.value.some((s) => s.id === qSite)) {
      form.siteMode = 'exist'
      form.siteId = qSite
    } else if (sites.value[0] && !form.siteId) {
      form.siteId = sites.value[0].id
    }
    if (!sites.value.length) form.siteMode = 'new'
  } catch {
    sites.value = []
    form.siteMode = 'new'
  } finally {
    loadingSites.value = false
  }
})

useSeoMeta({ title: 'Nouvelle demande — Espace entreprise' })
</script>
