<template>
  <div class="relative min-h-screen overflow-x-hidden bg-[#F4F6FB] text-slate-900">
    <div class="landing-dots landing-dots-motion pointer-events-none absolute inset-0 z-0" aria-hidden="true" />

    <header class="relative z-50 px-3 pt-4 sm:px-5 sm:pt-5 lg:px-6 xl:px-8">
      <div
        class="mx-auto flex max-w-[1280px] items-center gap-2 rounded-[1.6rem] border border-slate-200/70 bg-white px-2.5 py-2 shadow-[0_12px_36px_-16px_rgba(2,11,81,0.22)] sm:gap-3 sm:px-3 sm:py-2.5"
      >
        <NuxtLink to="/#home" class="flex shrink-0 items-center pl-1" aria-label="1000 Services — Accueil">
          <img
            src="/images/logo/mille-services-logo-bleu.svg"
            alt="1000 Services"
            class="h-8 w-auto object-contain object-left sm:h-9"
            width="160"
            height="40"
            loading="eager"
          >
        </NuxtLink>
        <nav class="hidden min-w-0 flex-1 items-center justify-center gap-0.5 lg:flex" aria-label="Navigation">
          <NuxtLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="rounded-full px-2.5 py-1.5 text-[13px] font-medium transition-colors xl:px-3"
            :class="
              item.active
                ? 'bg-[#E8EEFF] font-semibold text-[#020B51]'
                : 'text-[#8B8EA3] hover:bg-slate-50 hover:text-[#020B51]'
            "
          >
            {{ item.label }}
          </NuxtLink>
        </nav>
        <div class="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <a
            :href="APP_STORE_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="md-btn-motion md-shine hidden items-center justify-center rounded-full bg-[#020B51] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#4478FF] sm:inline-flex lg:px-4 lg:text-sm"
          >
            Télécharger l’app
          </a>
          <NuxtLink
            to="/espace-entreprise"
            class="hidden items-center justify-center rounded-full border border-[#020B51] bg-white px-3.5 py-2 text-xs font-semibold text-[#020B51] transition hover:bg-[#020B51]/5 md:inline-flex lg:px-4 lg:text-sm"
          >
            Espace entreprise
          </NuxtLink>
        </div>
      </div>
    </header>

    <main class="relative z-10">
      <!-- Hero -->
      <section class="px-3 pb-10 pt-10 sm:px-4 sm:pb-12 sm:pt-14 lg:px-5">
        <div class="mx-auto max-w-[1280px]">
          <NuxtLink
            to="/#entreprises"
            class="inline-flex items-center text-sm font-semibold text-[#4478FF] transition hover:text-[#020B51]"
          >
            ← Retour à l’accueil
          </NuxtLink>

          <div class="mt-6 grid items-end gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-10">
            <div>
              <span
                class="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-[0.8rem] font-semibold text-[#020B51]"
              >
                <span class="md-pulse-dot h-2 w-2 rounded-full bg-[#F6C431]" aria-hidden="true" />
                Offres entreprises
              </span>
              <h1 class="md-reveal mt-5 text-[2rem] font-extrabold leading-[1.1] tracking-tight text-[#020B51] sm:text-[2.75rem] lg:text-[3.5rem]">
                Une formule pour chaque
                <span class="mt-2 inline-block rounded-[14px] bg-[#4478FF] px-3 py-1 text-white">
                  entreprise
                </span>
              </h1>
            </div>
            <div class="md-reveal" style="--reveal-delay: 0.12s">
              <p class="text-base leading-relaxed text-[#4A5072]">
                Entretien, maintenance, sécurité : choisissez la formule adaptée à vos locaux.
                Tous les prix sont hors taxes, sans frais de mise en service.
              </p>
              <div class="mt-5 flex flex-wrap gap-3">
                <a
                  href="#comparer"
                  class="md-btn-motion md-shine inline-flex items-center gap-2 rounded-full bg-[#020B51] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#4478FF]"
                >
                  Comparer les offres
                  <span class="md-arrow inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/60" aria-hidden="true">
                    <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </a>
                <a
                  href="tel:+221766444400"
                  class="md-btn-motion inline-flex items-center justify-center rounded-full border border-[#020B51] bg-white px-5 py-3 text-sm font-semibold text-[#020B51] transition hover:bg-[#020B51]/5"
                >
                  Suivre une demande
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Cards offres -->
      <section class="px-3 pb-12 sm:px-4 lg:px-5">
        <div class="mx-auto grid max-w-[1280px] gap-4 lg:grid-cols-3 lg:gap-5 lg:items-stretch">
          <article
            v-for="(offre, idx) in offresEntreprises"
            :id="`offre-${offre.id}`"
            :key="offre.id"
            class="md-reveal md-card-motion relative flex flex-col overflow-hidden rounded-[2rem] border p-3 pb-6 sm:rounded-[2rem]"
            :style="{ '--reveal-delay': `${0.08 + idx * 0.1}s` }"
            :class="
              offre.featured
                ? 'border-[#020B51] bg-[#020B51] text-white'
                : 'border-slate-200/90 bg-white text-[#020B51]'
            "
          >
            <span
              v-if="offre.featured"
              class="absolute right-5 top-5 z-[2] rounded-full bg-[#F6C431] px-3 py-1 text-xs font-bold text-[#020B51]"
            >
              {{ offre.tag }}
            </span>

            <div
              class="flex h-[140px] items-center justify-center rounded-[1.4rem]"
              :class="offre.featured ? 'bg-white/10' : 'bg-[#F3F5FC]'"
              aria-hidden="true"
              v-html="offre.featured ? buildingIconDark : buildingIconLight"
            />

            <div class="flex flex-1 flex-col px-3.5 pt-5 sm:px-4">
              <p
                class="text-xs font-bold uppercase tracking-wide"
                :class="offre.featured ? 'text-[#F6C431]' : 'text-[#4478FF]'"
              >
                {{ offre.featured ? 'Plusieurs sites' : offre.tag }}
              </p>
              <h2 class="mt-1 text-2xl font-extrabold tracking-tight">
                Offre {{ offre.name }}
              </h2>
              <p
                class="mt-2 min-h-[4.5rem] text-sm leading-relaxed"
                :class="offre.featured ? 'text-white/75' : 'text-[#6B6F82]'"
              >
                {{ offre.desc }}
              </p>

              <div
                class="mt-4 border-y py-4"
                :class="offre.featured ? 'border-white/15' : 'border-slate-100'"
              >
                <p class="text-[1.85rem] font-extrabold leading-none tracking-tight">
                  {{ offre.priceLabel }}
                  <span
                    v-if="offre.id !== 'sur'"
                    class="text-base font-semibold"
                  > F</span>
                </p>
                <p
                  class="mt-1 text-sm"
                  :class="offre.featured ? 'text-white/65' : 'text-[#8B8EA3]'"
                >
                  {{ offre.unit }}
                </p>
              </div>

              <p class="mt-5 text-[13px] font-bold">Prestations incluses</p>
              <ul class="mt-2.5 space-y-2.5">
                <li
                  v-for="item in offre.included"
                  :key="item"
                  class="flex items-start gap-2.5 text-[13px] leading-snug"
                >
                  <span
                    class="mt-0.5 inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                    :class="offre.featured ? 'bg-[#F6C431] text-[#020B51]' : 'bg-[#E3F6EA] text-[#1E7A4A]'"
                    aria-hidden="true"
                  >✓</span>
                  {{ item }}
                </li>
              </ul>

              <p class="mt-5 text-[13px] font-bold">Conditions et modalités</p>
              <ul class="mt-2.5 space-y-2.5">
                <li
                  v-for="item in offre.conditions"
                  :key="item"
                  class="flex items-start gap-2.5 text-[13px] leading-snug"
                  :class="offre.featured ? 'text-white/75' : 'text-[#6B6F82]'"
                >
                  <span
                    class="mt-0.5 inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                    :class="offre.featured ? 'bg-white/10 text-white' : 'bg-[#F1F2F8] text-[#020B51]'"
                    aria-hidden="true"
                  >i</span>
                  {{ item }}
                </li>
              </ul>

              <p class="mt-5 text-[13px] font-bold">Avantages</p>
              <ul class="mt-2.5 space-y-2.5">
                <li
                  v-for="item in offre.advantages"
                  :key="item"
                  class="flex items-start gap-2.5 text-[13px] leading-snug"
                >
                  <span
                    class="mt-0.5 inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                    :class="offre.featured ? 'bg-[#F6C431] text-[#020B51]' : 'bg-[#E3F6EA] text-[#1E7A4A]'"
                    aria-hidden="true"
                  >✓</span>
                  {{ item }}
                </li>
              </ul>

              <NuxtLink
                :to="`/souscrire?offre=${offre.id}`"
                class="md-btn-motion md-shine mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold transition"
                :class="
                  offre.featured
                    ? 'bg-[#F6C431] text-[#020B51] hover:bg-[#ffd24a]'
                    : 'bg-[#020B51] text-white hover:bg-[#4478FF]'
                "
              >
                {{ offre.cta }}
                <span
                  class="md-arrow inline-flex h-7 w-7 items-center justify-center rounded-full"
                  :class="offre.featured ? 'bg-[#020B51] text-white' : 'border border-white/60'"
                  aria-hidden="true"
                >
                  <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </NuxtLink>
            </div>
          </article>
        </div>
      </section>

      <!-- Comparer -->
      <section id="comparer" class="scroll-mt-28 px-3 pb-16 sm:px-4 lg:px-5">
        <div class="md-reveal mx-auto max-w-[1280px] overflow-hidden rounded-[2rem] bg-white p-5 sm:rounded-[2.5rem] sm:p-8 lg:p-10">
          <div class="mb-6 flex flex-wrap items-end justify-between gap-3">
            <h2 class="text-2xl font-extrabold tracking-tight text-[#020B51] sm:text-3xl">
              Comparer les
              <span class="inline-block rounded-[10px] bg-[#F6C431] px-2.5 py-0.5 text-[#020B51]">
                offres
              </span>
            </h2>
            <p class="text-sm text-[#8B8EA3]">
              Prix hors taxes · données d’exemple à valider
            </p>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full min-w-[720px] border-separate border-spacing-0 text-sm">
              <thead>
                <tr>
                  <th class="w-[34%] border-b border-slate-100 px-4 py-4 text-left font-semibold text-[#020B51]" />
                  <th
                    v-for="offre in offresEntreprises"
                    :key="`h-${offre.id}`"
                    class="border-b border-slate-100 px-4 py-4 text-center font-extrabold text-[#020B51]"
                    :class="offre.featured ? 'bg-[#F3F5FF]' : ''"
                  >
                    <div class="flex flex-col items-center gap-1">
                      <span>{{ offre.name }}</span>
                      <span class="text-xs font-semibold text-[#6B6F82]">
                        {{ offre.id === 'sur' ? 'Sur devis' : `${offre.priceLabel} F / mois` }}
                      </span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, idx) in offresComparaison" :key="row[0]">
                  <td class="border-b border-slate-100 px-4 py-3.5 text-left font-medium text-[#020B51]">
                    {{ row[0] }}
                  </td>
                  <td
                    v-for="(cell, cIdx) in row.slice(1)"
                    :key="`${idx}-${cIdx}`"
                    class="border-b border-slate-100 px-4 py-3.5 text-center text-[#4A5072]"
                    :class="cIdx === 1 ? 'bg-[#F3F5FF]' : ''"
                  >
                    {{ cell }}
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td class="px-4 py-5" />
                  <td
                    v-for="offre in offresEntreprises"
                    :key="`cta-${offre.id}`"
                    class="px-4 py-5 text-center"
                    :class="offre.featured ? 'bg-[#F3F5FF]' : ''"
                  >
                    <NuxtLink
                      :to="`/souscrire?offre=${offre.id}`"
                      class="md-btn-motion inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold transition"
                      :class="
                        offre.featured
                          ? 'bg-[#F6C431] text-[#020B51] hover:bg-[#ffd24a]'
                          : 'border border-[#020B51] text-[#020B51] hover:bg-[#020B51] hover:text-white'
                      "
                    >
                      Choisir
                    </NuxtLink>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </section>
    </main>

    <LandingFooter />
  </div>
</template>

<script setup lang="ts">
import {
  offresComparaisonFallback,
  offresEntreprisesFallback,
} from '~/data/offres-entreprises'

const APP_STORE_URL = 'https://apps.apple.com/us/app/mille-services/id6760831174'
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.mille.services'
const { fetchOffres } = useEntreprisesApi()

const { data: offresPayload } = await useAsyncData('offres-entreprises-page', async () => {
  try {
    return await fetchOffres()
  } catch {
    return null
  }
})

const offresEntreprises = computed(() => {
  const items = offresPayload.value?.items
  if (!items?.length) return offresEntreprisesFallback
  return items.map((o) => ({
    id: o.code || o.id,
    name: o.name,
    tag: o.tag,
    featured: o.featured,
    priceLabel: o.priceLabel,
    unit: o.unit,
    desc: o.desc || o.description || '',
    cta: o.cta,
    included: o.included,
    conditions: o.conditions,
    advantages: o.advantages,
  }))
})

const offresComparaison = computed(() => {
  const rows = offresPayload.value?.comparaison
  if (!rows?.length) return offresComparaisonFallback
  return rows.map((r) => [r.libelle, ...(r.valeurs ?? [])] as string[])
})

const buildingIconLight = `<svg viewBox="0 0 96 96" width="88" height="88"><rect x="20" y="40" width="56" height="40" rx="6" fill="#7AA2FF"/><rect x="34" y="20" width="28" height="24" rx="4" fill="#A8C4FF"/><rect x="30" y="50" width="10" height="10" fill="#E8EEFF"/><rect x="43" y="50" width="10" height="10" fill="#E8EEFF"/><rect x="56" y="50" width="10" height="10" fill="#E8EEFF"/></svg>`
const buildingIconDark = `<svg viewBox="0 0 96 96" width="88" height="88"><rect x="20" y="40" width="56" height="40" rx="6" fill="#5B8CFF"/><rect x="34" y="20" width="28" height="24" rx="4" fill="#7AA2FF"/><rect x="30" y="50" width="10" height="10" fill="#F6C431"/><rect x="43" y="50" width="10" height="10" fill="#F6C431"/><rect x="56" y="50" width="10" height="10" fill="#F6C431"/></svg>`

const navItems = [
  { label: 'Accueil', to: '/#home', active: false },
  { label: 'Explorer', to: '/#explorer', active: false },
  { label: 'Entreprises', to: '/#entreprises', active: false },
  { label: 'Offres entreprises', to: '/offres-entreprises', active: true },
  { label: 'Devenir prestataire', to: '/#devenir-prestataire', active: false },
  { label: 'FAQ', to: '/#faq', active: false },
]

useSeoMeta({
  title: 'Offres entreprises — Mille Services',
  description:
    'Formules Essentiel, Pro et Sur mesure pour l’entretien et la maintenance de vos locaux.',
})

let revealIo: IntersectionObserver | null = null

onMounted(() => {
  if (typeof IntersectionObserver === 'undefined') return
  revealIo = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('md-reveal--in')
        }
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
  )
  document.querySelectorAll('.md-reveal:not(.md-reveal--in)').forEach((el) => {
    revealIo?.observe(el)
  })
})

onUnmounted(() => {
  revealIo?.disconnect()
  revealIo = null
})
</script>

<style scoped>
.landing-dots {
  background-image: radial-gradient(#d0d4de 1.05px, transparent 1.05px);
  background-size: 18px 18px;
  opacity: 0.55;
  mask-image: linear-gradient(to bottom, #000 0%, #000 40%, transparent 80%);
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 40%, transparent 80%);
}
</style>
