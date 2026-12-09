const SUPERVISEUR_TOKEN_KEY = 'ms_superviseur_access_token'
const SUPERVISEUR_USER_KEY = 'ms_superviseur_user'

export type SuperviseurSessionUser = {
  id: string
  email: string
  role: string
  displayName?: string | null
  superviseur?: {
    id: string
    displayName: string
    telephone?: string | null
    actif?: boolean
    disponible?: boolean
    zones?: string[]
  } | null
}

const accessToken = ref<string | null>(null)
const sessionUser = ref<SuperviseurSessionUser | null>(null)
let hydrated = false

export function hydrateSuperviseurSessionFromStorage() {
  if (!import.meta.client || hydrated) return
  hydrated = true
  accessToken.value = localStorage.getItem(SUPERVISEUR_TOKEN_KEY)
  const raw = localStorage.getItem(SUPERVISEUR_USER_KEY)
  if (raw) {
    try {
      sessionUser.value = JSON.parse(raw) as SuperviseurSessionUser
    } catch {
      sessionUser.value = null
    }
  }
}

export function setSuperviseurSession(
  token: string,
  user: SuperviseurSessionUser,
) {
  accessToken.value = token
  sessionUser.value = user
  if (import.meta.client) {
    localStorage.setItem(SUPERVISEUR_TOKEN_KEY, token)
    localStorage.setItem(SUPERVISEUR_USER_KEY, JSON.stringify(user))
  }
}

export function clearSuperviseurSession() {
  accessToken.value = null
  sessionUser.value = null
  if (import.meta.client) {
    localStorage.removeItem(SUPERVISEUR_TOKEN_KEY)
    localStorage.removeItem(SUPERVISEUR_USER_KEY)
  }
}

export function getSuperviseurAccessToken() {
  if (!hydrated && import.meta.client) hydrateSuperviseurSessionFromStorage()
  return accessToken.value
}

export function isSuperviseurAuthenticated() {
  if (!hydrated && import.meta.client) hydrateSuperviseurSessionFromStorage()
  return (
    Boolean(accessToken.value) &&
    sessionUser.value?.role === 'SUPERVISEUR'
  )
}

export function useSuperviseurSession() {
  if (import.meta.client) hydrateSuperviseurSessionFromStorage()
  return {
    accessToken,
    sessionUser,
    isAuthenticated: computed(
      () =>
        Boolean(accessToken.value) &&
        sessionUser.value?.role === 'SUPERVISEUR',
    ),
    setSuperviseurSession,
    clearSuperviseurSession,
    hydrateSuperviseurSessionFromStorage,
  }
}
