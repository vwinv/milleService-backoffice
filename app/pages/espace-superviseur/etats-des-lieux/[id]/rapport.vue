<template>
  <div>
    <NuxtLink
      to="/espace-superviseur/etats-des-lieux"
      class="mb-3 inline-block border-0 bg-transparent p-0 text-[13px] font-semibold text-[#2149C4] hover:underline"
    >
      ← Retour aux états des lieux
    </NuxtLink>

    <div v-if="loading" class="mt-8 text-sm text-[#5B6180]">Chargement…</div>
    <div v-else-if="errorMsg" class="mt-8 text-sm text-rose-600">{{ errorMsg }}</div>
    <div v-else-if="!item || !edl" class="mt-8 text-sm text-rose-600">
      Rapport indisponible pour ce contrôle.
    </div>

    <template v-else>
      <div class="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div class="min-w-0">
          <p class="inline-flex items-center gap-2 text-[13px] font-semibold text-[#5B6180]">
            <i class="h-2 w-2 rounded-full bg-[#FFE34A]" aria-hidden="true" />
            Rapport de prestation
          </p>
          <h1 class="mt-1.5 text-[28px] font-extrabold tracking-tight text-[#020B51] sm:text-[34px]">
            {{ controleRef(item) }}
          </h1>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="inline-flex items-center gap-1.5 rounded-full bg-[#E3F6EA] px-3 py-1.5 text-[13px] font-semibold text-[#1E7A4A]"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-current" />
            État des lieux validé
          </span>
          <NuxtLink
            :to="`/espace-superviseur/etats-des-lieux/${item.id}`"
            class="inline-flex h-10 items-center rounded-full border border-[#E2E5EF] bg-white px-4 text-[13px] font-semibold text-[#020B51]"
          >
            Modifier
          </NuxtLink>
          <button
            type="button"
            class="inline-flex h-10 items-center gap-2 rounded-full bg-[#020B51] px-4 text-[13px] font-semibold text-white"
            @click="downloadPdf"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
              <path stroke-linecap="round" d="M12 3v12M7 10l5 5 5-5M5 21h14" />
            </svg>
            Télécharger le PDF
          </button>
        </div>
      </div>

      <article class="overflow-hidden rounded-[28px] border border-[#E8EBF5] bg-white shadow-[0_12px_40px_rgba(2,11,81,0.06)]">
        <div class="flex flex-wrap items-start justify-between gap-3 border-b border-[#F1F2F7] px-6 py-5 sm:px-8">
          <img
            src="/images/logo/mille-services-logo-bleu.png"
            alt="1000 Services"
            class="h-10 w-auto object-contain"
          >
          <p class="text-right text-[13px] text-[#5B6180]">
            Référence · <b class="text-[#020B51]">{{ controleRef(item) }}</b>
          </p>
        </div>

        <div class="mx-5 mt-5 flex flex-wrap items-center justify-between gap-4 rounded-[22px] bg-[#020B51] px-5 py-4 text-white sm:mx-8">
          <div class="min-w-0">
            <p class="text-[12px] font-medium text-[#A8B0E0]">Nature de la prestation</p>
            <b class="mt-0.5 block text-[18px] font-extrabold tracking-tight">
              {{ controleService(item) }}
            </b>
            <p v-if="optionsLabel" class="mt-0.5 text-[13px] text-[#C9CFF0]">{{ optionsLabel }}</p>
          </div>
          <div class="text-right text-[13px]">
            <p class="font-semibold">{{ interventionWhen }}</p>
            <p class="mt-0.5 text-[#A8B0E0]">Durée {{ edl.gen.duree || '—' }}</p>
          </div>
        </div>

        <div class="mt-4 grid gap-3 px-5 sm:grid-cols-2 sm:px-8">
          <section class="overflow-hidden rounded-[20px] border border-[#E8EBF5]">
            <header class="bg-[#E8EEFF] px-4 py-2.5 text-[12px] font-bold uppercase tracking-wide text-[#2149C4]">
              Client
            </header>
            <div class="space-y-2 px-4 py-3.5 text-[13px]">
              <div>
                <b class="block text-[15px] text-[#020B51]">{{ controleClient(item) }}</b>
                <span class="text-[#8B8EA3]">{{ clientKind }}</span>
              </div>
              <p class="text-[#5B6180]">
                <span class="text-[#8B8EA3]">Téléphone</span>
                · {{ clientPhone || '—' }}
              </p>
              <p class="text-[#5B6180]">
                <span class="text-[#8B8EA3]">E-mail</span>
                · {{ clientEmail || '—' }}
              </p>
            </div>
          </section>

          <section class="overflow-hidden rounded-[20px] border border-[#E8EBF5]">
            <header class="bg-[#FFF3CC] px-4 py-2.5 text-[12px] font-bold uppercase tracking-wide text-[#8A5A00]">
              Site d’intervention
            </header>
            <div class="space-y-2 px-4 py-3.5 text-[13px]">
              <div>
                <b class="block text-[15px] text-[#020B51]">
                  {{ siteTitle }}
                  <span v-if="edl.site.type" class="font-semibold text-[#5B6180]">
                    ({{ edl.site.type }})
                  </span>
                </b>
              </div>
              <p class="text-[#5B6180]">{{ edl.site.adr || controleLieu(item) || '—' }}</p>
              <p class="text-[#5B6180]">
                <span class="text-[#8B8EA3]">Accès</span>
                · {{ edl.site.acces || '—' }}
              </p>
              <p class="text-[#5B6180]">
                <span class="text-[#8B8EA3]">Contact sur place</span>
                · {{ edl.site.contact || '—' }}
                <template v-if="edl.site.tel"> {{ edl.site.tel }}</template>
              </p>
            </div>
          </section>
        </div>

        <section class="mt-5 px-5 sm:px-8">
          <h2 class="text-[16px] font-extrabold text-[#020B51]">Intervenants</h2>
          <div class="mt-3 grid gap-3 sm:grid-cols-3">
            <div class="rounded-[18px] border border-[#E8EBF5] bg-[#F8F9FD] px-4 py-3.5">
              <p class="text-[11px] font-semibold uppercase tracking-wide text-[#8B8EA3]">Prestataire</p>
              <b class="mt-1 block text-[14px] text-[#020B51]">
                {{ controlePrestataire(item)?.nom || '—' }}
              </b>
              <p class="text-[12px] text-[#5B6180]">
                {{ controlePrestataire(item)?.metier || controleService(item) }}
              </p>
            </div>
            <div class="rounded-[18px] border border-[#E8EBF5] bg-[#F8F9FD] px-4 py-3.5">
              <p class="text-[11px] font-semibold uppercase tracking-wide text-[#8B8EA3]">Superviseur</p>
              <b class="mt-1 block text-[14px] text-[#020B51]">
                {{ edl.valid.nom || displayName }}
              </b>
              <p class="text-[12px] text-[#5B6180]">Mille Services</p>
            </div>
            <div class="rounded-[18px] border border-[#E8EBF5] bg-[#F8F9FD] px-4 py-3.5">
              <p class="text-[11px] font-semibold uppercase tracking-wide text-[#8B8EA3]">
                Présents sur le site
              </p>
              <b class="mt-1 block text-[14px] text-[#020B51]">
                {{ edl.gen.presents || edl.site.contact || '—' }}
              </b>
              <p class="text-[12px] text-[#5B6180]">Côté client</p>
            </div>
          </div>
        </section>

        <section class="mt-5 px-5 sm:px-8">
          <h2 class="text-[16px] font-extrabold text-[#020B51]">État des lieux</h2>
          <div class="mt-3 divide-y divide-[#F1F2F7] overflow-hidden rounded-[18px] border border-[#E8EBF5]">
            <div
              v-for="(etat, key) in edl.items"
              :key="key"
              class="flex items-center justify-between gap-3 px-4 py-3"
            >
              <span class="text-[14px] font-semibold text-[#020B51]">{{ key }}</span>
              <span
                class="inline-flex rounded-full px-2.5 py-1 text-[12px] font-semibold"
                :style="etatStyle(String(etat))"
              >
                {{ etatLabel(String(etat)) }}
              </span>
            </div>
          </div>
          <p v-if="edl.etat" class="mt-3 rounded-[16px] bg-[#F5F7FE] px-4 py-3 text-[13px] leading-relaxed text-[#020B51]">
            {{ edl.etat }}
          </p>
        </section>

        <section class="mt-5 px-5 sm:px-8">
          <h2 class="text-[16px] font-extrabold text-[#020B51]">Observations</h2>
          <p class="mt-2 text-[14px] leading-relaxed text-[#5B6180]">
            {{ edl.obs?.trim() || 'Aucune observation.' }}
          </p>
        </section>

        <section
          v-if="photosAvant.length"
          class="mt-5 px-5 sm:px-8"
        >
          <h2 class="text-[16px] font-extrabold text-[#020B51]">
            Photos avant intervention
            <span class="font-semibold text-[#8B8EA3]">· {{ photosAvant.length }}</span>
          </h2>
          <div class="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            <div
              v-for="(src, i) in photosAvant"
              :key="`avant-${i}`"
              class="overflow-hidden rounded-[16px] bg-[#F5F7FE]"
            >
              <img :src="src" alt="" class="aspect-[4/3] w-full object-cover">
            </div>
          </div>
        </section>

        <section
          v-if="photosActuel.length"
          class="mt-5 px-5 sm:px-8"
        >
          <h2 class="text-[16px] font-extrabold text-[#020B51]">
            Photos de l’état actuel
            <span class="font-semibold text-[#8B8EA3]">· {{ photosActuel.length }}</span>
          </h2>
          <div class="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            <figure
              v-for="(photo, i) in photosActuel"
              :key="`actuel-${i}`"
              class="overflow-hidden rounded-[16px] bg-[#F5F7FE]"
            >
              <img :src="photo.src" alt="" class="aspect-[4/3] w-full object-cover">
              <figcaption
                v-if="photo.cap"
                class="px-3 py-2 text-[12px] text-[#5B6180]"
              >
                {{ photo.cap }}
              </figcaption>
            </figure>
          </div>
        </section>

        <section
          v-if="edl.compl?.trim()"
          class="mt-5 px-5 sm:px-8"
        >
          <h2 class="text-[16px] font-extrabold text-[#020B51]">Compléments</h2>
          <p class="mt-2 text-[14px] leading-relaxed text-[#5B6180]">{{ edl.compl }}</p>
        </section>

        <div class="m-5 mt-6 flex items-center gap-3 rounded-[20px] bg-[#E3F6EA] px-5 py-4 sm:mx-8 sm:mb-8">
          <span class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1E7A4A] text-white">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </span>
          <div>
            <b class="block text-[15px] text-[#1E7A4A]">
              Validé par {{ edl.valid.nom || displayName }}
            </b>
            <p class="text-[13px] text-[#3D8A5C]">
              Superviseur Mille Services
              <template v-if="validatedOn"> · le {{ validatedOn }}</template>
            </p>
          </div>
        </div>
      </article>
    </template>
  </div>
</template>

<script setup lang="ts">
import {
  useSuperviseurEspace,
  controleRef,
  controleService,
  controleClient,
  controleLieu,
  controlePrestataire,
  formatSuperviseurDate,
  type SuperviseurControle,
} from '~/composables/useSuperviseurEspace'
import { useSuperviseurApi } from '~/composables/useSuperviseurApi'
import { EDL_ETATS, type EdlRapport } from '~/utils/edlChecklist'
import { downloadRapportPdf } from '~/composables/useRapportPdf'

definePageMeta({ layout: 'espace-superviseur' })

const route = useRoute()
const { fetchSuperviseurApi } = useSuperviseurApi()
const { displayName, loadDashboard } = useSuperviseurEspace()

const id = computed(() => String(route.params.id || ''))
const item = ref<SuperviseurControle | null>(null)
const loading = ref(true)
const errorMsg = ref('')

const edl = computed((): EdlRapport | null => {
  const r = item.value?.rapport
  if (!r || typeof r !== 'object') return null
  const raw = r as Partial<EdlRapport>
  return {
    st: raw.st === 'valid' ? 'valid' : 'draft',
    savedAt: raw.savedAt,
    validAt: raw.validAt,
    gen: {
      date: raw.gen?.date || '',
      heure: raw.gen?.heure || '',
      duree: raw.gen?.duree || '',
      presents: raw.gen?.presents || '',
    },
    site: {
      adr: raw.site?.adr || '',
      type: raw.site?.type || '',
      acces: raw.site?.acces || '',
      contact: raw.site?.contact || '',
      tel: raw.site?.tel || '',
    },
    items: raw.items && typeof raw.items === 'object' ? raw.items : {},
    etat: raw.etat || '',
    obs: raw.obs || '',
    compl: raw.compl || '',
    photos: Array.isArray(raw.photos) ? raw.photos : [],
    valid: {
      nom: raw.valid?.nom || '',
      date: raw.valid?.date || '',
      ok: Boolean(raw.valid?.ok),
    },
  }
})

const optionsLabel = computed(() => {
  const opts =
    item.value?.prestation?.options ||
    item.value?.entrepriseDemande?.options ||
    []
  return opts.filter(Boolean).join(', ')
})

const clientKind = computed(() =>
  item.value?.typeSource === 'DEMANDE_B2B' ? 'Entreprise cliente' : 'Particulier',
)

const clientPhone = computed(
  () =>
    item.value?.prestation?.clientTelephone ||
    item.value?.entrepriseDemande?.entrepriseTelephone ||
    '',
)

const clientEmail = computed(
  () =>
    item.value?.prestation?.clientEmail ||
    item.value?.entrepriseDemande?.entrepriseEmail ||
    '',
)

const siteTitle = computed(() => {
  const ed = item.value?.entrepriseDemande
  if (ed?.siteNom) return ed.siteNom
  return controleLieu(item.value!) || 'Site'
})

const interventionWhen = computed(() => {
  if (!edl.value) return '—'
  const d = edl.value.gen.date
  const h = edl.value.gen.heure
  const dateLabel = d ? formatSuperviseurDate(d) : ''
  if (dateLabel && h) return `${dateLabel} · ${h}`
  return dateLabel || h || '—'
})

const validatedOn = computed(() => {
  if (!edl.value) return ''
  const raw = edl.value.validAt || edl.value.valid.date || item.value?.clotureAt
  return formatSuperviseurDate(raw)
})

const photosAvant = computed(() => {
  const fromApi = item.value?.prestation?.photos
  if (Array.isArray(fromApi) && fromApi.length) {
    return fromApi.filter((u) => typeof u === 'string' && /^https?:\/\//i.test(u))
  }
  const raw = String(item.value?.prestation?.imageUrl || '').trim()
  if (!raw) return [] as string[]
  return raw
    .split(/[\s,|;]+/)
    .map((u) => u.trim())
    .filter((u) => /^https?:\/\//i.test(u))
})

const photosActuel = computed(() =>
  (edl.value?.photos || []).filter((p) => p?.src),
)

function etatLabel(key: string) {
  if (!key) return 'Non renseigné'
  return EDL_ETATS.find((e) => e.key === key)?.label || 'Non renseigné'
}

function etatStyle(key: string) {
  const e = EDL_ETATS.find((x) => x.key === key)
  if (!e) return { background: '#EEF0F6', color: '#5B6180' }
  return { background: e.bg, color: e.color }
}

async function load() {
  if (!id.value) {
    errorMsg.value = 'Identifiant manquant'
    loading.value = false
    return
  }
  loading.value = true
  errorMsg.value = ''
  try {
    const c = await fetchSuperviseurApi<SuperviseurControle>(
      `/superviseur/controles/${id.value}`,
    )
    item.value = c
    if (!c.rapport) {
      errorMsg.value = 'Aucun rapport enregistré pour ce contrôle.'
      return
    }
    if (c.statut !== 'VALIDEE' && (c.rapport as EdlRapport)?.st !== 'valid') {
      await navigateTo(`/espace-superviseur/etats-des-lieux/${id.value}`, {
        replace: true,
      })
      return
    }
    try {
      await loadDashboard(true)
    } catch {
      /* non bloquant */
    }
  } catch (e) {
    errorMsg.value = e instanceof Error ? e.message : 'Rapport introuvable'
  } finally {
    loading.value = false
  }
}

async function downloadPdf() {
  if (!item.value || !edl.value || !import.meta.client) return
  const etats = Object.entries(edl.value.items || {}).map(([label, key]) => {
    const style = etatStyle(String(key || ''))
    return {
      label,
      value: etatLabel(String(key || '')),
      bg: style.background,
      color: style.color,
    }
  })
  const travaux = etats.map((e) => `${e.label} — ${e.value}`)
  await downloadRapportPdf({
    ref: controleRef(item.value),
    fileName: `Rapport-${controleRef(item.value)}.pdf`,
    service: controleService(item.value),
    options: optionsLabel.value || undefined,
    siteLine: edl.value.site.adr || controleLieu(item.value) || 'Site',
    siteTitle: siteTitle.value,
    siteType: edl.value.site.type || '',
    siteAcces: edl.value.site.acces || '',
    siteContactTel: edl.value.site.tel || '',
    dateLabel: interventionWhen.value,
    duree: edl.value.gen.duree || '—',
    client: controleClient(item.value),
    clientKind: clientKind.value,
    clientPhone: clientPhone.value || '',
    clientEmail: clientEmail.value || '',
    contact: edl.value.site.contact || edl.value.gen.presents || '—',
    intervenant: controlePrestataire(item.value)?.nom || '—',
    superviseur: edl.value.valid.nom || displayName.value || '',
    presents: edl.value.gen.presents || edl.value.site.contact || '',
    travaux: travaux.length ? travaux : ['État des lieux validé'],
    etats,
    etatGlobal: edl.value.etat || '',
    observations: edl.value.obs?.trim() || 'Aucune observation.',
    complements: edl.value.compl || '',
    photosAvant: photosAvant.value,
    photosActuel: photosActuel.value.map((p) => ({ src: p.src, cap: p.cap })),
    validatedBy: edl.value.valid.nom || displayName.value || '',
    validatedOn: validatedOn.value,
    note: 5,
    logoUrl: `${window.location.origin}/images/logo/mille-services-logo-bleu.png`,
  })
}

watch(id, () => {
  void load()
})

onMounted(() => {
  void load()
})

useSeoMeta({ title: 'Rapport état des lieux — Mille Services' })
</script>
