<template>
  <div>
    <div class="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p class="text-[13px] font-semibold text-[#5B6180]">Espace superviseur</p>
        <h1 class="mt-1 text-[28px] font-extrabold tracking-tight text-[#020B51] sm:text-[34px]">
          Bonjour {{ firstName }}, voici votre
          <span class="rounded-[12px] bg-[#FFE34A] px-2 py-0.5 text-[#111827]">activité</span>
        </h1>
      </div>
    </div>

    <p v-if="errorMsg" class="mb-4 text-sm text-rose-600">{{ errorMsg }}</p>

    <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <button
        v-for="card in kpiCards"
        :key="card.label"
        type="button"
        class="rounded-[24px] border border-[#E8EBF5] bg-white p-5 text-left shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition hover:-translate-y-0.5"
        @click="navigateTo(card.to)"
      >
        <span
          class="inline-flex h-11 w-11 items-center justify-center rounded-full"
          :style="{ background: card.bg, color: card.fg }"
          v-html="card.icon"
        />
        <p class="mt-4 text-[13px] font-semibold text-[#5B6180]">{{ card.label }}</p>
        <p class="mt-1 text-[32px] font-extrabold leading-none text-[#020B51]">
          {{ card.value }}
        </p>
        <p class="mt-2 text-[12px] text-[#8B8EA3]">{{ card.sub }}</p>
      </button>
    </div>

    <div class="mt-4 grid gap-3.5 lg:grid-cols-[1.65fr_1fr] lg:items-start">
      <section class="overflow-hidden rounded-[28px] border border-[#E8EBF5] bg-white">
        <div class="flex items-center justify-between px-5 pb-2 pt-5">
          <h2 class="text-[17px] font-bold text-[#020B51]">Dernières prestations terminées</h2>
          <NuxtLink
            to="/espace-superviseur/etats-des-lieux"
            class="text-[13px] font-semibold text-[#2149C4] hover:underline"
          >
            Tout voir
          </NuxtLink>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr class="border-b border-[#EEF0F6] text-[12px] font-semibold uppercase tracking-wide text-[#8B8EA3]">
                <th class="px-5 py-3 font-semibold">N°</th>
                <th class="px-3 py-3 font-semibold">Prestation</th>
                <th class="px-3 py-3 font-semibold">Client</th>
                <th class="px-3 py-3 font-semibold">Statut</th>
                <th class="px-5 py-3 text-right font-semibold">Voir</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!recent.length">
                <td colspan="5" class="px-5 py-10 text-center text-[#8B8EA3]">
                  Aucune prestation terminée affectée pour le moment.
                </td>
              </tr>
              <tr
                v-for="row in recent"
                :key="row.id"
                class="cursor-pointer border-b border-[#F1F2F7] transition hover:bg-[#F8F9FD]"
                @click="navigateTo(`/espace-superviseur/demandes/${row.id}`)"
              >
                <td class="px-5 py-3.5 text-[#5B6180]">
                  {{ controleRef(row) }}
                  <span class="mt-0.5 block text-[11px]">
                    {{ formatSuperviseurDate(row.createdAt) }}
                  </span>
                </td>
                <td class="px-3 py-3.5 font-semibold text-[#020B51]">
                  {{ controleService(row) }}
                </td>
                <td class="px-3 py-3.5">
                  <span class="font-semibold text-[#020B51]">{{ controleClient(row) }}</span>
                  <span
                    v-if="controleLieu(row)"
                    class="mt-0.5 block text-[12px] text-[#5B6180]"
                  >
                    {{ controleLieu(row) }}
                  </span>
                </td>
                <td class="px-3 py-3.5">
                  <span
                    class="inline-flex rounded-full px-2.5 py-1 text-[12px] font-semibold"
                    :class="statutControleClass(row.statut)"
                  >
                    {{ statutControleLabel(row.statut) }}
                  </span>
                </td>
                <td class="px-5 py-3.5 text-right">
                  <span
                    class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F3F5FC] text-[#2149C4]"
                    aria-hidden="true"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div class="flex flex-col gap-3.5">
        <section class="rounded-[28px] bg-[#020B51] p-[22px] text-white">
          <p class="text-[13px] text-[#C9CFF0]">États des lieux à réaliser</p>
          <p class="mt-1.5 text-[34px] font-extrabold leading-none">
            {{ dashboard?.stats.aRealiser ?? 0 }}
          </p>
          <div class="mt-3.5 flex flex-col gap-2">
            <p
              v-if="!aRealiser.length"
              class="text-[13px] text-[#C9CFF0]"
            >
              Tout est à jour.
            </p>
            <NuxtLink
              v-for="item in aRealiser"
              :key="item.id"
              :to="`/espace-superviseur/etats-des-lieux/${item.id}`"
              class="flex items-center gap-2.5 rounded-2xl bg-white/8 px-3 py-2.5 text-left text-white transition hover:bg-white/12"
            >
              <span
                class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-white text-[12px] font-bold text-[#020B51]"
              >
                {{ controleService(item).slice(0, 1).toUpperCase() }}
              </span>
              <span class="min-w-0 flex-1">
                <b class="block truncate text-[13px]">{{ controleService(item) }}</b>
                <span class="block truncate text-[11px] text-[#C9CFF0]">
                  {{ controleRef(item) }} · {{ controleClient(item) }}
                </span>
              </span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" class="shrink-0 opacity-80">
                <path stroke-linecap="round" stroke-linejoin="round" d="m9 18 6-6-6-6" />
              </svg>
            </NuxtLink>
          </div>
          <NuxtLink
            v-if="aRealiser.length"
            to="/espace-superviseur/etats-des-lieux"
            class="mt-3.5 inline-flex h-10 w-full items-center justify-center rounded-full bg-[#FFE34A] text-[13px] font-semibold text-[#020B51]"
          >
            Voir tous les états des lieux
          </NuxtLink>
        </section>

        <section class="rounded-[28px] border border-[#E8EBF5] bg-white p-5">
          <div class="flex items-center justify-between">
            <h2 class="text-[16px] font-bold text-[#020B51]">Notifications récentes</h2>
            <NuxtLink
              to="/espace-superviseur/notifications"
              class="text-[13px] font-semibold text-[#2149C4] hover:underline"
            >
              Tout voir
            </NuxtLink>
          </div>
          <div class="mt-2.5 flex flex-col">
            <p
              v-if="!recentNotifs.length"
              class="py-6 text-center text-[13px] text-[#8B8EA3]"
            >
              Aucune notification.
            </p>
            <NuxtLink
              v-for="n in recentNotifs"
              :key="n.id"
              to="/espace-superviseur/notifications"
              class="flex items-center gap-2.5 border-b border-[#F1F2F7] py-2.5 last:border-0"
            >
              <span
                class="inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[#EEF1FF] text-[#2149C4]"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0a3 3 0 1 1-6 0" />
                </svg>
              </span>
              <span class="min-w-0 flex-1">
                <b class="block truncate text-[13px] text-[#020B51]">{{ n.title }}</b>
                <span class="block truncate text-[12px] text-[#5B6180]">{{ n.body || '' }}</span>
              </span>
              <span
                v-if="!n.lu"
                class="h-2 w-2 shrink-0 rounded-full bg-[#E5484D]"
              />
            </NuxtLink>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useSuperviseurEspace } from '~/composables/useSuperviseurEspace'

definePageMeta({
  layout: 'espace-superviseur',
})

const {
  dashboard,
  notifications,
  errorMsg,
  displayName,
  loadDashboard,
} = useSuperviseurEspace()

const firstName = computed(() => displayName.value.trim().split(/\s+/)[0] || '')

const recent = computed(() => dashboard.value?.recent || [])
const aRealiser = computed(() => dashboard.value?.aRealiser || [])
const recentNotifs = computed(() => (notifications.value || []).slice(0, 4))

const kpiCards = computed(() => {
  const s = dashboard.value?.stats
  return [
    {
      label: 'Affectées',
      value: s?.recus ?? 0,
      sub: 'prestations terminées qui vous sont affectées',
      to: '/espace-superviseur/etats-des-lieux',
      bg: '#020B51',
      fg: '#fff',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>`,
    },
    {
      label: 'À réaliser',
      value: s?.aRealiser ?? 0,
      sub: 'états des lieux en attente de visite',
      to: '/espace-superviseur/etats-des-lieux',
      bg: '#FFE34A',
      fg: '#020B51',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2"/></svg>`,
    },
    {
      label: 'En visite',
      value: s?.enCours ?? 0,
      sub: 'contrôles démarrés / brouillons',
      to: '/espace-superviseur/etats-des-lieux',
      bg: '#4A7DF2',
      fg: '#fff',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21s7-4.5 7-11a7 7 0 1 0-14 0c0 6.5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>`,
    },
    {
      label: 'Validés',
      value: s?.termines ?? 0,
      sub: 'rapports clôturés',
      to: '/espace-superviseur/etats-des-lieux',
      bg: '#E3F6EA',
      fg: '#1E7A4A',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path stroke-linecap="round" stroke-linejoin="round" d="m5 13 4 4L19 7"/></svg>`,
    },
  ]
})

onMounted(() => {
  void loadDashboard()
})

useSeoMeta({
  title: 'Tableau de bord superviseur — Mille Services',
})
</script>
