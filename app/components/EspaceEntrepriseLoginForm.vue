<template>
  <div class="min-h-screen bg-[#F5F6FA] font-[Poppins,system-ui,sans-serif] text-[#020B51]">
    <!-- Top bar (comme le prototype) -->
    <header
      class="sticky top-0 z-20 flex h-[62px] items-center justify-between border-b border-[#E4E6F0] bg-white/92 px-5 backdrop-blur-md sm:px-6"
    >
      <div class="flex items-center gap-3">
        <NuxtLink to="/">
          <img
            src="/images/logo/mille-services-logo-bleu.png"
            alt="1000 Services"
            class="h-[30px] w-auto object-contain"
          >
        </NuxtLink>
        <span class="hidden text-[13px] font-semibold text-[#5B6180] sm:inline">
          Espace entreprise
        </span>
      </div>
      <NuxtLink
        to="/offres-entreprises"
        class="inline-flex h-10 items-center gap-2 rounded-full border-[1.5px] border-[#E2E5EF] bg-white px-4 text-[13px] font-semibold text-[#020B51] transition hover:border-[#020B51]/30"
      >
        Voir les offres
      </NuxtLink>
    </header>

    <div class="relative px-4 py-7 sm:px-7 sm:py-8">
      <div
        class="pointer-events-none absolute inset-0 opacity-70"
        style="background-image:radial-gradient(#C9D2F0 1.2px,transparent 1.2px);background-size:24px 24px;-webkit-mask-image:linear-gradient(#000,transparent 75%);mask-image:linear-gradient(#000,transparent 75%)"
        aria-hidden="true"
      />

      <div
        class="relative mx-auto grid min-h-[calc(100vh-118px)] max-w-[1180px] gap-5 md:grid-cols-2"
      >
        <!-- Left brand panel -->
        <aside
          class="relative flex flex-col overflow-hidden rounded-[28px] bg-[#020B51] px-8 py-10 text-white sm:rounded-[36px] sm:px-12 sm:py-12"
        >
          <div
            class="pointer-events-none absolute -bottom-[120px] -right-[120px] h-[380px] w-[380px] rounded-full"
            style="background:radial-gradient(circle,rgba(74,125,242,.45),transparent 65%)"
            aria-hidden="true"
          />

          <img
            src="/images/logo/mille-services-logo-blanc-pour-fond-bleu.png"
            alt="1000 Services"
            class="relative z-[1] h-[46px] w-auto self-start object-contain"
          >

          <span
            class="relative z-[1] mt-10 inline-flex w-fit items-center gap-2 rounded-full border border-white/16 bg-white/[0.08] px-3.5 py-1.5 text-xs font-semibold text-white"
          >
            <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
            Espace entreprise
          </span>

          <h1 class="relative z-[1] mt-4 max-w-[460px] text-[clamp(2rem,3.6vw,2.75rem)] font-bold leading-[1.12]">
            Gérez les prestations de votre
            <span class="rounded-[14px] bg-[#FFC000] px-[0.22em] text-[#020B51]">entreprise</span>
          </h1>

          <ul class="relative z-[1] mt-8 flex flex-col gap-3">
            <li
              v-for="(item, idx) in features"
              :key="item"
              class="flex items-center gap-3 text-[15px] leading-snug"
            >
              <span
                class="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full"
                :class="idx % 2 === 0 ? 'bg-[#FFC000] text-[#020B51]' : 'bg-[#4A7DF2] text-white'"
                aria-hidden="true"
                v-html="featureIcons[idx]"
              />
              {{ item }}
            </li>
          </ul>

          <div class="relative z-[1] mt-auto flex flex-wrap gap-2.5 pt-8">
            <NuxtLink
              to="/offres-entreprises"
              class="inline-flex h-[42px] items-center justify-center rounded-full bg-[#FFC000] px-[18px] text-[13px] font-semibold text-[#020B51] transition hover:brightness-105"
            >
              Voir les offres
            </NuxtLink>
            <NuxtLink
              to="/"
              class="inline-flex h-[42px] items-center justify-center rounded-full bg-white/12 px-[18px] text-[13px] font-semibold text-white transition hover:bg-white/18"
            >
              Retour au site
            </NuxtLink>
          </div>
        </aside>

        <!-- Right auth card -->
        <section
          class="flex items-center justify-center rounded-[28px] border border-[#E8EBF5] bg-white px-5 py-10 sm:rounded-[28px] sm:px-10"
        >
          <div class="w-full max-w-[460px]">
            <h2 class="text-[30px] font-bold leading-tight tracking-tight text-[#020B51]">
              Bon retour parmi nous
            </h2>
            <p class="mt-1.5 text-sm text-[#5B6180]">
              Connectez-vous à l'espace de votre entreprise.
            </p>
            <p
              v-if="isLocalHost"
              class="mt-3 rounded-[12px] border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] leading-relaxed text-amber-900"
            >
              Mode local : utilisez
              <strong>http://localhost:3000</strong>
              (pas mille-services.com). Les comptes créés ici n’existent pas sur la prod.
            </p>

            <form
              class="mt-6"
              @submit.prevent="login"
            >
              <label class="mt-3.5 block">
                <span class="mb-1.5 block text-[13px] font-semibold text-[#020B51]">E-mail professionnel</span>
                <input
                  v-model="email"
                  type="email"
                  required
                  autocomplete="username"
                  class="h-[52px] w-full rounded-[14px] border border-[#E2E5EF] bg-white px-4 text-[15px] text-[#020B51] outline-none transition placeholder:text-[#8A8FA8] focus:border-[#020B51]"
                  placeholder="nom@entreprise.sn"
                >
              </label>

              <label class="mt-3.5 block">
                <span class="mb-1.5 block text-[13px] font-semibold text-[#020B51]">Mot de passe</span>
                <div class="relative">
                  <input
                    v-model="password"
                    :type="showPassword ? 'text' : 'password'"
                    required
                    autocomplete="current-password"
                    class="h-[52px] w-full rounded-[14px] border border-[#E2E5EF] bg-white px-4 pr-12 text-[15px] text-[#020B51] outline-none transition placeholder:text-[#8A8FA8] focus:border-[#020B51]"
                    placeholder="Votre mot de passe"
                  >
                  <button
                    type="button"
                    class="absolute inset-y-0 right-0 flex items-center px-3 text-[#8B8EA3] hover:text-[#020B51]"
                    :aria-label="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
                    @click="showPassword = !showPassword"
                  >
                    <svg v-if="!showPassword" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                    </svg>
                    <svg v-else class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  </button>
                </div>
              </label>

              <div class="mt-2.5 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  class="inline-flex items-center gap-2 text-[13px] font-medium text-[#020B51]"
                  @click="stayConnected = !stayConnected"
                >
                  <span
                    class="inline-flex h-5 w-5 items-center justify-center rounded-[6px] border-2"
                    :class="stayConnected ? 'border-[#020B51] bg-[#020B51] text-white' : 'border-[#C3C7D9] bg-white'"
                  >
                    <svg
                      v-if="stayConnected"
                      class="h-[11px] w-[11px]"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="3"
                      viewBox="0 0 24 24"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  Rester connecté
                </button>
                <button
                  type="button"
                  class="text-[13px] font-semibold text-[#2149C4] hover:underline"
                  @click="forgotOpen = !forgotOpen"
                >
                  Mot de passe oublié ?
                </button>
              </div>

              <div
                v-if="forgotOpen"
                class="mt-3 rounded-[14px] border border-[#DDE3FF] bg-[#F5F7FF] px-4 py-3 text-sm leading-relaxed text-[#4A5072]"
              >
                Contactez le support au
                <a href="tel:+221766444400" class="font-semibold text-[#2149C4]">+221 76 644 44 00</a>
                avec l’e-mail de votre compte pour réinitialiser votre mot de passe.
              </div>

              <p
                v-if="errorMsg"
                class="mt-4 flex items-start gap-2.5 rounded-[14px] bg-[#FDE8E8] px-3.5 py-3 text-[13px] font-semibold text-[#B42318]"
              >
                {{ errorMsg }}
              </p>

              <button
                type="submit"
                class="mt-[22px] inline-flex h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#020B51] text-sm font-semibold text-white transition hover:bg-[#2F6BFF] disabled:opacity-60"
                :disabled="loading"
              >
                {{ loading ? 'Connexion…' : 'Se connecter' }}
                <span class="-mr-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/18">
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </button>
            </form>

            <div
              v-if="savedAccounts.length"
              class="mt-[22px] border-t border-[#EEF0F6] pt-[18px]"
            >
              <p class="text-xs font-semibold text-[#5B6180]">
                Comptes enregistrés sur cet appareil
              </p>
              <div class="mt-2.5 flex flex-wrap gap-2">
                <button
                  v-for="acc in savedAccounts"
                  :key="acc.email"
                  type="button"
                  class="inline-flex items-center gap-2 rounded-full border bg-white py-1.5 pl-1.5 pr-3.5 text-[13px] font-semibold transition"
                  :class="email.toLowerCase() === acc.email.toLowerCase()
                    ? 'border-[#020B51]'
                    : 'border-[#E6E9F4] hover:border-[#020B51]/35'"
                  @click="useSavedAccount(acc)"
                >
                  <span
                    class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                    :style="{ background: avatarBg(acc.email), color: '#020B51' }"
                  >
                    {{ acc.initials }}
                  </span>
                  {{ acc.nom }}
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { fetchEntreprisesApi } = useEntreprisesApi()
const { setEntrepriseSession } = useEntrepriseSession()

const SAVED_KEY = 'ms_entreprise_saved_accounts'
const routeSlug = computed(() =>
  typeof route.params.slug === 'string' ? route.params.slug.trim().toLowerCase() : '',
)

const email = ref('')
const password = ref('')
const stayConnected = ref(true)
const showPassword = ref(false)
const forgotOpen = ref(false)
const loading = ref(false)
const errorMsg = ref('')
const isLocalHost = computed(() => {
  if (!import.meta.client) return false
  const h = window.location.hostname
  return h === 'localhost' || h === '127.0.0.1' || h === '[::1]'
})

type SavedAccount = { email: string; nom: string; initials: string; slug?: string }
const savedAccounts = ref<SavedAccount[]>([])

const features = [
  'Créez et suivez vos demandes de prestation',
  "Consultez les rapports d'intervention",
  'Payez vos factures en ligne',
]

const featureIcons = [
  `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg>`,
  `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>`,
  `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M6 15h4"/></svg>`,
]

const AVATAR_COLORS = ['#FFE08A', '#C9D7FF', '#D4F5E4', '#FFD4E0', '#E8DEFF']

function avatarBg(seed: string) {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h + seed.charCodeAt(i) * (i + 1)) % AVATAR_COLORS.length
  return AVATAR_COLORS[h]
}

function initialsFrom(nom: string, mail: string) {
  const parts = nom.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  if (parts[0]?.length) return parts[0].slice(0, 2).toUpperCase()
  return mail.slice(0, 2).toUpperCase()
}

function loadSavedAccounts() {
  if (!import.meta.client) return
  try {
    const raw = localStorage.getItem(SAVED_KEY)
    savedAccounts.value = raw ? (JSON.parse(raw) as SavedAccount[]) : []
  } catch {
    savedAccounts.value = []
  }
}

function rememberAccount(user: {
  email: string
  entreprise?: { nom?: string; slug?: string } | null
}) {
  if (!import.meta.client || !stayConnected.value) return
  const nom = user.entreprise?.nom || user.email
  const next: SavedAccount = {
    email: user.email,
    nom,
    initials: initialsFrom(nom, user.email),
    slug: user.entreprise?.slug || undefined,
  }
  const others = savedAccounts.value.filter((a) => a.email !== next.email)
  savedAccounts.value = [next, ...others].slice(0, 4)
  localStorage.setItem(SAVED_KEY, JSON.stringify(savedAccounts.value))
}

function useSavedAccount(acc: SavedAccount) {
  email.value = acc.email
  password.value = ''
}

function extractLoginError(e: unknown): string {
  const err = e as {
    statusCode?: number
    status?: number
    data?: { message?: string | string[]; statusMessage?: string }
    message?: string
    statusMessage?: string
  }
  const status = Number(err?.statusCode ?? err?.status ?? 0)
  const raw = err?.data?.message ?? err?.statusMessage ?? err?.message
  const msg = Array.isArray(raw) ? raw.join(' ') : String(raw || '').trim()
  if (!status || status === 0) {
    return 'Impossible de joindre l’API locale. Vérifiez que le backend tourne sur http://127.0.0.1:3001.'
  }
  if (msg) return msg
  return 'Identifiants incorrects.'
}

async function login() {
  errorMsg.value = ''
  loading.value = true
  try {
    const res = await fetchEntreprisesApi<{
      access_token: string
      user: {
        id: string
        email: string
        role: string
        entreprise?: { id: string; nom: string; slug?: string; actif?: boolean } | null
      }
    }>('/auth/login', {
      method: 'POST',
      body: {
        email: email.value.trim().toLowerCase(),
        password: password.value.trim(),
        role: 'ENTREPRISE',
      },
    })
    if (!res?.access_token || !res?.user) {
      throw new Error('Réponse de connexion invalide.')
    }
    if (res.user.role !== 'ENTREPRISE') {
      throw new Error('Accès réservé aux comptes entreprise.')
    }
    if (!res.user.entreprise?.id) {
      throw new Error(
        'Espace entreprise introuvable pour ce compte. Contactez le support.',
      )
    }
    const userSlug = (res.user.entreprise?.slug || '').trim().toLowerCase()
    if (routeSlug.value && userSlug && routeSlug.value !== userSlug) {
      throw new Error(
        `Ce compte appartient à l’espace « ${userSlug} », pas à « ${routeSlug.value} ».`,
      )
    }
    setEntrepriseSession(res.access_token, res.user)
    rememberAccount(res.user)
    const target = userSlug || routeSlug.value
    await navigateTo(target ? `/espace-entreprise/${target}` : '/espace-entreprise')
  } catch (e: unknown) {
    errorMsg.value = extractLoginError(e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadSavedAccounts()
  if (email.value === '' && savedAccounts.value[0]) {
    email.value = savedAccounts.value[0].email
  }
})

useSeoMeta({
  title: 'Connexion espace entreprise — Mille Services',
  description: 'Connectez-vous à votre espace entreprise Mille Services.',
})
</script>
