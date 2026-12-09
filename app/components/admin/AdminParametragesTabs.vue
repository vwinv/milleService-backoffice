<script setup lang="ts">
const route = useRoute()

const tabs = [
  { to: '/admin/parametrages/versions', label: 'Versions app', exact: false },
  { to: '/admin/parametrages/taux-change', label: 'Taux de change', exact: false },
  { to: '/admin/parametrages/commission', label: 'Commission', exact: false },
  { to: '/admin/parametrages/legal', label: 'Légal Mille Services', exact: false },
  { to: '/admin/parametrages/testeurs', label: 'Testeurs', exact: false },
]

function isActive(tab: { to: string }) {
  const path = (route.path || '/').replace(/\/+$/, '') || '/'
  if (path === '/admin/parametrages' && tab.to.endsWith('/versions')) return true
  return path === tab.to || path.startsWith(`${tab.to}/`)
}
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
      </NuxtLink>
    </div>
  </div>
</template>
