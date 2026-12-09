export default defineNuxtRouteMiddleware((to) => {
  if (!to.path.startsWith('/espace-superviseur')) return

  const isLoginPage =
    to.path === '/espace-superviseur/login' ||
    to.path === '/espace-superviseur/login/'

  if (import.meta.client) {
    hydrateSuperviseurSessionFromStorage()
  }

  const authenticated = isSuperviseurAuthenticated()

  if (!authenticated && !isLoginPage) {
    return navigateTo('/espace-superviseur/login', { replace: true })
  }

  if (authenticated && isLoginPage) {
    return navigateTo('/espace-superviseur', { replace: true })
  }
})
