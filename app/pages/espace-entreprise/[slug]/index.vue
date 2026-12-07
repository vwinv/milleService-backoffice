<template>
  <EspaceEntrepriseLoader
    v-if="!espace"
    title="Chargement du tableau de bord…"
    subtitle="Récupération de votre activité"
  />
  <template v-else>
      <p
      v-if="errorMsg"
      class="mb-4 rounded-[14px] bg-[#FDE8E8] px-4 py-3 text-sm font-semibold text-[#B42318]"
    >
      {{ errorMsg }}
    </p>

    <!-- En-tête -->
    <div class="mb-[22px] flex flex-wrap items-end justify-between gap-4">
      <div>
        <span
          class="inline-flex items-center gap-2 rounded-full border border-[#DDE3FF] bg-white px-3.5 py-[7px] text-[13px] font-semibold text-[#3448C5] shadow-[0_4px_14px_rgba(2,11,81,.06)]"
        >
          <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
          {{ espace?.nom || 'Entreprise' }}
        </span>
        <h1 class="mt-2.5 text-[32px] font-bold leading-[1.15] text-[#020B51]">
          Bonjour {{ prenom }}, voici votre
          <span class="rounded-[14px] bg-[#4A7DF2] px-[0.22em] text-white">activité</span>
        </h1>
      </div>
      <NuxtLink
        :to="`/espace-entreprise/${slug}/nouvelle`"
        class="inline-flex h-12 items-center gap-2 rounded-full bg-[#020B51] px-[22px] text-sm font-semibold text-white"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6">
          <path stroke-linecap="round" d="M12 5v14M5 12h14" />
        </svg>
        Nouvelle demande
      </NuxtLink>
    </div>

    <!-- Demandes KPIs -->
    <div class="mb-3 flex items-center gap-2.5">
      <b class="text-[15px]">Demandes</b>
      <span class="h-px flex-1 bg-[#E6E9F4]" />
    </div>

    <div class="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <NuxtLink
        v-for="card in kpiCards"
        :key="card.label"
        :to="card.to"
        class="flex flex-col items-start gap-3 rounded-[28px] border border-[#E8EBF5] bg-white p-5 text-left transition hover:-translate-y-1 hover:shadow-[0_24px_50px_rgba(2,11,81,.12)]"
      >
        <span
          class="inline-flex h-[42px] w-[42px] items-center justify-center rounded-full"
          :style="{ background: card.bg, color: card.color }"
          v-html="card.icon"
        />
        <span class="text-[13px] font-medium text-[#5B6180]">{{ card.label }}</span>
        <b class="text-[30px] leading-none">{{ card.value }}</b>
        <span class="text-xs text-[#5B6180]">{{ card.sub }}</span>
      </NuxtLink>
    </div>

    <!-- Abonnement et finances -->
    <div class="mb-3 mt-[22px] flex items-center gap-2.5">
      <b class="text-[15px]">Abonnement et finances</b>
      <span class="h-px flex-1 bg-[#E6E9F4]" />
    </div>

    <div class="grid gap-3.5 lg:grid-cols-3">
      <NuxtLink
        :to="`/espace-entreprise/${slug}/nouvelle`"
        class="rounded-[28px] border border-[#E8EBF5] bg-white p-[22px] text-left transition hover:-translate-y-1"
      >
        <span class="text-[13px] font-medium text-[#5B6180]">Prestations utilisées ce mois</span>
        <b class="mt-2 block text-[30px] leading-none">
          {{ quotaUsed }}
          <span class="text-base text-[#5B6180]">/ {{ quotaMax == null ? '∞' : quotaMax }}</span>
        </b>
        <span class="mt-3 block h-[10px] overflow-hidden rounded-[5px] bg-[#EEF0F6]">
          <span
            class="block h-full rounded-[5px]"
            :class="quotaBarClass"
            :style="{ width: `${quotaPct}%` }"
          />
        </span>
        <span
          class="mt-2 block text-xs"
          :class="quotaFull ? 'font-semibold text-[#B42318]' : 'text-[#5B6180]'"
        >
          {{ quotaHint }}
        </span>
      </NuxtLink>

      <NuxtLink
        :to="`/espace-entreprise/${slug}/facturation`"
        class="rounded-[28px] bg-[#FFC000] p-[22px] text-left text-[#020B51] transition hover:-translate-y-1"
      >
        <span class="text-[13px] font-semibold">Factures en attente de paiement</span>
        <b class="mt-2 block text-[30px] leading-none">
          {{ formatFcfa(finances.montantDu) }}
          <span class="text-[15px]">F</span>
        </b>
        <span class="mt-2 block text-xs font-semibold">
          {{ finances.facturesEnAttente }} facture{{ finances.facturesEnAttente > 1 ? 's' : '' }}
          <template v-if="finances.facturesEnRetard">
            · dont {{ finances.facturesEnRetard }} en retard
          </template>
          · Payer →
        </span>
      </NuxtLink>

      <NuxtLink
        :to="`/espace-entreprise/${slug}/facturation`"
        class="rounded-[28px] bg-[#020B51] p-[22px] text-left text-white transition hover:-translate-y-1"
      >
        <span class="text-[13px] font-medium text-[#C9CFF0]">Montant total payé</span>
        <b class="mt-2 block text-[30px] leading-none">
          {{ formatFcfa(finances.montantPaye) }}
          <span class="text-[15px]">F</span>
        </b>
        <span class="mt-2 block text-xs text-[#C9CFF0]">
          {{ finances.paiementsCount }} paiement{{ finances.paiementsCount > 1 ? 's' : '' }} · voir l’historique
        </span>
      </NuxtLink>
    </div>

    <!-- Graphique + dernières demandes -->
    <div class="mt-[22px] grid gap-3.5 lg:grid-cols-[1.5fr_1fr]">
      <section class="rounded-[28px] border border-[#E8EBF5] bg-white p-[22px]">
        <div class="flex items-center justify-between gap-2">
          <b class="text-[17px]">Évolution de l’activité</b>
        </div>
        <p class="mt-1 mb-[30px] text-xs text-[#5B6180]">
          Nombre de demandes créées par mois · {{ activityRange }}
        </p>

        <div class="relative flex h-[200px] items-end gap-0.5 pl-[46px] pr-1">
          <!-- Grille Y -->
          <template v-for="f in [0, 0.5, 1]" :key="f">
            <span
              class="pointer-events-none absolute left-[46px] right-1 border-t border-[#EEF0F6]"
              :style="{ bottom: `${f * 100}%` }"
            />
            <span
              class="absolute left-0 w-10 -translate-y-1/2 text-right text-[11px] text-[#5B6180]"
              :style="{ bottom: `${f * 100}%` }"
            >
              {{ axisLabel(f) }}
            </span>
          </template>

          <div
            v-for="(m, idx) in activity"
            :key="m.key"
            class="relative z-[1] flex h-full flex-1 items-end justify-center"
            @mouseenter="hoverMonth = idx"
            @mouseleave="hoverMonth = -1"
          >
            <div
              v-if="hoverMonth === idx"
              class="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-[120%] whitespace-nowrap rounded-[10px] bg-[#020B51] px-3 py-1.5 text-[12px] font-semibold text-white"
            >
              {{ capitalize(m.label) }} · {{ m.count }} demande{{ m.count > 1 ? 's' : '' }}
            </div>
            <span
              class="block w-full max-w-[38px] rounded-t-[4px] bg-[#4A7DF2] transition-opacity"
              :class="hoverMonth === idx || hoverMonth === -1 ? 'opacity-100' : 'opacity-75'"
              :style="{ height: `${Math.max(2, (m.count / chartTop) * 100)}%` }"
            />
          </div>
        </div>
        <div class="mt-1.5 flex gap-0.5 pl-[46px] pr-1 text-[11px] text-[#5B6180]">
          <span
            v-for="m in activity"
            :key="`l-${m.key}`"
            class="flex-1 text-center"
          >{{ m.label }}</span>
        </div>
      </section>

      <section class="rounded-[28px] border border-[#E8EBF5] bg-white p-[22px]">
        <div class="flex items-center justify-between">
          <b class="text-[17px]">Dernières demandes</b>
          <NuxtLink
            :to="`/espace-entreprise/${slug}/demandes`"
            class="text-[13px] font-semibold text-[#2149C4]"
          >
            Tout voir
          </NuxtLink>
        </div>

        <div class="mt-3.5 flex flex-col gap-2">
          <p
            v-if="!(espace?.demandesRecentes?.length)"
            class="py-10 text-center text-sm text-[#5B6180]"
          >
            Aucune demande pour l’instant.
          </p>
          <NuxtLink
            v-for="d in (espace?.demandesRecentes || []).slice(0, 5)"
            :key="d.id"
            :to="`/espace-entreprise/${slug}/demandes/${d.id}`"
            class="flex items-center gap-3 rounded-[18px] border border-[#EEF0F6] bg-white p-2.5 text-left transition hover:border-[#020B51]/25"
            @click="seedDemandePreview(d)"
          >
            <span
              class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#F3F5FC]"
              v-html="serviceIconHtml(d.serviceType || d.titre, 32)"
            />
            <span class="min-w-0 flex-1">
              <b class="block truncate text-sm">{{ d.serviceType || d.titre }}</b>
              <span class="block truncate text-xs text-[#5B6180]">
                {{ d.siteNom || 'Site' }} · {{ formatShortDate(d.createdAt) }}
              </span>
            </span>
            <span
              class="inline-flex h-[26px] items-center gap-1.5 rounded-[13px] px-2.5 text-[12px] font-semibold"
              :style="statutTone(d.statut)"
            >
              <i class="h-[7px] w-[7px] rounded-full bg-current" />
              {{ statutLabel(d.statut) }}
            </span>
          </NuxtLink>
        </div>
      </section>
    </div>
  </template>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'espace-entreprise',
  pageTransition: false,
  layoutTransition: false,
})

const route = useRoute()
const slug = computed(() => String(route.params.slug || ''))
const { espace, errorMsg } = useEntrepriseEspace()

function seedDemandePreview(d: { id: string }) {
  useState('entreprise-demande-preview', () => null).value = d
}

const hoverMonth = ref(-1)

const prenom = computed(() => {
  const r = (espace.value?.representant || '').trim()
  if (!r) return 'bonjour'
  return r.split(/\s+/)[0]
})

const quotaUsed = computed(() => espace.value?.quota?.used ?? 0)
const quotaMax = computed(() => espace.value?.quota?.max ?? null)
const quotaFull = computed(
  () => quotaMax.value != null && quotaMax.value > 0 && quotaUsed.value >= quotaMax.value,
)
const quotaPct = computed(() => {
  if (quotaMax.value == null) return 100
  if (quotaMax.value <= 0) return 0
  return Math.min(100, Math.round((quotaUsed.value / quotaMax.value) * 100))
})
const quotaBarClass = computed(() => {
  if (quotaMax.value == null) return 'bg-[#1E9E63]'
  if (quotaFull.value) return 'bg-[#E5484D]'
  if (quotaPct.value >= 75) return 'bg-[#FFC000]'
  return 'bg-[#4A7DF2]'
})
const quotaHint = computed(() => {
  const offer = espace.value?.offre?.name ? `Offre ${espace.value.offre.name}` : 'votre offre'
  if (quotaMax.value == null) return `Prestations illimitées · ${offer}`
  const left = Math.max(0, quotaMax.value - quotaUsed.value)
  if (left === 0) return 'Toutes vos prestations sont utilisées · Se réabonner →'
  return `${left} prestation${left > 1 ? 's' : ''} restante${left > 1 ? 's' : ''} · ${offer}`
})

const finances = computed(() => ({
  facturesEnAttente: espace.value?.finances?.facturesEnAttente ?? 0,
  montantDu: espace.value?.finances?.montantDu ?? 0,
  facturesEnRetard: espace.value?.finances?.facturesEnRetard ?? 0,
  montantPaye: espace.value?.finances?.montantPaye ?? 0,
  paiementsCount: espace.value?.finances?.paiementsCount ?? 0,
}))

const activity = computed(() => espace.value?.activiteMensuelle || [])
const activityRange = computed(() => {
  if (activity.value.length < 2) return ''
  return `${activity.value[0].label} à ${activity.value[activity.value.length - 1].label}`
})
const chartTop = computed(() => {
  const mx = Math.max(1, ...activity.value.map((m) => m.count))
  return Math.ceil(mx / 10) * 10 || 10
})

function axisLabel(f: number) {
  return String(Math.round(chartTop.value * f))
}

function capitalize(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s
}

const icons = {
  list: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>`,
  cog: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path stroke-linecap="round" d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`,
  bell: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" d="M18 8A6 6 0 106 8c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0"/></svg>`,
  check: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.4"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>`,
}

const kpiCards = computed(() => {
  const s = espace.value?.stats
  const base = `/espace-entreprise/${slug.value}/demandes`
  return [
    {
      label: 'Nombre total de demandes',
      value: s?.demandes ?? 0,
      sub: espace.value?.dateDebut
        ? `Depuis ${formatShortDate(espace.value.dateDebut)}`
        : 'Toutes vos demandes',
      bg: '#020B51',
      color: '#fff',
      icon: icons.list,
      to: base,
    },
    {
      label: 'Demandes en cours',
      value: s?.enCours ?? 0,
      sub: 'Acceptées, planifiées ou en intervention',
      bg: '#4A7DF2',
      color: '#fff',
      icon: icons.cog,
      to: `${base}?st=cours`,
    },
    {
      label: 'Demandes en attente',
      value: s?.enAttente ?? 0,
      sub: 'En attente de validation',
      bg: '#FFC000',
      color: '#020B51',
      icon: icons.bell,
      to: `${base}?st=att`,
    },
    {
      label: 'Prestations terminées',
      value: s?.terminees ?? 0,
      sub: 'Rapports disponibles',
      bg: '#1E9E63',
      color: '#fff',
      icon: icons.check,
      to: `${base}?st=done`,
    },
  ]
})

useSeoMeta({
  title: () =>
    espace.value?.nom
      ? `${espace.value.nom} — Tableau de bord`
      : 'Espace entreprise — Mille Services',
})
</script>
