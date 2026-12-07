<script setup lang="ts">
const route = useRoute()
const { fetchAdminApi } = useAdminFetch()

const counts = reactive({
  particuliers: null as number | null,
  entreprises: null as number | null,
})

const tabs = computed(() => [
  {
    to: '/admin/clients',
    label: 'Particuliers',
    exact: true,
    count: counts.particuliers,
  },
  {
    to: '/admin/clients/entreprises',
    label: 'Entreprises',
    exact: false,
    count: counts.entreprises,
  },
])

function isActive(tab: { to: string; exact: boolean }) {
  const path = (route.path || '/').replace(/\/+$/, '') || '/'
  if (tab.exact) return path === '/admin/clients'
  return path === tab.to || path.startsWith(`${tab.to}/`)
}

function unwrapTotal(response: unknown): number | null {
  if (!response || typeof response !== 'object') return null
  const record = response as Record<string, unknown>
  const inner =
    record.data && typeof record.data === 'object' && !Array.isArray(record.data)
      ? (record.data as Record<string, unknown>)
      : record
  const stats =
    inner.stats && typeof inner.stats === 'object' && !Array.isArray(inner.stats)
      ? (inner.stats as Record<string, unknown>)
      : null
  if (typeof stats?.total === 'number') return stats.total
  if (typeof inner.total === 'number') return inner.total
  if (Array.isArray(inner.items)) return inner.items.length
  return null
}

onMounted(async () => {
  try {
    const [clientsRes, entreprisesRes] = await Promise.all([
      fetchAdminApi<unknown>('/admin/clients', { query: { page: 1, limit: 1 } }),
      fetchAdminApi<unknown>('/admin/entreprises-comptes'),
    ])
    counts.particuliers = unwrapTotal(clientsRes)
    counts.entreprises = unwrapTotal(entreprisesRes)
  } catch {
    // compteurs non bloquants
  }
})
</script>

<template>
  <div class="mb-1">
    <div class="admin-segment">
      <NuxtLink
        v-for="tab in tabs"
        :key="tab.to"
        :to="tab.to"
        class="admin-segment-item"
        :class="isActive(tab) ? 'admin-segment-item-active' : 'admin-segment-item-idle'"
      >
        <span>{{ tab.label }}</span>
        <template v-if="tab.count != null">
          <span aria-hidden="true">·</span>
          <span>{{ tab.count }}</span>
        </template>
      </NuxtLink>
    </div>
  </div>
</template>
