<template>
  <footer
    id="contact"
    class="relative z-[1] bg-[#F4F6FB] px-3 pb-6 pt-2 sm:px-4 lg:px-5"
    aria-label="Pied de page"
  >
    <div
      class="relative mx-auto max-w-[1280px] overflow-hidden rounded-[2.5rem] bg-[#020B51] px-6 py-8 text-white sm:rounded-[2.75rem] sm:px-8 sm:py-10 lg:rounded-[3rem] lg:px-10 lg:py-12"
    >
      <div
        class="pointer-events-none absolute -bottom-24 left-[30%] h-[30vw] w-[50vw] rounded-full bg-[radial-gradient(circle,rgba(68,120,255,0.35),transparent_65%)] blur-2xl"
        aria-hidden="true"
      />

      <div
        class="relative flex flex-col items-start justify-between gap-6 border-b border-white/15 pb-8 lg:flex-row lg:items-center lg:gap-10"
      >
        <div class="min-w-0 max-w-xl">
          <h2 class="text-[1.75rem] font-extrabold leading-[1.15] tracking-tight sm:text-[2.15rem] lg:text-[2.5rem]">
            Télécharger l’application
            <span class="mt-2 inline-block rounded-[12px] bg-[#F6C431] px-3 py-1 text-[#020B51]">
              Mille Services
            </span>
          </h2>
          <p class="mt-3 text-sm text-[#C9CFF0] sm:text-base">
            Disponible sur l’App Store et le Play Store.
          </p>
        </div>
        <div class="flex flex-wrap gap-3">
          <a
            :href="APP_STORE_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex h-14 items-center gap-3 rounded-2xl bg-white px-5 text-[#020B51] transition hover:bg-white/90"
          >
            <svg class="h-6 w-6 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
            </svg>
            <span class="text-left leading-tight">
              <span class="block text-[10px] opacity-70">Télécharger sur l’</span>
              <span class="block text-[15px] font-bold">App Store</span>
            </span>
          </a>
          <a
            :href="PLAY_STORE_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex h-14 items-center gap-3 rounded-2xl bg-white px-5 text-[#020B51] transition hover:bg-white/90"
          >
            <svg class="h-6 w-6 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M3.6 2.3c-.3.2-.5.6-.5 1v17.4c0 .4.2.8.5 1l9.3-9.7L3.6 2.3zm11.3 6.3L6.5 3.1l9.7 5.6-1.3-.1zm.6 1.1l1.9 1.1c.7.4.7 1.4 0 1.8l-1.9 1.1-2.1-2 2.1-2zm-1.9 3.2l1.3-.1-9.7 5.6 8.4-5.5z" />
            </svg>
            <span class="text-left leading-tight">
              <span class="block text-[10px] opacity-70">Télécharger sur le</span>
              <span class="block text-[15px] font-bold">Play Store</span>
            </span>
          </a>
        </div>
      </div>

      <div class="relative grid gap-8 py-9 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr] lg:gap-8">
        <div>
          <img
            src="/images/logo/mille-services-logo-blanc-pour-fond-bleu.png"
            alt="1000 Services"
            class="h-10 w-auto object-contain object-left sm:h-11"
            width="180"
            height="44"
            loading="lazy"
          >
          <p class="mt-4 max-w-xs text-sm leading-relaxed text-[#C9CFF0]">
            Mille Services met en relation les particuliers avec des prestataires de services de proximité.
          </p>
          <div class="mt-5 flex gap-2.5" aria-label="Réseaux sociaux">
            <a
              v-for="social in footerSocials"
              :key="social.label"
              :href="social.href"
              class="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition hover:bg-white/10"
              :aria-label="social.label"
              v-html="social.icon"
            />
          </div>
        </div>

        <div>
          <h3 class="text-[15px] font-bold">Entreprises</h3>
          <ul class="mt-3 space-y-2.5 text-sm text-[#C9CFF0]">
            <li>
              <NuxtLink to="/offres-entreprises" class="transition hover:text-white">
                Offres entreprises
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/souscrire" class="transition hover:text-white">
                Souscrire
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/suivi-souscription" class="transition hover:text-white">
                Suivre ma demande
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/espace-entreprise" class="transition hover:text-white">
                Espace entreprise
              </NuxtLink>
            </li>
          </ul>
        </div>

        <div>
          <h3 class="text-[15px] font-bold">Liens utiles</h3>
          <ul class="mt-3 space-y-2.5 text-sm text-[#C9CFF0]">
            <li>
              <NuxtLink to="/#faq" class="transition hover:text-white">FAQ</NuxtLink>
            </li>
            <li>
              <a href="tel:+221766444400" class="transition hover:text-white">Aide</a>
            </li>
            <li>
              <NuxtLink to="/privacy-policy" class="transition hover:text-white">
                Politique de confidentialité
              </NuxtLink>
            </li>
            <li>
              <a href="#" class="transition hover:text-white">Conditions générales</a>
            </li>
            <li>
              <NuxtLink to="/admin" class="transition hover:text-white">
                Administration
              </NuxtLink>
            </li>
          </ul>
        </div>

        <div>
          <h3 class="text-[15px] font-bold">Contact</h3>
          <p class="mt-3 flex items-start gap-2.5 text-sm text-[#C9CFF0]">
            <svg class="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 21s7-4.5 7-11a7 7 0 10-14 0c0 6.5 7 11 7 11z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            Cité Keur Gorgui, Dakar, Sénégal
          </p>
          <p class="mt-3 flex items-start gap-2.5 text-sm text-[#C9CFF0]">
            <svg class="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 5.5c0-.8.7-1.5 1.5-1.5h2.2c.7 0 1.3.5 1.4 1.2l.4 2.3a1.5 1.5 0 01-.4 1.3L6.8 11a12.5 12.5 0 006.2 6.2l1.7-1.3a1.5 1.5 0 011.3-.4l2.3.4c.7.1 1.2.7 1.2 1.4v2.2c0 .8-.7 1.5-1.5 1.5C10.2 21 3 13.8 3 5.5z" />
            </svg>
            <span>
              <a href="tel:+221766444400" class="block transition hover:text-white">+221 76 644 44 00</a>
              <a href="tel:+221328241767" class="block transition hover:text-white">+221 32 824 17 67</a>
            </span>
          </p>
          <a
            href="tel:+221766444400"
            class="mt-4 inline-flex rounded-full bg-[#F6C431] px-3.5 py-2 text-[13px] font-bold text-[#020B51] transition hover:bg-[#ffd24a]"
          >
            Assistance 24h/7
          </a>
        </div>
      </div>

      <p class="relative text-[13px] text-[#8F97C9]">
        © {{ new Date().getFullYear() }} Mille Services · Dakar, Sénégal
      </p>
    </div>
  </footer>
</template>

<script setup lang="ts">
const APP_STORE_URL = 'https://apps.apple.com/us/app/mille-services/id6760831174'
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.mille.services'

const footerSocials = [
  {
    label: 'Facebook',
    href: '#',
    icon: `<svg class="h-[18px] w-[18px]" fill="currentColor" viewBox="0 0 24 24"><path d="M14 8h3V4h-3a4 4 0 00-4 4v2H8v4h2v6h4v-6h3l1-4h-4V8z"/></svg>`,
  },
  {
    label: 'Instagram',
    href: '#',
    icon: `<svg class="h-[18px] w-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><circle cx="17" cy="7" r="0.8" fill="currentColor" stroke="none"/></svg>`,
  },
  {
    label: 'TikTok',
    href: '#',
    icon: `<svg class="h-[18px] w-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14 4v10a3.5 3.5 0 11-3.5-3.5M14 4c.5 2.5 2.5 4 5 4"/></svg>`,
  },
  {
    label: 'LinkedIn',
    href: '#',
    icon: `<svg class="h-[18px] w-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><path stroke-linecap="round" d="M8 11v5M8 8v.01M12 16v-5M12 13a2 2 0 014 0v3"/></svg>`,
  },
] as const
</script>
