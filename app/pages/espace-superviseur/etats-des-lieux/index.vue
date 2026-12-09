<template>
  <div>
    <div class="mb-4">
      <span
        class="inline-flex items-center rounded-full bg-[#FFE34A] px-2.5 py-1 text-[12px] font-bold text-[#020B51]"
      >
        Terrain
      </span>
      <h1 class="mt-2.5 text-[28px] font-extrabold tracking-tight text-[#020B51] sm:text-[34px]">
        États des lieux et
        <span class="rounded-[12px] bg-[#E1E7FF] px-2 py-0.5 text-[#2149C4]">rapports</span>
      </h1>
      <p class="mt-2 max-w-2xl text-[14px] text-[#5B6180]">
        Prestations terminées qui vous sont affectées : à contrôler sur site, puis valider.
      </p>
    </div>

    <div class="mb-3.5 flex flex-wrap gap-2">
      <button
        type="button"
        class="inline-flex h-10 items-center rounded-full px-4 text-[13px] font-semibold transition"
        :class="
          tab === 'todo'
            ? 'bg-white text-[#020B51] shadow-[0_1px_3px_rgba(2,11,81,0.08),inset_0_0_0_1px_#E6E9F4]'
            : 'bg-[#EEF0F6] text-[#5B6180] hover:bg-[#E6E9F4]'
        "
        @click="tab = 'todo'"
      >
        À réaliser · {{ todoItems.length }}
      </button>
      <button
        type="button"
        class="inline-flex h-10 items-center rounded-full px-4 text-[13px] font-semibold transition"
        :class="
          tab === 'done'
            ? 'bg-white text-[#020B51] shadow-[0_1px_3px_rgba(2,11,81,0.08),inset_0_0_0_1px_#E6E9F4]'
            : 'bg-[#EEF0F6] text-[#5B6180] hover:bg-[#E6E9F4]'
        "
        @click="tab = 'done'"
      >
        Rapports validés · {{ doneItems.length }}
      </button>
    </div>

    <section class="overflow-hidden rounded-[28px] border border-[#E8EBF5] bg-white">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[980px] text-left text-sm">
          <thead>
            <tr class="border-b border-[#EEF0F6] text-[12px] font-semibold uppercase tracking-wide text-[#8B8EA3]">
              <th class="px-5 py-3 font-semibold">N°</th>
              <th class="px-3 py-3 font-semibold">Prestation</th>
              <th class="px-3 py-3 font-semibold">Client</th>
              <th class="px-3 py-3 font-semibold">Lieu</th>
              <th class="px-3 py-3 font-semibold">
                {{ tab === 'todo' ? 'Statut' : 'Validé le' }}
              </th>
              <th class="px-3 py-3 font-semibold">État des lieux</th>
              <th class="px-3 py-3 font-semibold" />
              <th class="px-5 py-3 text-right font-semibold">Voir</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="8" class="px-5 py-12 text-center text-[#8B8EA3]">
                Chargement…
              </td>
            </tr>
            <tr v-else-if="!rows.length">
              <td colspan="8" class="px-5 py-12 text-center text-[#8B8EA3]">
                {{
                  tab === 'todo'
                    ? 'Tous les états des lieux sont réalisés.'
                    : 'Aucun rapport validé pour le moment.'
                }}
              </td>
            </tr>
            <tr
              v-for="row in rows"
              :key="row.id"
              class="border-t border-[#F1F2F7] transition hover:bg-[#F8F9FD]"
            >
              <td
                class="cursor-pointer px-5 py-3.5 text-[#5B6180]"
                @click="openRow(row)"
              >
                {{ controleRef(row) }}
              </td>
              <td class="cursor-pointer px-3 py-3.5" @click="openRow(row)">
                <span class="inline-flex items-center gap-2 font-semibold text-[#020B51]">
                  <span
                    class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F2F4FA] text-[12px] font-bold text-[#020B51]"
                  >
                    {{ controleService(row).slice(0, 1).toUpperCase() }}
                  </span>
                  {{ controleService(row) }}
                </span>
              </td>
              <td
                class="cursor-pointer px-3 py-3.5 font-semibold text-[#020B51]"
                @click="openRow(row)"
              >
                {{ controleClient(row) }}
              </td>
              <td
                class="cursor-pointer px-3 py-3.5 text-[#5B6180]"
                @click="openRow(row)"
              >
                {{ controleLieu(row) || '—' }}
              </td>
              <td class="px-3 py-3.5">
                <template v-if="tab === 'todo'">
                  <span
                    class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold"
                    :class="statutControleClass(row.statut)"
                  >
                    <i
                      class="h-1.5 w-1.5 rounded-full"
                      :class="statutDotClass(row.statut)"
                      aria-hidden="true"
                    />
                    {{ statutControleLabel(row.statut) }}
                  </span>
                </template>
                <span v-else class="text-[#5B6180]">
                  {{ formatSuperviseurDate(row.clotureAt || row.updatedAt || row.createdAt) }}
                </span>
              </td>
              <td class="px-3 py-3.5">
                <span
                  class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold"
                  :class="edlBadgeClass(row)"
                >
                  <i class="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                  {{ edlBadgeLabel(row) }}
                </span>
              </td>
              <td class="px-3 py-3.5 text-right">
                <button
                  v-if="tab === 'todo'"
                  type="button"
                  class="inline-flex h-9 items-center rounded-full bg-[#020B51] px-4 text-[12px] font-semibold text-white"
                  @click.stop="goEdl(row.id)"
                >
                  {{ row.statut === 'EN_VISITE' || row.rapport ? 'Reprendre' : 'Remplir' }}
                </button>
                <button
                  v-else-if="row.statut === 'VALIDEE'"
                  type="button"
                  class="inline-flex h-9 items-center rounded-[12px] border border-[#E2E5EF] bg-[#F8F9FD] px-3.5 text-[12px] font-bold tracking-wide text-[#020B51] hover:bg-white"
                  @click.stop="goEdl(row.id)"
                >
                  PDF
                </button>
                <button
                  v-else
                  type="button"
                  class="inline-flex h-9 items-center rounded-full border border-[#E2E5EF] bg-white px-4 text-[12px] font-semibold text-[#020B51]"
                  @click.stop="goDetail(row.id)"
                >
                  Voir
                </button>
              </td>
              <td class="px-5 py-3.5 text-right">
                <button
                  type="button"
                  class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F5FC] text-[#2149C4] hover:bg-[#E1E7FF]"
                  :aria-label="tab === 'todo' ? 'Voir la demande' : 'Voir le rapport'"
                  @click.stop="openRow(row)"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import type { SuperviseurControle } from '~/composables/useSuperviseurEspace'
import {
  controleClient,
  controleLieu,
  controleRef,
  controleService,
  formatSuperviseurDate,
  statutControleClass,
  statutControleLabel,
} from '~/composables/useSuperviseurEspace'
import { useSuperviseurApi } from '~/composables/useSuperviseurApi'

definePageMeta({ layout: 'espace-superviseur' })

type Row = SuperviseurControle & {
  clotureAt?: string | null
  updatedAt?: string | null
}

const { fetchSuperviseurApi } = useSuperviseurApi()

const tab = ref<'todo' | 'done'>('todo')
const items = ref<Row[]>([])
const loading = ref(true)

const todoItems = computed(() =>
  items.value.filter(
    (r) => r.statut === 'A_VERIFIER' || r.statut === 'EN_VISITE',
  ),
)

const doneItems = computed(() =>
  items.value.filter(
    (r) => r.statut === 'VALIDEE' || r.statut === 'ANOMALIE',
  ),
)

const rows = computed(() =>
  tab.value === 'todo' ? todoItems.value : doneItems.value,
)

function statutDotClass(statut: string) {
  switch (statut) {
    case 'A_VERIFIER':
      return 'bg-[#8A5A00]'
    case 'EN_VISITE':
      return 'bg-[#2149C4]'
    case 'VALIDEE':
      return 'bg-[#1E7A4A]'
    case 'ANOMALIE':
      return 'bg-[#B42318]'
    default:
      return 'bg-[#5B6180]'
  }
}

function edlBadgeLabel(row: Row) {
  if (row.statut === 'VALIDEE') return 'Validé'
  if (row.statut === 'ANOMALIE') return 'Anomalie'
  if (row.rapport && (row.rapport as { st?: string }).st === 'draft') return 'Brouillon'
  if (row.statut === 'EN_VISITE') return 'En cours'
  return 'À faire'
}

function edlBadgeClass(row: Row) {
  if (row.statut === 'VALIDEE') return 'bg-[#E3F6EA] text-[#1E7A4A]'
  if (row.statut === 'ANOMALIE') return 'bg-[#FDE8E8] text-[#B42318]'
  if (row.rapport && (row.rapport as { st?: string }).st === 'draft') {
    return 'bg-[#E1E7FF] text-[#2149C4]'
  }
  if (row.statut === 'EN_VISITE') return 'bg-[#E1E7FF] text-[#2149C4]'
  return 'bg-[#FFF3CC] text-[#8A5A00]'
}

function goDetail(id: string) {
  return navigateTo(`/espace-superviseur/demandes/${id}`)
}

function goEdl(id: string) {
  const row = items.value.find((r) => r.id === id)
  if (row?.statut === 'VALIDEE') {
    return navigateTo(`/espace-superviseur/etats-des-lieux/${id}/rapport`)
  }
  return navigateTo(`/espace-superviseur/etats-des-lieux/${id}`)
}

function openRow(row: Row) {
  if (tab.value === 'done' && row.statut === 'VALIDEE') {
    return goEdl(row.id)
  }
  if (tab.value === 'todo') {
    return goDetail(row.id)
  }
  return goDetail(row.id)
}

onMounted(async () => {
  try {
    const res = await fetchSuperviseurApi<{ items: Row[] }>(
      '/superviseur/controles?statut=ALL',
    )
    items.value = res.items || []
  } finally {
    loading.value = false
  }
})

useSeoMeta({ title: 'États des lieux — Mille Services' })
</script>
