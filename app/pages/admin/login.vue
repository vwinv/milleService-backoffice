<template>
  <div
    class="relative min-h-screen bg-[#F3F4F8] font-[Poppins,system-ui,sans-serif] text-[#020B51]"
    aria-labelledby="admin-login-heading"
  >
    <!-- Fond pointillé -->
    <div
      class="pointer-events-none absolute inset-0 opacity-[0.55]"
      style="
        background-image: radial-gradient(circle, #c5c9d8 1px, transparent 1px);
        background-size: 18px 18px;
      "
      aria-hidden="true"
    />

    <header class="relative z-10 flex h-[64px] items-center border-b border-[#E6E8F0] bg-white px-5 sm:px-8">
      <img
        src="/images/logo/mille-services-logo-bleu.png"
        alt="1000 Services"
        class="h-[28px] w-auto object-contain sm:h-[32px]"
        width="140"
        height="32"
        loading="eager"
      >
    </header>

    <main class="relative z-10 mx-auto flex w-full max-w-[1120px] items-center px-4 py-8 sm:px-6 lg:min-h-[calc(100vh-64px)] lg:py-10">
      <div class="grid w-full gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
        <!-- Panneau gauche -->
        <aside
          class="relative overflow-hidden rounded-[28px] bg-[#020B51] px-7 py-8 text-white shadow-[0_24px_60px_rgba(2,11,81,0.18)] sm:px-9 sm:py-10"
        >
          <div
            class="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-[#3D6BFF]/35 blur-3xl"
            aria-hidden="true"
          />
          <div
            class="pointer-events-none absolute bottom-10 right-8 h-40 w-40 rounded-full bg-[#6B8CFF]/25 blur-2xl"
            aria-hidden="true"
          />

          <div class="relative">
            <img
              src="/images/logo/mille-services-logo-blanc-pour-fond-bleu.png"
              alt="1000 Services"
              class="h-[34px] w-auto object-contain sm:h-[38px]"
              width="160"
              height="38"
              loading="eager"
            >

            <span
              class="mt-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0B1866] px-3.5 py-1.5 text-[12px] font-semibold text-white/90"
            >
              <i class="h-2 w-2 rounded-full bg-[#FF8A3D]" aria-hidden="true" />
              Dashboard de gestion
            </span>

            <h1 class="mt-8 max-w-[16ch] text-[34px] font-extrabold leading-[1.15] tracking-tight sm:text-[42px]">
              <span class="block">Pilotez toute la</span>
              <span
                class="mt-2 inline-block rounded-[12px] bg-[#FFE34A] px-3 py-1 text-[#111827]"
              >
                plateforme
              </span>
            </h1>

            <ul class="mt-10 space-y-5">
              <li
                v-for="item in features"
                :key="item.label"
                class="flex items-center gap-3.5"
              >
                <span
                  class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
                  :style="{ background: item.bg, color: item.fg }"
                  v-html="item.icon"
                />
                <span class="text-[15px] font-medium leading-snug text-white/95">
                  {{ item.label }}
                </span>
              </li>
            </ul>
          </div>
        </aside>

        <!-- Panneau droit -->
        <section
          class="rounded-[28px] bg-white px-6 py-8 shadow-[0_24px_60px_rgba(15,23,42,0.08)] sm:px-9 sm:py-10"
        >
          <h2
            id="admin-login-heading"
            class="text-[34px] font-extrabold tracking-tight text-[#020B51] sm:text-[40px]"
          >
            Bonjour
          </h2>
          <p class="mt-2 text-[14px] leading-relaxed text-[#8B8EA3]">
            Connectez-vous à l’espace d’administration Mille Services.
          </p>

          <form class="mt-8" @submit.prevent="submitLogin">
            <div class="space-y-5">
              <div>
                <label
                  for="email"
                  class="mb-2 block text-[13px] font-semibold text-[#5B6180]"
                >
                  E-mail professionnel
                </label>
                <input
                  id="email"
                  v-model="email"
                  type="email"
                  placeholder="admin@mille-services.com"
                  class="h-[52px] w-full rounded-[14px] border border-[#E4E6F0] bg-white px-4 text-[15px] text-[#020B51] outline-none transition placeholder:text-[#B0B4C7] focus:border-[#020B51] focus:ring-2 focus:ring-[#020B51]/15"
                  autocomplete="email"
                  required
                >
              </div>

              <div>
                <label
                  for="password"
                  class="mb-2 block text-[13px] font-semibold text-[#5B6180]"
                >
                  Mot de passe
                </label>
                <div class="relative">
                  <input
                    id="password"
                    v-model="password"
                    :type="showPassword ? 'text' : 'password'"
                    placeholder="••••••••"
                    class="h-[52px] w-full rounded-[14px] border border-[#E4E6F0] bg-white px-4 pr-12 text-[15px] text-[#020B51] outline-none transition placeholder:text-[#B0B4C7] focus:border-[#020B51] focus:ring-2 focus:ring-[#020B51]/15"
                    autocomplete="current-password"
                    required
                  >
                  <button
                    type="button"
                    class="absolute inset-y-0 right-0 inline-flex w-12 items-center justify-center text-[#8B8EA3] hover:text-[#020B51]"
                    aria-label="Afficher ou masquer le mot de passe"
                    @click="showPassword = !showPassword"
                  >
                    <svg
                      class="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              class="mt-7 inline-flex h-[54px] w-full items-center justify-center gap-3 rounded-[16px] bg-[#020B51] text-[15px] font-semibold text-white transition hover:bg-[#0a1668] disabled:cursor-not-allowed disabled:opacity-60"
              :disabled="isSubmitting"
            >
              <span>{{ isSubmitting ? 'Connexion…' : 'Se connecter' }}</span>
              <span
                class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15"
                aria-hidden="true"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                </svg>
              </span>
            </button>

            <p
              v-if="errorMessage"
              class="mt-4 text-center text-sm font-medium text-red-500"
            >
              {{ errorMessage }}
            </p>
          </form>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
const config = useRuntimeConfig()
const router = useRouter()
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')

const features = [
  {
    label: 'Entreprises clientes et souscriptions',
    bg: '#FF8A3D',
    fg: '#FFFFFF',
    icon: `<svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 21h16.5M5.25 21V8.25L12 3l6.75 5.25V21M9 21v-6h6v6"/></svg>`,
  },
  {
    label: 'Demandes, superviseurs et prestataires',
    bg: '#3D6BFF',
    fg: '#FFFFFF',
    icon: `<svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 7.5h15M4.5 12h15M4.5 16.5h10.5"/></svg>`,
  },
  {
    label: 'Facturation, commissions et paramétrages',
    bg: '#FFE34A',
    fg: '#111827',
    icon: `<svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 8.25h19.5M4.5 5.25h15A1.5 1.5 0 0 1 21 6.75v10.5a1.5 1.5 0 0 1-1.5 1.5h-15a1.5 1.5 0 0 1-1.5-1.5V6.75a1.5 1.5 0 0 1 1.5-1.5Z"/></svg>`,
  },
]

type LoginApiResponse = {
  access_token?: string
  data?: {
    access_token?: string
    user?: {
      role?: string
      email?: string
      isAdministrateur?: boolean
      displayName?: string | null
    }
  }
  user?: {
    role?: string
    email?: string
    isAdministrateur?: boolean
    displayName?: string | null
  }
}

function messageFromApiError(err: unknown): string | null {
  if (!err || typeof err !== 'object') return null
  const e = err as {
    data?: { message?: string | string[] }
    message?: string
  }
  const raw = e.data?.message ?? e.message
  if (typeof raw === 'string' && raw.trim()) return raw.trim()
  if (Array.isArray(raw) && raw.length) return raw.filter(Boolean).join(', ')
  return null
}

async function tryAdminLogin(baseURL: string): Promise<LoginApiResponse> {
  return $fetch<LoginApiResponse>('/auth/login', {
    method: 'POST',
    baseURL,
    body: {
      email: email.value,
      password: password.value,
      role: 'ADMIN',
    },
  })
}

function adminLoginCandidateBases(configuredBase: string): string[] {
  const localBases = [
    'http://127.0.0.1:3001',
    'http://localhost:3001',
  ]
  const prodBase = 'https://milleservice-backend-aacp.onrender.com'
  const apiBase = configuredBase || (import.meta.dev ? localBases[0] : prodBase)
  return import.meta.dev ? [...localBases, apiBase] : [apiBase, ...localBases]
}

async function submitLogin() {
  if (isSubmitting.value) return
  errorMessage.value = ''
  isSubmitting.value = true

  try {
    const configuredBase = String(config.public.apiBase ?? '').trim()
    const candidateBases = adminLoginCandidateBases(configuredBase)
    let response: LoginApiResponse | null = null
    let lastError: unknown = null

    for (const base of candidateBases) {
      try {
        response = await tryAdminLogin(base)
        break
      } catch (err) {
        lastError = err
      }
    }

    if (!response) throw lastError ?? new Error('Aucune API disponible')

    const accessToken = response.access_token ?? response.data?.access_token
    const user = response.user ?? response.data?.user
    const userRole = user?.role
    const userEmail = user?.email
    const isAdministrateur = Boolean(user?.isAdministrateur)

    if (!accessToken || userRole !== 'ADMIN') {
      throw new Error('Connexion admin invalide')
    }

    const displayName =
      user?.displayName?.trim() ||
      userEmail?.trim() ||
      email.value.trim() ||
      'Admin'
    setAdminSession({
      accessToken,
      displayName,
      isAdministrateur,
      remember: true,
    })

    await router.push('/admin')
  } catch (err: unknown) {
    const fromApi = messageFromApiError(err)
    errorMessage.value =
      fromApi ??
      'Connexion impossible. Vérifiez les identifiants et que l’API backend est démarrée.'
    console.error(err)
  } finally {
    isSubmitting.value = false
  }
}

useHead({
  title: 'Connexion',
})
</script>
