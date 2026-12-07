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
        Historique des
        <span class="rounded-[14px] bg-[#FFC000] px-[0.22em]">actions</span>
      </h1>
      <p class="mt-2 text-sm text-[#5B6180]">
        Qui a fait quoi, et à quelle heure, dans le backoffice.
      </p>
    </div>

    <section class="admin-table-card p-5 sm:p-6">
      <div class="mb-4 flex flex-wrap items-end gap-3">
        <label class="min-w-[200px] flex-1 text-sm font-semibold text-[#020B51]">
          Recherche
          <input
            v-model="filters.q"
            type="search"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm font-normal outline-none focus:border-[#020B51]"
            placeholder="Nom, e-mail ou action…"
            @keydown.enter.prevent="reload"
          >
        </label>
        <label class="w-[160px] text-sm font-semibold text-[#020B51]">
          Du
          <input
            v-model="filters.from"
            type="date"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3 text-sm font-normal outline-none focus:border-[#020B51]"
          >
        </label>
        <label class="w-[160px] text-sm font-semibold text-[#020B51]">
          Au
          <input
            v-model="filters.to"
            type="date"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3 text-sm font-normal outline-none focus:border-[#020B51]"
          >
        </label>
        <button
          type="button"
          class="h-11 rounded-full bg-[#020B51] px-5 text-sm font-semibold text-white"
          @click="reload"
        >
          Filtrer
        </button>
      </div>

      <div
        v-if="errorMsg"
        class="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
      >
        {{ errorMsg }}
      </div>

      <div v-if="loading" class="px-2 py-10 text-center text-sm text-[#8B8EA3]">
        Chargement…
      </div>
      <div
        v-else-if="!items.length"
        class="px-2 py-10 text-center text-sm text-[#8B8EA3]"
      >
        Aucune action enregistrée pour le moment.
      </div>
      <ul v-else class="divide-y divide-[#EEF0F6]">
        <li
          v-for="row in items"
          :key="row.id"
          class="flex flex-col gap-1.5 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-start sm:gap-6"
        >
          <time
            class="w-[148px] shrink-0 whitespace-nowrap text-[13px] font-semibold text-[#3448C5]"
            :datetime="row.createdAt"
          >
            {{ formatWhen(row.createdAt) }}
          </time>
          <div class="min-w-0 flex-1">
            <p class="text-[15px] leading-snug text-[#020B51]">
              <span class="font-bold">{{ actorName(row) }}</span>
              {{ verbalize(row.action) }}
            </p>
            <p class="mt-1 text-[12px] text-[#8B8EA3]">
              {{ row.actorEmail }}
            </p>
          </div>
        </li>
      </ul>

      <div
        v-if="total > pageSize"
        class="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[#5B6180]"
      >
        <span>{{ total }} action{{ total > 1 ? 's' : '' }}</span>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="rounded-full border border-[#E2E5EF] px-4 py-2 font-semibold disabled:opacity-40"
            :disabled="page <= 1 || loading"
            @click="goPage(page - 1)"
          >
            Précédent
          </button>
          <span class="px-2 font-semibold text-[#020B51]">{{ page }} / {{ totalPages }}</span>
          <button
            type="button"
            class="rounded-full border border-[#E2E5EF] px-4 py-2 font-semibold disabled:opacity-40"
            :disabled="page >= totalPages || loading"
            @click="goPage(page + 1)"
          >
            Suivant
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

type AuditRow = {
  id: string
  actorUserId: string | null
  actorEmail: string
  actorDisplayName: string | null
  action: string
  createdAt: string
}

const { fetchAdminApi } = useAdminFetch()

const items = ref<AuditRow[]>([])
const loading = ref(true)
const errorMsg = ref('')
const total = ref(0)
const page = ref(1)
const pageSize = 30

const filters = reactive({
  q: '',
  from: '',
  to: '',
})

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize)))

function actorName(row: AuditRow) {
  return row.actorDisplayName?.trim() || row.actorEmail.split('@')[0] || 'Un utilisateur'
}

function formatWhen(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  const date = d.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  const time = d.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  })
  return `${date} · ${time}`
}

/** Transforme le libellé d’action en verbe pour une phrase « Qui a fait quoi ». */
function verbalize(action: string) {
  const a = (action || '')
    .replace(/\s*\(réf\.\s*[^)]+\)\s*/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!a) return 'a effectué une action'
  const rules: Array<[RegExp, string]> = [
    [/^Activation de la /i, 'a activé la '],
    [/^Activation de l'/i, 'a activé l’'],
    [/^Activation du /i, 'a activé le '],
    [/^Activation de /i, 'a activé '],
    [/^Désactivation de la /i, 'a désactivé la '],
    [/^Désactivation de l'/i, 'a désactivé l’'],
    [/^Désactivation du /i, 'a désactivé le '],
    [/^Désactivation de /i, 'a désactivé '],
    [/^Modification de la /i, 'a modifié la '],
    [/^Modification de l'/i, 'a modifié l’'],
    [/^Modification du /i, 'a modifié le '],
    [/^Modification des /i, 'a modifié les '],
    [/^Modification de /i, 'a modifié '],
    [/^Suppression de la /i, 'a supprimé la '],
    [/^Suppression de l'/i, 'a supprimé l’'],
    [/^Suppression du /i, 'a supprimé le '],
    [/^Suppression d'un /i, 'a supprimé un '],
    [/^Suppression d'une /i, 'a supprimé une '],
    [/^Suppression de /i, 'a supprimé '],
    [/^Création de la /i, 'a créé la '],
    [/^Création de l'/i, 'a créé l’'],
    [/^Création du /i, 'a créé le '],
    [/^Création d'un /i, 'a créé un '],
    [/^Création d'une /i, 'a créé une '],
    [/^Création de /i, 'a créé '],
    [/^Refus de la /i, 'a refusé la '],
    [/^Refus de l'/i, 'a refusé l’'],
    [/^Refus d'un /i, 'a refusé un '],
    [/^Refus de /i, 'a refusé '],
    [/^Validation d'un /i, 'a validé un '],
    [/^Validation de /i, 'a validé '],
    [/^Distribution d'un /i, 'a distribué un '],
    [/^Passage en étude de la /i, 'a mis en étude la '],
    [/^Passage en étude de /i, 'a mis en étude '],
    [/^Enregistrement d'un /i, 'a enregistré un '],
    [/^Retrait sur /i, 'a effectué un retrait sur '],
  ]
  for (const [re, rep] of rules) {
    if (re.test(a)) return a.replace(re, rep)
  }
  // Déjà une phrase verbale, ou libellé libre.
  if (/^a\s/i.test(a)) return a
  return `a effectué : ${a.charAt(0).toLowerCase()}${a.slice(1)}`
}

function unwrap(response: unknown): { items: AuditRow[]; total: number } {
  if (!response || typeof response !== 'object') return { items: [], total: 0 }
  const record = response as Record<string, unknown>
  const inner = record.data
  const payload =
    inner && typeof inner === 'object' && !Array.isArray(inner)
      ? (inner as Record<string, unknown>)
      : record
  return {
    items: Array.isArray(payload.items) ? (payload.items as AuditRow[]) : [],
    total: Number(payload.total ?? 0) || 0,
  }
}

async function load() {
  loading.value = true
  errorMsg.value = ''
  try {
    const query: Record<string, unknown> = {
      page: page.value,
      pageSize,
    }
    if (filters.q.trim()) query.q = filters.q.trim()
    if (filters.from) query.from = `${filters.from}T00:00:00.000`
    if (filters.to) query.to = `${filters.to}T23:59:59.999`

    const response = await fetchAdminApi<unknown>('/admin/historique', { query })
    const data = unwrap(response)
    items.value = data.items
    total.value = data.total
  } catch {
    errorMsg.value = 'Impossible de charger l’historique.'
    items.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

function reload() {
  page.value = 1
  void load()
}

function goPage(next: number) {
  page.value = next
  void load()
}

onMounted(() => {
  void load()
})
</script>
