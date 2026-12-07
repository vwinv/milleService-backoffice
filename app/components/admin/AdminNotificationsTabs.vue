<script setup lang="ts">
const route = useRoute()

const tabs = [
  { to: '/admin/notifications', label: 'Push notifications', exact: true },
  { to: '/admin/notifications/sms', label: 'SMS', exact: false },
]

function isActive(tab: { to: string; exact: boolean }) {
  const path = (route.path || '/').replace(/\/+$/, '') || '/'
  if (tab.exact) {
    return path === tab.to || path === `${tab.to}/`
  }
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
