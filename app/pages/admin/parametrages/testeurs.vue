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
        <span class="rounded-[14px] bg-[#FFC000] px-[0.22em]">Paramétrages</span>
      </h1>
      <p class="mt-2 text-sm text-[#5B6180]">
        Inscriptions via la landing pour télécharger l’APK Android (version test).
      </p>
    </div>

    <AdminParametragesTabs />

    <section class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <article class="rounded-[22px] border border-[#E8EBF5] bg-white p-5">
        <p class="text-[12px] font-semibold text-[#5B6180]">Total testeurs</p>
        <p class="mt-2 text-[32px] font-bold leading-none text-[#020B51]">
          {{ formatInt(items.length) }}
        </p>
      </article>
    </section>

    <section class="admin-table-card p-5 sm:p-6">
      <div class="mb-4">
        <h2 class="text-lg font-bold text-[#020B51]">Liste des testeurs</h2>
      </div>

      <div
        v-if="loadError"
        class="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
      >
        {{ loadError }}
      </div>

      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Date d'inscription</th>
              <th>Prénom</th>
              <th>Nom</th>
              <th>E-mail</th>
              <th>Téléphone</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading" class="admin-table-empty">
              <td colspan="5" class="px-5 py-10 text-center text-[#8B8EA3]">Chargement…</td>
            </tr>
            <tr v-else-if="!pageItems.length" class="admin-table-empty">
              <td colspan="5" class="px-5 py-10 text-center text-[#8B8EA3]">
                Aucun testeur inscrit pour le moment.
              </td>
            </tr>
            <tr v-for="row in pageItems" :key="row.id">
              <td class="whitespace-nowrap">{{ formatDate(row.createdAt) }}</td>
              <td>{{ row.prenom }}</td>
              <td>{{ row.nom }}</td>
              <td>
                <a
                  :href="`mailto:${row.email}`"
                  class="font-semibold text-[#020B51] underline-offset-2 hover:underline"
                >
                  {{ row.email }}
                </a>
              </td>
              <td class="whitespace-nowrap">
                <a
                  v-if="row.telephone"
                  :href="`tel:${row.telephone}`"
                  class="font-semibold text-[#020B51] underline-offset-2 hover:underline"
                >
                  {{ row.telephone }}
                </a>
                <span v-else class="text-[#8B8EA3]">—</span>
              </td>
            </tr>
          </tbody>
        </table>
        <AdminListPagination
          :page="page"
          :total-pages="totalPages"
          :total="listTotal"
          :page-size="pageSize"
          @update:page="goToPage"
        />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

const { fetchAdminApi } = useAdminFetch()

type TesteurItem = {
  id: string
  nom: string
  prenom: string
  email: string
  telephone: string
  createdAt: string
  updatedAt: string
}

const items = ref<TesteurItem[]>([])
const loading = ref(false)
const loadError = ref<string | null>(null)

const {
  page,
  pageSize,
  pageItems,
  total: listTotal,
  totalPages,
  goToPage,
} = useAdminListQuery(items)

function formatInt(value: number) {
  return new Intl.NumberFormat('fr-FR').format(value ?? 0)
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function unwrapTesteursResponse(raw: unknown): { total: number; items: TesteurItem[] } {
  if (!raw || typeof raw !== 'object') {
    return { total: 0, items: [] }
  }
  const r = raw as Record<string, unknown>
  if ('data' in r && r.data && typeof r.data === 'object') {
    const inner = r.data as Record<string, unknown>
    return {
      total: Number(inner.total ?? 0),
      items: (inner.items as TesteurItem[]) ?? [],
    }
  }
  if ('items' in r) {
    return {
      total: Number(r.total ?? 0),
      items: (r.items as TesteurItem[]) ?? [],
    }
  }
  return { total: 0, items: [] }
}

async function load() {
  loading.value = true
  loadError.value = null
  try {
    const raw = await fetchAdminApi<unknown>('/admin/testeurs', {
      query: { limit: 1000, offset: 0 },
    })
    const res = unwrapTesteursResponse(raw)
    items.value = res.items ?? []
  } catch (e: unknown) {
    const msg =
      e && typeof e === 'object' && 'message' in e
        ? String((e as Error).message)
        : 'Erreur de chargement'
    loadError.value = msg
    items.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  void load()
})
</script>
