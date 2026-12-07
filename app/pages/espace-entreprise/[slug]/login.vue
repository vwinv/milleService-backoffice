<template>
  <EspaceEntrepriseLoginForm />
</template>

<script setup lang="ts">
definePageMeta({
  layout: false,
  pageTransition: false,
})

const route = useRoute()
const slug = computed(() => String(route.params.slug || ''))

useSeoMeta({
  title: () =>
    slug.value
      ? `Connexion ${slug.value} — Espace entreprise`
      : 'Connexion espace entreprise — Mille Services',
})
</script>
