export default defineNuxtRouteMiddleware((to) => {
  if (!to.path.startsWith('/espace-entreprise')) return

  const slug = typeof to.params.slug === 'string' ? to.params.slug : ''
  const isLoginPage =
    to.path === '/espace-entreprise/login' ||
    /^\/espace-entreprise\/[^/]+\/login\/?$/.test(to.path)

  if (import.meta.client) {
    hydrateEntrepriseSessionFromStorage()
  }

  const authenticated = isEntrepriseAuthenticated()
  const session = useEntrepriseSession().sessionUser.value
  const sessionSlug = session?.entreprise?.slug?.trim() || ''

  if (!authenticated && !isLoginPage) {
    if (slug) {
      return navigateTo(`/espace-entreprise/${slug}/login`, { replace: true })
    }
    return navigateTo('/espace-entreprise/login', { replace: true })
  }

  if (authenticated && isLoginPage) {
    const targetSlug = sessionSlug || slug
    if (targetSlug) {
      return navigateTo(`/espace-entreprise/${targetSlug}`, { replace: true })
    }
  }

  // Empêche d'ouvrir l'espace d'une autre entreprise avec une session déjà ouverte.
  if (
    authenticated &&
    slug &&
    sessionSlug &&
    slug !== sessionSlug &&
    !isLoginPage
  ) {
    return navigateTo(`/espace-entreprise/${sessionSlug}`, { replace: true })
  }
})
