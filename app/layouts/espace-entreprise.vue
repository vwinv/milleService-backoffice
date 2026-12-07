<template>
  <EspaceEntrepriseShell
    v-if="slug"
    :slug="slug"
    :active="active"
    :entreprise-nom="shellProps.entrepriseNom"
    :representant="shellProps.representant"
    :offer-name="shellProps.offerName"
    :quota-used="shellProps.quotaUsed"
    :quota-max="shellProps.quotaMax"
    :badge-demandes="shellProps.badgeDemandes"
    :badge-factures="shellProps.badgeFactures"
    :show-billing-banner="shellProps.showBillingBanner"
    :billing-banner-message="shellProps.billingBannerMessage"
    :billing-banner-tone="shellProps.billingBannerTone"
    :services-suspended="shellProps.servicesSuspended"
    :payment-required="shellProps.paymentRequired"
    :can-create-demandes="shellProps.canCreateDemandes"
    :user-id="shellProps.userId"
    @logout="logout(slug)"
  >
    <EspaceEntrepriseLoader
      v-if="bootLoading"
      title="Chargement de votre espace…"
      subtitle="Connexion aux données de l’entreprise"
    />
    <slot v-else />
  </EspaceEntrepriseShell>
  <slot v-else />
</template>

<script setup lang="ts">
const route = useRoute()
const { espace, loading, loadEspace, logout, shellProps } = useEntrepriseEspace()
const { isAuthenticated, hydrateEntrepriseSessionFromStorage } = useEntrepriseSession()

const slug = computed(() => String(route.params.slug || ''))
const bootLoading = computed(() => loading.value && !espace.value)

const active = computed(() => {
  const path = route.path.replace(/\/$/, '')
  if (path.includes('/demandes')) return 'demandes' as const
  if (path.endsWith('/nouvelle')) return 'nouvelle' as const
  if (path.endsWith('/facturation')) return 'facturation' as const
  if (path.endsWith('/sites')) return 'sites' as const
  if (path.endsWith('/compte')) return 'compte' as const
  return 'dash' as const
})

watch(
  slug,
  async (s) => {
    if (!s || !import.meta.client) return
    hydrateEntrepriseSessionFromStorage()
    if (!isAuthenticated.value) {
      await navigateTo(`/espace-entreprise/${s}/login`)
      return
    }
    await loadEspace(s)
  },
  { immediate: true },
)
</script>
