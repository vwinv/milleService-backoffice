<template>
  <div class="space-y-5">
    <div>
      <span
        class="inline-flex items-center gap-2 rounded-full border border-[#DDE3FF] bg-white px-3.5 py-[7px] text-[12px] font-semibold text-[#3448C5]"
      >
        <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
        Commercial
      </span>
      <h1 class="mt-2.5 text-[28px] font-bold leading-tight text-[#020B51] sm:text-[32px]">
        Demandes de
        <span class="rounded-[14px] bg-[#FFC000] px-[0.22em]">souscription</span>
      </h1>
    </div>

    <section class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <article
        v-for="card in kpiCards"
        :key="card.key"
        class="rounded-[22px] border border-[#E8EBF5] bg-white p-5 shadow-[0_8px_28px_rgba(2,11,81,0.04)]"
      >
        <p class="text-[13px] font-semibold text-[#8B8EA3]">{{ card.label }}</p>
        <p class="mt-3 text-3xl font-bold text-[#020B51]">{{ card.count }}</p>
      </article>
    </section>

    <p v-if="errorMsg" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
      {{ errorMsg }}
    </p>

    <section class="admin-table-card">
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>N° de suivi</th>
              <th>Entreprise</th>
              <th>Secteur</th>
              <th>Offre</th>
              <th>Représentant</th>
              <th>Reçue</th>
              <th>Statut</th>
              <th class="admin-table-action">Voir</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading" class="admin-table-empty">
              <td colspan="8" class="px-5 py-10 text-center text-[#8B8EA3]">Chargement…</td>
            </tr>
            <tr v-else-if="!items.length" class="admin-table-empty">
              <td colspan="8" class="px-5 py-10 text-center text-[#8B8EA3]">Aucune souscription.</td>
            </tr>
            <tr v-for="(row, index) in items" :key="row.id">
              <td class="font-mono text-[12px] font-bold text-[#020B51]">{{ row.reference }}</td>
              <td>
                <div class="flex items-center gap-3">
                  <span
                    class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-[#020B51]"
                    :style="{ background: avatarColor(index) }"
                  >
                    {{ initials(row.entrepriseNom) }}
                  </span>
                  <span class="font-semibold text-[#020B51]">{{ row.entrepriseNom }}</span>
                </div>
              </td>
              <td class="text-[#5B6180]">{{ row.secteur || '—' }}</td>
              <td>
                <span class="inline-flex items-center gap-1.5 font-medium text-[#020B51]">
                  <svg class="h-4 w-4 text-[#5B7CFF]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 21h16.5M4.5 3h15l.75 18H3.75L4.5 3Zm4.5 4.5v3m3-3v3m3-3v3M9 21v-4.5h6V21" />
                  </svg>
                  {{ row.offre?.name || '—' }}
                </span>
              </td>
              <td>
                <p class="font-semibold text-[#020B51]">{{ row.representant }}</p>
                <p class="text-[12px] text-[#8B8EA3]">{{ row.fonction || row.email }}</p>
              </td>
              <td class="whitespace-nowrap text-[#5B6180]">{{ formatShortDate(row.createdAt) }}</td>
              <td>
                <span
                  class="inline-flex rounded-full px-3 py-1.5 text-xs font-semibold"
                  :class="statutBadgeClass(row.statut)"
                >
                  {{ statutLabel(row.statut) }}
                </span>
              </td>
              <td class="admin-table-action">
                <AdminViewButton
                  :to="`/admin/souscriptions-entreprises/${row.id}`"
                  title="Voir la demande"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <p class="text-[13px] leading-relaxed text-[#8B8EA3]">
      Parcours : dossier + PDF → étude / docs → acceptation → contrat signé → activation de l’espace. Le suivi client est sur « Suivre mon dossier ».
    </p>
  </div>
</template>

<script setup lang="ts">
const { fetchAdminApi } = useAdminFetch()

type Row = {
  id: string
  reference: string
  entrepriseNom: string
  secteur: string
  representant: string
  fonction: string
  email: string
  telephone: string
  statut: string
  createdAt: string
  offre?: { name: string; code?: string }
}

const items = ref<Row[]>([])
const loading = ref(true)
const errorMsg = ref('')

const AVATAR_COLORS = ['#D8F3E7', '#DDE7FF', '#FFE8C7', '#F3E0FF', '#FFE0E8', '#E4F0FF']

const kpiCards = computed(() => [
  {
    key: 'EN_ETUDE',
    label: "Étude du dossier",
    count: countBy('EN_ETUDE') + countBy('RECUE') + countBy('DOCS_DEMANDES'),
  },
  {
    key: 'CONTRAT',
    label: 'Contrat / signature',
    count:
      countBy('ACCEPTEE') +
      countBy('CONTRAT_ENVOYE') +
      countBy('CONTRAT_SIGNE') +
      countBy('PROPOSITION') +
      countBy('CONTRAT'),
  },
  { key: 'ACTIVE', label: 'Espace actif', count: countBy('ACTIVE') },
  { key: 'REFUSEE', label: 'Refusée', count: countBy('REFUSEE') },
])

function countBy(statut: string) {
  return items.value.filter((row) => row.statut === statut).length
}

function unwrapList(response: unknown): Row[] {
  if (!response || typeof response !== 'object') return []
  const record = response as Record<string, unknown>
  const inner =
    record.data && typeof record.data === 'object' && !Array.isArray(record.data)
      ? (record.data as Record<string, unknown>)
      : record
  return Array.isArray(inner.items) ? (inner.items as Row[]) : []
}

async function load() {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await fetchAdminApi<unknown>('/admin/souscriptions-entreprises', {
      query: { statut: 'all' },
    })
    items.value = unwrapList(res)
  } catch {
    errorMsg.value = 'Impossible de charger les souscriptions.'
    items.value = []
  } finally {
    loading.value = false
  }
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase()
}

function avatarColor(index: number) {
  return AVATAR_COLORS[index % AVATAR_COLORS.length]
}

function statutLabel(statut: string) {
  switch (statut) {
    case 'RECUE':
    case 'EN_ETUDE':
      return 'Étude du dossier'
    case 'DOCS_DEMANDES':
      return 'Docs à corriger'
    case 'ACCEPTEE':
    case 'PROPOSITION':
      return 'Accepté'
    case 'CONTRAT_ENVOYE':
    case 'CONTRAT':
      return 'Contrat envoyé'
    case 'CONTRAT_SIGNE':
      return 'Contrat signé'
    case 'ACTIVE':
      return 'Espace actif'
    case 'REFUSEE':
      return 'Refusée'
    default:
      return statut
  }
}

function statutBadgeClass(statut: string) {
  switch (statut) {
    case 'RECUE':
    case 'EN_ETUDE':
      return 'bg-[#FFE8C7] text-[#C45C12]'
    case 'DOCS_DEMANDES':
      return 'bg-amber-100 text-amber-800'
    case 'ACCEPTEE':
    case 'CONTRAT_SIGNE':
    case 'ACTIVE':
      return 'bg-[#E7F7EE] text-[#127A45]'
    case 'CONTRAT_ENVOYE':
    case 'CONTRAT':
    case 'PROPOSITION':
      return 'bg-[#E8EEFF] text-[#2F6BFF]'
    case 'REFUSEE':
      return 'bg-[#FFF1F1] text-[#C81E1E]'
    default:
      return 'bg-[#EEF0F4] text-[#5B6180]'
  }
}

function formatShortDate(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }).replace('.', '')
}

onMounted(() => {
  void load()
})

useHead({ title: 'Demandes de souscription' })
</script>
