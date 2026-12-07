const ENTREPRISE_TOKEN_KEY = 'ms_entreprise_access_token'
const ENTREPRISE_USER_KEY = 'ms_entreprise_user'

type EntrepriseSessionUser = {
  id: string
  email: string
  role: string
  entreprise?: {
    id: string
    nom: string
    slug?: string
    actif?: boolean
  } | null
}

const accessToken = ref<string | null>(null)
const sessionUser = ref<EntrepriseSessionUser | null>(null)
let hydrated = false

export function hydrateEntrepriseSessionFromStorage() {
  if (!import.meta.client || hydrated) return
  hydrated = true
  accessToken.value = localStorage.getItem(ENTREPRISE_TOKEN_KEY)
  const raw = localStorage.getItem(ENTREPRISE_USER_KEY)
  if (raw) {
    try {
      sessionUser.value = JSON.parse(raw) as EntrepriseSessionUser
    } catch {
      sessionUser.value = null
    }
  }
}

export function setEntrepriseSession(token: string, user: EntrepriseSessionUser) {
  accessToken.value = token
  sessionUser.value = user
  if (import.meta.client) {
    localStorage.setItem(ENTREPRISE_TOKEN_KEY, token)
    localStorage.setItem(ENTREPRISE_USER_KEY, JSON.stringify(user))
  }
}

export function clearEntrepriseSession() {
  accessToken.value = null
  sessionUser.value = null
  if (import.meta.client) {
    localStorage.removeItem(ENTREPRISE_TOKEN_KEY)
    localStorage.removeItem(ENTREPRISE_USER_KEY)
  }
}

export function getEntrepriseAccessToken() {
  if (!hydrated && import.meta.client) hydrateEntrepriseSessionFromStorage()
  return accessToken.value
}

export function isEntrepriseAuthenticated() {
  if (!hydrated && import.meta.client) hydrateEntrepriseSessionFromStorage()
  return Boolean(accessToken.value)
}

export function useEntrepriseSession() {
  if (import.meta.client) hydrateEntrepriseSessionFromStorage()
  return {
    accessToken,
    sessionUser,
    isAuthenticated: computed(() => Boolean(accessToken.value)),
    setEntrepriseSession,
    clearEntrepriseSession,
    hydrateEntrepriseSessionFromStorage,
  }
}
