<template>
  <div class="space-y-5 pb-4 font-[Poppins,system-ui,sans-serif] text-[#020B51]">
    <!-- En-tête -->
    <header class="mb-1 flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <span
          class="mb-3 inline-flex items-center gap-2 rounded-full border border-[#E4E6F0] bg-white px-3.5 py-[7px] text-[12px] font-semibold text-[#020B51]"
        >
          <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
          Administration Mille Services
        </span>
        <h1 class="text-[30px] font-semibold leading-[1.15] tracking-tight text-[#020B51] sm:text-[34px]">
          Pilotage de la
          <span class="ml-1 inline-flex translate-y-[-1px] items-center rounded-[14px] bg-[#2F6BFF] px-3.5 py-1 text-white">
            plateforme
          </span>
        </h1>
        <p class="mt-2.5 max-w-2xl text-[13px] leading-relaxed text-[#5B6180]">
          Période :
          <strong class="font-semibold text-[#020B51]">{{ periodTitle }}</strong>
          · les compteurs « en cours » et « en attente » sont en temps réel.
        </p>
      </div>
      <label class="relative mt-1 inline-flex shrink-0">
        <select
          v-model.number="selectedMonths"
          class="h-11 min-w-[168px] appearance-none rounded-[14px] border border-[#E4E6F0] bg-white py-2 pl-4 pr-10 text-[13px] font-semibold text-[#020B51] outline-none"
          aria-label="Période"
        >
          <option :value="1">Le mois en cours</option>
          <option :value="3">3 derniers mois</option>
          <option :value="6">6 derniers mois</option>
          <option :value="12">12 derniers mois</option>
        </select>
        <svg
          class="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6180]"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M8 9l4-4 4 4M8 15l4 4 4-4" />
        </svg>
      </label>
    </header>

    <!-- KPI -->
    <section class="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      <article
        v-for="card in kpiCards"
        :key="card.label"
        class="rounded-[22px] border border-[#EEF0F7] bg-white p-4 shadow-[0_8px_24px_rgba(2,11,81,0.04)]"
      >
        <div class="flex items-start justify-between gap-2">
          <p class="text-[12px] font-semibold leading-snug text-[#5B6180]">{{ card.label }}</p>
          <span
            class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl"
            :class="card.iconBg"
            v-html="card.icon"
          />
        </div>
        <p class="mt-3 text-[34px] font-semibold leading-none tracking-tight">
          {{ formatInt(card.value) }}
        </p>
        <p class="mt-2 text-[12px] text-[#8B8EA3]">{{ card.sub }}</p>
      </article>
    </section>

    <!-- Finance -->
    <section class="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      <article class="rounded-[22px] border border-[#EEF0F7] bg-white p-5 shadow-[0_8px_24px_rgba(2,11,81,0.04)]">
        <div class="flex items-center gap-2 text-[13px] font-semibold text-[#020B51]">
          <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#E8F8EF] text-[#12B76A]">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
          </span>
          Prestations terminées
        </div>
        <p class="mt-4 text-[30px] font-semibold leading-none">{{ formatInt(finance.prestationsTerminees) }}</p>
        <p class="mt-2 text-[12px] text-[#8B8EA3]">sur la période</p>
      </article>

      <article class="rounded-[22px] bg-[#020B51] p-5 text-white shadow-[0_8px_24px_rgba(2,11,81,0.12)]">
        <p class="text-[13px] font-semibold text-[#C9CFF0]">Chiffre d’affaires HT</p>
        <p class="mt-4 text-[28px] font-semibold leading-none tracking-tight sm:text-[30px]">
          {{ formatMoney(finance.chiffreAffairesHt) }}
        </p>
        <p class="mt-2 text-[12px] text-[#A8B0D8]">Entreprises et particuliers</p>
      </article>

      <article class="rounded-[22px] bg-[#2F6BFF] p-5 text-white shadow-[0_8px_24px_rgba(47,107,255,0.18)]">
        <p class="text-[13px] font-semibold text-[#D6E2FF]">Commissions</p>
        <p class="mt-4 text-[28px] font-semibold leading-none tracking-tight sm:text-[30px]">
          {{ formatMoney(finance.commissions) }}
        </p>
        <p class="mt-2 text-[12px] text-[#D6E2FF]">
          Réalisé (encaissements) · taux défaut {{ formatCommissionPercent(finance.commissionRate) }}% ·
          <NuxtLink to="/admin/wallet" class="underline underline-offset-2">voir le détail</NuxtLink>
        </p>
      </article>

      <article class="rounded-[22px] bg-[#FFC000] p-5 text-[#020B51] shadow-[0_8px_24px_rgba(255,192,0,0.2)]">
        <p class="text-[13px] font-semibold">Factures en attente</p>
        <p class="mt-4 text-[28px] font-semibold leading-none tracking-tight sm:text-[30px]">
          {{ formatMoney(finance.facturesEnAttenteMontant) }}
        </p>
        <p class="mt-2 text-[12px] text-[#5B4A00]">
          {{ finance.facturesEnAttenteCount }} facture{{ finance.facturesEnAttenteCount > 1 ? 's' : '' }}
          <template v-if="finance.facturesEnRetardCount">
            · dont {{ finance.facturesEnRetardCount }} en retard
          </template>
        </p>
      </article>
    </section>

    <!-- Graphique + À traiter -->
    <section class="grid gap-3 xl:grid-cols-[1.55fr_1fr]">
      <article class="rounded-[24px] border border-[#EEF0F7] bg-white p-5 shadow-[0_8px_24px_rgba(2,11,81,0.04)] sm:p-6">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 class="text-[18px] font-semibold">Évolution de l’activité</h2>
            <p class="mt-1 text-[12px] text-[#8B8EA3]">
              {{ chartSubtitle }}
            </p>
          </div>
          <div class="inline-flex rounded-full bg-[#F3F5FC] p-1">
            <button
              v-for="tab in chartTabs"
              :key="tab.id"
              type="button"
              class="rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition"
              :class="chartTab === tab.id
                ? 'bg-[#020B51] text-white shadow-sm'
                : 'text-[#5B6180] hover:text-[#020B51]'"
              @click="chartTab = tab.id"
            >
              {{ tab.label }}
            </button>
          </div>
        </div>

        <div class="mt-5 h-[240px]">
          <svg viewBox="0 0 640 240" class="h-full w-full" role="img" :aria-label="chartSubtitle">
            <g stroke="#E8EBF5" stroke-width="1">
              <line v-for="y in [40, 90, 140, 190]" :key="y" x1="36" :y1="y" x2="620" :y2="y" />
            </g>
            <g>
              <rect
                v-for="(bar, i) in chartBars"
                :key="`${chartTab}-${i}`"
                :x="bar.x"
                :y="bar.y"
                :width="bar.width"
                :height="bar.height"
                rx="10"
                ry="10"
                fill="#2F6BFF"
                opacity="0.92"
              />
            </g>
            <g fill="#8B8EA3" font-size="11" font-family="Poppins, system-ui, sans-serif">
              <text
                v-for="(label, i) in evolution.labels"
                :key="`lbl-${label}-${i}`"
                :x="barCenterX(i)"
                y="228"
                text-anchor="middle"
              >
                {{ label }}
              </text>
            </g>
          </svg>
        </div>
      </article>

      <article class="rounded-[24px] border border-[#EEF0F7] bg-white p-5 shadow-[0_8px_24px_rgba(2,11,81,0.04)] sm:p-6">
        <h2 class="text-[18px] font-semibold">À traiter</h2>
        <ul class="mt-4 space-y-2.5">
          <li v-for="item in aTraiterItems" :key="item.to">
            <NuxtLink
              :to="item.to"
              class="flex items-center gap-3 rounded-[18px] border border-[#EEF0F7] bg-[#FBFBFE] px-3.5 py-3 transition hover:border-[#DDE3FF] hover:bg-white"
            >
              <span
                class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[13px] font-bold"
                :class="item.badgeClass"
              >
                {{ item.count > 99 ? '99+' : item.count }}
              </span>
              <span class="min-w-0 flex-1">
                <span class="block text-[14px] font-semibold">{{ item.label }}</span>
                <span class="block text-[12px] text-[#8B8EA3]">{{ item.hint }}</span>
              </span>
              <svg class="h-4 w-4 shrink-0 text-[#A0A4B8]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
              </svg>
            </NuxtLink>
          </li>
        </ul>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
const { fetchAdminApi } = useAdminFetch()

type ChartTab = 'demandes' | 'ca' | 'commissions'

type DashboardPayload = {
  periodMonths?: number
  periodLabel?: string
  kpis?: {
    entreprisesActives?: number
    entreprisesTotal?: number
    superviseursActifs?: number
    superviseursTotal?: number
    prestatairesActifs?: number
    prestatairesTotal?: number
    demandesPeriode?: number
    demandesEnCours?: number
    demandesAAffecter?: number
  }
  finance?: {
    prestationsTerminees?: number
    chiffreAffairesHt?: number
    commissions?: number
    commissionRate?: number
    facturesEnAttenteMontant?: number
    facturesEnAttenteCount?: number
    facturesEnRetardCount?: number
  }
  aTraiter?: {
    demandesAAffecter?: number
    facturesEnRetard?: number
    souscriptionsRecues?: number
  }
  evolution?: {
    labels?: string[]
    demandes?: number[]
    chiffreAffaires?: number[]
    commissions?: number[]
  }
  badges?: {
    demandes?: number
    facturation?: number
    souscriptions?: number
  }
}

const selectedMonths = ref(6)
const chartTab = ref<ChartTab>('demandes')
const loading = ref(false)

const kpis = reactive({
  entreprisesActives: 0,
  entreprisesTotal: 0,
  superviseursActifs: 0,
  superviseursTotal: 0,
  prestatairesActifs: 0,
  prestatairesTotal: 0,
  demandesPeriode: 0,
  demandesEnCours: 0,
  demandesAAffecter: 0,
})

const finance = reactive({
  prestationsTerminees: 0,
  chiffreAffairesHt: 0,
  commissions: 0,
  commissionRate: 0.35,
  facturesEnAttenteMontant: 0,
  facturesEnAttenteCount: 0,
  facturesEnRetardCount: 0,
})

const aTraiter = reactive({
  demandesAAffecter: 0,
  facturesEnRetard: 0,
  souscriptionsRecues: 0,
})

const evolution = reactive({
  labels: [] as string[],
  demandes: [] as number[],
  chiffreAffaires: [] as number[],
  commissions: [] as number[],
})

const periodTitle = computed(() => {
  if (selectedMonths.value === 1) return 'le mois en cours'
  return `${selectedMonths.value} derniers mois`
})

const chartTabs = [
  { id: 'demandes' as const, label: 'Demandes' },
  { id: 'ca' as const, label: "Chiffre d'affaires" },
  { id: 'commissions' as const, label: 'Commissions' },
]

const chartSubtitle = computed(() => {
  if (chartTab.value === 'ca') {
    return `Chiffre d’affaires HT par mois · ${periodTitle.value}`
  }
  if (chartTab.value === 'commissions') {
    return `Commissions par mois · ${periodTitle.value}`
  }
  return `Nombre de demandes créées par mois · ${periodTitle.value}`
})

const iconBuilding = `<svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21"/></svg>`
const iconUsers = `<svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"/></svg>`
const iconShield = `<svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 12 2.25c2.663 0 5.176.736 7.312 2.018A11.96 11.96 0 0 0 12 21.75a11.96 11.96 0 0 0-7.312-17.482A11.96 11.96 0 0 1 12 2.714Z"/></svg>`
const iconList = `<svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"/></svg>`
const iconSpark = `<svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"/></svg>`

const kpiCards = computed(() => [
  {
    label: 'Entreprises clientes',
    value: kpis.entreprisesActives,
    sub: `${formatInt(kpis.entreprisesTotal)} compte${kpis.entreprisesTotal > 1 ? 's' : ''} au total`,
    icon: iconBuilding,
    iconBg: 'bg-[#EEF2FF] text-[#2F6BFF]',
  },
  {
    label: 'Superviseurs actifs',
    value: kpis.superviseursActifs,
    sub: `${formatInt(kpis.superviseursTotal)} superviseur${kpis.superviseursTotal > 1 ? 's' : ''}`,
    icon: iconUsers,
    iconBg: 'bg-[#FFF6DE] text-[#B8860B]',
  },
  {
    label: 'Prestataires',
    value: kpis.prestatairesActifs,
    sub: `actifs sur ${formatInt(kpis.prestatairesTotal)}`,
    icon: iconShield,
    iconBg: 'bg-[#E8F8EF] text-[#12B76A]',
  },
  {
    label: 'Demandes',
    value: kpis.demandesPeriode,
    sub: 'sur la période',
    icon: iconList,
    iconBg: 'bg-[#F3F5FC] text-[#020B51]',
  },
  {
    label: 'Demandes en cours',
    value: kpis.demandesEnCours,
    sub: `${formatInt(kpis.demandesAAffecter)} en attente d’affectation`,
    icon: iconSpark,
    iconBg: 'bg-[#FFF1E8] text-[#F79009]',
  },
])

const aTraiterItems = computed(() => [
  {
    label: 'Demandes à affecter',
    hint: 'En attente de prise en charge',
    count: aTraiter.demandesAAffecter,
    to: '/admin/prestations/entreprises',
    badgeClass: 'bg-[#FFC000] text-[#020B51]',
  },
  {
    label: 'Factures en retard',
    hint: 'À relancer ou suspendre',
    count: aTraiter.facturesEnRetard,
    to: '/admin/souscriptions-entreprises',
    badgeClass: 'bg-[#FEE4E2] text-[#B42318]',
  },
  {
    label: 'Souscriptions reçues',
    hint: 'À valider',
    count: aTraiter.souscriptionsRecues,
    to: '/admin/souscriptions-entreprises',
    badgeClass: 'bg-[#E8EEFF] text-[#2F6BFF]',
  },
])

const activeSeries = computed(() => {
  if (chartTab.value === 'ca') return evolution.chiffreAffaires
  if (chartTab.value === 'commissions') return evolution.commissions
  return evolution.demandes
})

const chartBars = computed(() => {
  const series = activeSeries.value
  const n = Math.max(series.length, 1)
  const max = Math.max(1, ...series)
  const plotLeft = 44
  const plotRight = 620
  const plotBottom = 200
  const plotTop = 28
  const gap = 14
  const usable = plotRight - plotLeft
  const width = Math.max(18, (usable - gap * (n - 1)) / n)
  return series.map((value, i) => {
    const height = ((value || 0) / max) * (plotBottom - plotTop)
    const x = plotLeft + i * (width + gap)
    const y = plotBottom - height
    return { x, y, width, height: Math.max(height, value > 0 ? 6 : 0) }
  })
})

function barCenterX(index: number) {
  const bar = chartBars.value[index]
  if (!bar) return 0
  return bar.x + bar.width / 2
}

function formatInt(value: number) {
  return new Intl.NumberFormat('fr-FR').format(value ?? 0)
}

function formatMoney(value: number) {
  return `${new Intl.NumberFormat('fr-FR').format(value ?? 0)} F`
}

function formatCommissionPercent(rate: number) {
  const p = Math.round((rate ?? 0) * 1000) / 10
  return Number.isInteger(p) ? String(p) : p.toFixed(1).replace('.', ',')
}

async function loadDashboard() {
  loading.value = true
  try {
    const response = await fetchAdminApi<{ data?: DashboardPayload } | DashboardPayload>(
      '/admin/dashboard',
      { query: { months: selectedMonths.value } },
    )
    const payload = (
      response && typeof response === 'object' && 'data' in response
        ? (response as { data?: DashboardPayload }).data
        : response
    ) as DashboardPayload | undefined

    if (!payload) return

    Object.assign(kpis, {
      entreprisesActives: payload.kpis?.entreprisesActives ?? 0,
      entreprisesTotal: payload.kpis?.entreprisesTotal ?? 0,
      superviseursActifs: payload.kpis?.superviseursActifs ?? 0,
      superviseursTotal: payload.kpis?.superviseursTotal ?? 0,
      prestatairesActifs: payload.kpis?.prestatairesActifs ?? 0,
      prestatairesTotal: payload.kpis?.prestatairesTotal ?? 0,
      demandesPeriode: payload.kpis?.demandesPeriode ?? 0,
      demandesEnCours: payload.kpis?.demandesEnCours ?? 0,
      demandesAAffecter: payload.kpis?.demandesAAffecter ?? 0,
    })
    Object.assign(finance, {
      prestationsTerminees: payload.finance?.prestationsTerminees ?? 0,
      chiffreAffairesHt: payload.finance?.chiffreAffairesHt ?? 0,
      commissions: payload.finance?.commissions ?? 0,
      commissionRate: payload.finance?.commissionRate ?? 0.35,
      facturesEnAttenteMontant: payload.finance?.facturesEnAttenteMontant ?? 0,
      facturesEnAttenteCount: payload.finance?.facturesEnAttenteCount ?? 0,
      facturesEnRetardCount: payload.finance?.facturesEnRetardCount ?? 0,
    })
    Object.assign(aTraiter, {
      demandesAAffecter: payload.aTraiter?.demandesAAffecter ?? 0,
      facturesEnRetard: payload.aTraiter?.facturesEnRetard ?? 0,
      souscriptionsRecues: payload.aTraiter?.souscriptionsRecues ?? 0,
    })
    evolution.labels = payload.evolution?.labels ?? []
    evolution.demandes = payload.evolution?.demandes ?? []
    evolution.chiffreAffaires = payload.evolution?.chiffreAffaires ?? []
    evolution.commissions = payload.evolution?.commissions ?? []

    if (import.meta.client) {
      window.dispatchEvent(
        new CustomEvent('admin-dashboard-badges', {
          detail: {
            demandes: payload.badges?.demandes ?? 0,
            facturation: payload.badges?.facturation ?? 0,
            souscriptions: payload.badges?.souscriptions ?? 0,
          },
        }),
      )
    }
  } catch (error) {
    console.error('Erreur chargement dashboard admin:', error)
  } finally {
    loading.value = false
  }
}

function onReload() {
  loadDashboard()
}

onMounted(() => {
  loadDashboard()
  if (import.meta.client) {
    window.addEventListener('admin-dashboard-reload', onReload)
  }
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('admin-dashboard-reload', onReload)
  }
})

watch(selectedMonths, loadDashboard)

useHead({
  title: 'Tableau de bord',
})
</script>
