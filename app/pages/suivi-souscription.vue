<template>
  <div class="relative min-h-screen overflow-x-hidden bg-[#F5F6FA] text-slate-900">
    <header class="border-b border-slate-200/80 bg-white">
      <div class="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
        <NuxtLink to="/" class="flex items-center gap-2">
          <img
            src="/images/logo/mille-services-logo-bleu.svg"
            alt="1000 Services"
            class="h-9 w-auto"
          >
        </NuxtLink>
        <NuxtLink
          to="/espace-entreprise/login"
          class="rounded-full border border-[#020B51] px-4 py-2 text-sm font-semibold text-[#020B51]"
        >
          Espace entreprise
        </NuxtLink>
      </div>
    </header>

    <main class="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <h1 class="text-3xl font-extrabold tracking-tight text-[#020B51]">
        Suivre ma demande
      </h1>
      <p class="mt-2 text-sm text-slate-500">
        Entrez la référence reçue après votre souscription (ex. SOUS-2026-0142).
      </p>

      <form class="mt-6 flex flex-col gap-3 sm:flex-row" @submit.prevent="search">
        <input
          v-model="query"
          type="text"
          class="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold uppercase tracking-wide text-[#020B51] outline-none ring-[#4478FF] focus:ring-2"
          placeholder="SOUS-2026-0142"
        >
        <button
          type="submit"
          class="rounded-full bg-[#020B51] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#4478FF]"
          :disabled="loading"
        >
          {{ loading ? 'Recherche…' : 'Rechercher' }}
        </button>
      </form>

      <p v-if="errorMsg" class="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
        {{ errorMsg }}
      </p>

      <section
        v-if="result"
        class="mt-8 rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wide text-slate-400">Référence</p>
            <p class="mt-1 text-2xl font-extrabold text-[#020B51]">{{ result.reference }}</p>
          </div>
          <span
            class="rounded-full px-3 py-1 text-xs font-semibold"
            :class="result.statut === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-[#E8EEFF] text-[#2F6BFF]'"
          >
            {{ result.statut }}
          </span>
        </div>

        <dl class="mt-6 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt class="text-slate-400">Entreprise</dt>
            <dd class="font-semibold text-[#020B51]">{{ result.entrepriseNom }}</dd>
          </div>
          <div>
            <dt class="text-slate-400">Offre</dt>
            <dd class="font-semibold text-[#020B51]">{{ result.offre?.name }}</dd>
          </div>
          <div>
            <dt class="text-slate-400">Contact</dt>
            <dd class="font-semibold text-[#020B51]">{{ result.representant }}</dd>
          </div>
          <div>
            <dt class="text-slate-400">E-mail</dt>
            <dd class="font-semibold text-[#020B51]">{{ result.email }}</dd>
          </div>
        </dl>

        <ol class="mt-8 space-y-3">
          <li
            v-for="step in result.timeline"
            :key="step.statut"
            class="flex items-start gap-3 rounded-2xl px-3 py-2"
            :class="step.current ? 'bg-[#F3F5FF]' : ''"
          >
            <span
              class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
              :class="step.done || step.current ? 'bg-[#020B51] text-white' : 'bg-slate-200 text-slate-500'"
            >
              {{ step.done ? '✓' : '' }}
            </span>
            <div>
              <p class="text-sm font-semibold text-[#020B51]">{{ step.label }}</p>
            </div>
          </li>
        </ol>

        <p class="mt-6 rounded-2xl bg-[#F8F9FC] px-4 py-3 text-sm leading-relaxed text-slate-600">
          {{ result.message }}
        </p>

        <div v-if="result.statut === 'ACTIVE'" class="mt-6">
          <NuxtLink
            to="/espace-entreprise/login"
            class="inline-flex rounded-full bg-[#F6C431] px-5 py-2.5 text-sm font-semibold text-[#020B51]"
          >
            Ouvrir l'espace entreprise
          </NuxtLink>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { fetchEntreprisesApi } = useEntreprisesApi()

const query = ref(String(route.query.ref || '').trim().toUpperCase())
const loading = ref(false)
const errorMsg = ref('')
const result = ref<{
  reference: string
  entrepriseNom: string
  representant: string
  email: string
  statut: string
  message: string
  offre?: { name: string }
  timeline: Array<{ statut: string; label: string; done: boolean; current: boolean }>
} | null>(null)

async function search() {
  errorMsg.value = ''
  result.value = null
  const ref = query.value.trim().toUpperCase()
  if (!ref) {
    errorMsg.value = 'Saisissez une référence.'
    return
  }
  loading.value = true
  try {
    result.value = await fetchEntreprisesApi(`/entreprises/souscriptions/${encodeURIComponent(ref)}`)
  } catch {
    errorMsg.value = 'Aucune demande trouvée pour cette référence.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (query.value) void search()
})

useSeoMeta({
  title: 'Suivi de souscription — Mille Services',
  description: 'Suivez l’avancement de votre demande d’offre entreprise.',
})
</script>
