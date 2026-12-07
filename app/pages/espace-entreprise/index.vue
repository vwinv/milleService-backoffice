<script setup lang="ts">
const { sessionUser, isAuthenticated, hydrateEntrepriseSessionFromStorage } =
  useEntrepriseSession()

if (import.meta.client) {
  hydrateEntrepriseSessionFromStorage()
}

const slug = computed(() => sessionUser.value?.entreprise?.slug?.trim() || '')

await navigateTo(
  isAuthenticated.value && slug.value
    ? `/espace-entreprise/${slug.value}`
    : '/espace-entreprise/login',
  { replace: true },
)
</script>

<template>
  <div class="flex min-h-screen items-center justify-center text-sm text-slate-500">
    Redirection…
  </div>
</template>
