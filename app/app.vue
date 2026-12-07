<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage :transition="pageTransition" />
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()

/** Pas de transition out-in dans l’espace entreprise : navigation instantanée. */
const pageTransition = computed(() => {
  const p = route.path
  if (p.includes('/espace-entreprise/') && !p.includes('/login')) {
    return false
  }
  return undefined
})
</script>
