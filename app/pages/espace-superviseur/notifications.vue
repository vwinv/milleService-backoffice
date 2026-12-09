<template>
  <div>
    <div class="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p class="text-[13px] font-semibold text-[#5B6180]">Alertes</p>
        <h1 class="mt-1 text-[28px] font-extrabold tracking-tight text-[#020B51] sm:text-[34px]">
          <span class="rounded-[12px] bg-[#FFE34A] px-2 py-0.5 text-[#111827]">Notifications</span>
        </h1>
      </div>
      <button
        v-if="unreadCount"
        type="button"
        class="rounded-full border border-[#E2E5EF] bg-white px-4 py-2 text-[13px] font-semibold text-[#020B51] hover:border-[#020B51]/30"
        :disabled="busy"
        @click="markAll"
      >
        Tout marquer comme lu
      </button>
    </div>

    <div class="mb-3.5 flex flex-wrap gap-2">
      <button
        v-for="chip in filters"
        :key="chip.key"
        type="button"
        class="inline-flex h-9 items-center rounded-full px-3.5 text-[13px] font-semibold transition"
        :class="
          filter === chip.key
            ? 'bg-[#020B51] text-white'
            : 'bg-white text-[#020B51] shadow-[inset_0_0_0_1px_#E6E9F4] hover:bg-[#F8F9FD]'
        "
        @click="filter = chip.key"
      >
        {{ chip.label }}
      </button>
    </div>

    <div class="rounded-[28px] border border-[#E8EBF5] bg-white p-2.5">
      <p
        v-if="!filtered.length"
        class="px-5 py-12 text-center text-sm text-[#8B8EA3]"
      >
        Aucune notification.
      </p>

      <button
        v-for="n in filtered"
        :key="n.id"
        type="button"
        class="flex w-full items-center gap-3.5 rounded-[20px] px-4 py-3.5 text-left transition hover:bg-[#F8F9FD]"
        :class="n.lu ? 'bg-white' : 'bg-[#F2F5FF]'"
        @click="openNotif(n)"
      >
        <span
          class="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full"
          :style="{ background: iconStyle(n).bg, color: iconStyle(n).fg }"
          v-html="iconStyle(n).svg"
        />

        <span class="min-w-0 flex-1">
          <b class="block truncate text-[14px] text-[#020B51]">{{ n.title }}</b>
          <span class="mt-0.5 block truncate text-[13px] text-[#5B6180]">
            {{ n.body || typeLabel(n.type) }}
          </span>
        </span>

        <span class="flex shrink-0 flex-col items-end gap-1.5">
          <span class="whitespace-nowrap text-[12px] text-[#8B8EA3]">
            {{ relativeTime(n.createdAt) }}
          </span>
          <span class="flex items-center gap-2">
            <span
              v-if="!n.lu"
              class="h-[9px] w-[9px] rounded-full bg-[#E5484D]"
              aria-label="Non lue"
            />
            <span
              class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F5FC] text-[#2149C4]"
              aria-hidden="true"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </span>
          </span>
        </span>
      </button>
    </div>

    <p class="mt-2.5 text-[12px] text-[#8B8EA3]">
      Les types de notifications reçues se règlent dans Mon compte, rubrique Paramètres.
    </p>
  </div>
</template>

<script setup lang="ts">
import {
  useSuperviseurEspace,
  type SuperviseurNotification,
} from '~/composables/useSuperviseurEspace'
import { useSuperviseurApi } from '~/composables/useSuperviseurApi'

definePageMeta({ layout: 'espace-superviseur' })

type FilterKey =
  | 'all'
  | 'unread'
  | 'new'
  | 'assign'
  | 'status'
  | 'done'

const { fetchSuperviseurApi } = useSuperviseurApi()
const { notifications, unreadCount, loadDashboard } = useSuperviseurEspace()

const filter = ref<FilterKey>('all')
const busy = ref(false)

const filters = computed(() => [
  { key: 'all' as const, label: 'Toutes' },
  { key: 'unread' as const, label: `Non lues · ${unreadCount.value}` },
  { key: 'new' as const, label: 'Nouvelles demandes' },
  { key: 'assign' as const, label: 'Affectations' },
  { key: 'status' as const, label: 'Changements de statut' },
  { key: 'done' as const, label: 'Fins de prestation' },
])

function categoryOf(type: string | null | undefined): FilterKey {
  const t = String(type || '').toLowerCase()
  if (
    t.includes('affecte') ||
    t.includes('assign') ||
    t === 'controle_qualite_affecte'
  ) {
    return 'assign'
  }
  if (
    t.includes('completed') ||
    t.includes('termine') ||
    t.includes('done') ||
    t.includes('fin')
  ) {
    return 'done'
  }
  if (
    t.includes('status') ||
    t.includes('statut') ||
    t.includes('demarre') ||
    t.includes('cancel') ||
    t.includes('anomalie')
  ) {
    return 'status'
  }
  if (t.includes('created') || t.includes('nouvelle') || t.includes('new')) {
    return 'new'
  }
  // Affectation contrôle = cas principal actuel
  if (t.includes('controle')) return 'assign'
  return 'status'
}

const filtered = computed(() => {
  const list = notifications.value || []
  if (filter.value === 'all') return list
  if (filter.value === 'unread') return list.filter((n) => !n.lu)
  return list.filter((n) => categoryOf(n.type) === filter.value)
})

function typeLabel(type: string | null) {
  switch (categoryOf(type)) {
    case 'assign':
      return 'Affectation'
    case 'new':
      return 'Nouvelle demande'
    case 'done':
      return 'Fin de prestation'
    default:
      return 'Mise à jour'
  }
}

function iconStyle(n: SuperviseurNotification) {
  const cat = categoryOf(n.type)
  if (cat === 'new') {
    return {
      bg: '#FFE34A',
      fg: '#020B51',
      svg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0a3 3 0 1 1-6 0"/></svg>`,
    }
  }
  if (cat === 'assign') {
    return {
      bg: '#4A7DF2',
      fg: '#fff',
      svg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm14 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    }
  }
  if (cat === 'done') {
    return {
      bg: '#E3F6EA',
      fg: '#1E7A4A',
      svg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path stroke-linecap="round" stroke-linejoin="round" d="m5 13 4 4L19 7"/></svg>`,
    }
  }
  return {
    bg: '#EDE7FF',
    fg: '#5B3CC4',
    svg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.364-6.364-1.414 1.414M7.05 16.95l-1.414 1.414m12.728 0-1.414-1.414M7.05 7.05 5.636 5.636M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z"/></svg>`,
  }
}

function relativeTime(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const mins = Math.floor((Date.now() - d.getTime()) / 60000)
  if (mins < 1) return 'À l’instant'
  if (mins < 60) return `Il y a ${mins} min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `Il y a ${hours} h`
  return d.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

async function markAll() {
  busy.value = true
  try {
    await fetchSuperviseurApi('/notifications/mark-read', { method: 'PATCH' })
    await loadDashboard(true)
  } finally {
    busy.value = false
  }
}

async function openNotif(n: SuperviseurNotification) {
  if (!n.lu) {
    await fetchSuperviseurApi(`/notifications/${n.id}/read`, {
      method: 'PATCH',
    }).catch(() => null)
    notifications.value = notifications.value.map((x) =>
      x.id === n.id ? { ...x, lu: true } : x,
    )
  }
  const controleId = String(n.data?.controleId || '').trim()
  if (controleId) {
    await navigateTo(`/espace-superviseur/demandes/${controleId}`)
    return
  }
  await navigateTo('/espace-superviseur/etats-des-lieux')
}

onMounted(() => {
  void loadDashboard(true)
})

useSeoMeta({ title: 'Notifications superviseur — Mille Services' })
</script>
