<template>
  <div
    class="relative min-h-screen bg-[#F3F4F8] font-[Poppins,system-ui,sans-serif] text-[#020B51]"
    aria-labelledby="superviseur-login-heading"
  >
    <div
      class="pointer-events-none absolute inset-0 opacity-[0.55]"
      style="
        background-image: radial-gradient(circle, #c5c9d8 1px, transparent 1px);
        background-size: 18px 18px;
      "
      aria-hidden="true"
    />

    <header class="relative z-10 flex h-[64px] items-center border-b border-[#E6E8F0] bg-white px-5 sm:px-8">
      <NuxtLink to="/">
        <img
          src="/images/logo/mille-services-logo-bleu.png"
          alt="1000 Services"
          class="h-[28px] w-auto object-contain sm:h-[32px]"
          width="140"
          height="32"
          loading="eager"
        >
      </NuxtLink>
      <span class="ml-3 hidden text-[13px] font-semibold text-[#5B6180] sm:inline">
        Espace superviseur
      </span>
    </header>

    <main class="relative z-10 mx-auto flex w-full max-w-[1120px] items-center px-4 py-8 sm:px-6 lg:min-h-[calc(100vh-64px)] lg:py-10">
      <div class="grid w-full gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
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
              Contrôle qualité terrain
            </span>

            <h1 class="mt-8 max-w-[18ch] text-[34px] font-extrabold leading-[1.15] tracking-tight sm:text-[42px]">
              <span class="block">Vérifiez les</span>
              <span class="mt-2 inline-block rounded-[12px] bg-[#FFE34A] px-3 py-1 text-[#111827]">
                prestations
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

        <section
          class="rounded-[28px] bg-white px-6 py-8 shadow-[0_24px_60px_rgba(15,23,42,0.08)] sm:px-9 sm:py-10"
        >
          <h2
            id="superviseur-login-heading"
            class="text-[34px] font-extrabold tracking-tight text-[#020B51] sm:text-[40px]"
          >
            Connexion
          </h2>
          <p class="mt-2 text-[14px] leading-relaxed text-[#8B8EA3]">
            Accédez à votre file de contrôles qualité Mille Services.
          </p>

          <p
            v-if="isLocalHost"
            class="mt-4 rounded-[12px] border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] leading-relaxed text-amber-900"
          >
            Mode local : utilisez
            <strong>http://localhost:3000</strong>
            . Les comptes créés ici n’existent pas sur la prod.
          </p>

          <form class="mt-8" @submit.prevent="submitLogin">
            <div class="space-y-5">
              <div>
                <label
                  for="email"
                  class="mb-2 block text-[13px] font-semibold text-[#5B6180]"
                >
                  E-mail
                </label>
                <input
                  id="email"
                  v-model="email"
                  type="email"
                  placeholder="superviseur@mille-services.com"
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
                <input
                  id="password"
                  v-model="password"
                  type="password"
                  placeholder="••••••••"
                  class="h-[52px] w-full rounded-[14px] border border-[#E4E6F0] bg-white px-4 text-[15px] text-[#020B51] outline-none transition placeholder:text-[#B0B4C7] focus:border-[#020B51] focus:ring-2 focus:ring-[#020B51]/15"
                  autocomplete="current-password"
                  required
                >
              </div>
            </div>

            <p
              v-if="errorMessage"
              class="mt-4 rounded-[12px] border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] text-rose-700"
              role="alert"
            >
              {{ errorMessage }}
            </p>

            <button
              type="submit"
              class="mt-6 flex h-[52px] w-full items-center justify-center rounded-full bg-[#020B51] text-[15px] font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
              :disabled="isSubmitting"
            >
              {{ isSubmitting ? 'Connexion…' : 'Se connecter' }}
            </button>
          </form>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: false,
  pageTransition: false,
})

const config = useRuntimeConfig()
const { fetchSuperviseurApi } = useSuperviseurApi()

const email = ref('')
const password = ref('')
const isSubmitting = ref(false)
const errorMessage = ref('')

const isLocalHost = computed(() => {
  if (!import.meta.client) return false
  const host = window.location.hostname
  return host === 'localhost' || host === '127.0.0.1'
})

const features = [
  {
    label: 'File des contrôles à vérifier',
    bg: '#FF8A3D',
    fg: '#FFFFFF',
    icon: `<svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/></svg>`,
  },
  {
    label: 'Valider ou signaler une anomalie',
    bg: '#3D6BFF',
    fg: '#FFFFFF',
    icon: `<svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"/></svg>`,
  },
  {
    label: 'Affectation équitable automatique',
    bg: '#FFE34A',
    fg: '#111827',
    icon: `<svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z"/></svg>`,
  },
]

function messageFromApiError(err: unknown): string | null {
  if (!err || typeof err !== 'object') return null
  const e = err as {
    data?: { message?: string | string[] }
    message?: string
    statusCode?: number
    status?: number
  }
  const status = Number(e.statusCode ?? e.status ?? 0)
  const raw = e.data?.message ?? e.message
  if (typeof raw === 'string' && raw.trim()) return raw.trim()
  if (Array.isArray(raw) && raw.length) return raw.filter(Boolean).join(', ')
  if (!status) {
    return 'Impossible de joindre l’API. Vérifiez que le backend tourne.'
  }
  return null
}

async function submitLogin() {
  if (isSubmitting.value) return
  errorMessage.value = ''
  isSubmitting.value = true

  try {
    const response = await fetchSuperviseurApi<{
      access_token: string
      user: {
        id: string
        email: string
        role: string
        displayName?: string | null
        superviseur?: {
          id: string
          displayName: string
          telephone?: string | null
          actif?: boolean
          zones?: string[]
        } | null
      }
    }>('/auth/login', {
      method: 'POST',
      body: {
        email: email.value.trim().toLowerCase(),
        password: password.value.trim(),
        role: 'SUPERVISEUR',
      },
      token: null,
    })

    if (!response?.access_token || !response?.user) {
      throw new Error('Réponse de connexion invalide')
    }
    if (response.user.role !== 'SUPERVISEUR') {
      throw new Error('Accès réservé aux comptes superviseur')
    }
    if (!response.user.superviseur?.id) {
      throw new Error(
        'Profil superviseur introuvable pour ce compte. Contactez l’administration.',
      )
    }

    setSuperviseurSession(response.access_token, {
      id: response.user.id,
      email: response.user.email,
      role: response.user.role,
      displayName:
        response.user.superviseur.displayName ||
        response.user.displayName ||
        response.user.email,
      superviseur: response.user.superviseur,
    })

    await navigateTo('/espace-superviseur')
  } catch (err: unknown) {
    errorMessage.value =
      messageFromApiError(err) ??
      'Connexion impossible. Vérifiez vos identifiants.'
  } finally {
    isSubmitting.value = false
  }
}

useSeoMeta({
  title: 'Connexion espace superviseur — Mille Services',
  description: 'Connectez-vous à l’espace superviseur Mille Services.',
})
</script>
