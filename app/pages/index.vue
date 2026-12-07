<template>
  <div class="landing relative min-h-screen overflow-x-hidden bg-white text-slate-900">
    <!-- Fond pointillé (grille fine comme le mock) -->
    <div class="landing-dots landing-dots-motion pointer-events-none absolute inset-0 z-0" aria-hidden="true" />

    <!-- Header flottant -->
    <header class="relative z-50 px-3 pt-4 sm:px-5 sm:pt-5 lg:px-6 xl:px-8">
      <div
        class="reveal reveal--in mx-auto flex max-w-[1280px] items-center gap-2 rounded-[1.6rem] border border-slate-200/70 bg-white px-2.5 py-2 shadow-[0_12px_36px_-16px_rgba(2,11,81,0.22)] sm:gap-3 sm:px-3 sm:py-2.5"
        style="--reveal-delay: 0.05s"
      >
        <NuxtLink
          to="/#home"
          class="flex shrink-0 items-center pl-1"
          aria-label="1000 Services — Accueil"
        >
          <img
            src="/images/logo/mille-services-logo-bleu.svg"
            alt="1000 Services"
            class="h-8 w-auto object-contain object-left sm:h-9"
            width="160"
            height="40"
            loading="eager"
          />
        </NuxtLink>

          <nav
          class="hidden min-w-0 flex-1 items-center justify-center gap-0.5 lg:flex"
            aria-label="Navigation principale"
          >
            <NuxtLink
            v-for="item in navItems"
            :key="item.hash"
            :to="item.to"
            :class="navPillClass(isNavActive(item.hash))"
          >
            {{ item.label }}
            </NuxtLink>
          </nav>

        <div class="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            class="md-btn-motion md-shine md-glow-btn hidden items-center justify-center rounded-full bg-[#020B51] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#4478FF] sm:inline-flex lg:px-4 lg:text-sm"
            @click="scrollToTelechargerApp"
          >
            Télécharger l’app
          </button>
          <NuxtLink
            to="/espace-entreprise"
            class="hidden items-center justify-center rounded-full border border-[#020B51] bg-white px-3.5 py-2 text-xs font-semibold text-[#020B51] transition hover:bg-[#020B51]/5 md:inline-flex lg:px-4 lg:text-sm"
          >
            Espace entreprise
          </NuxtLink>
          <button
            type="button"
            class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-[#020B51] lg:hidden"
            :aria-expanded="mobileNavOpen"
            aria-controls="landing-mobile-nav"
            aria-label="Menu"
            @click="mobileNavOpen = !mobileNavOpen"
          >
            <svg v-if="!mobileNavOpen" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
            <svg v-else class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      </div>

      <div
        v-if="mobileNavOpen"
        id="landing-mobile-nav"
        class="mx-auto mt-2 max-w-[1280px] rounded-2xl border border-slate-200 bg-white p-3 shadow-lg lg:hidden"
      >
        <nav class="flex flex-col gap-1" aria-label="Navigation mobile">
          <NuxtLink
            v-for="item in navItems"
            :key="`m-${item.hash}`"
            :to="item.to"
            :class="navPillClass(isNavActive(item.hash), true)"
            @click="mobileNavOpen = false"
          >
            {{ item.label }}
          </NuxtLink>
        </nav>
        <div class="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:hidden">
          <button
            type="button"
            class="inline-flex items-center justify-center rounded-full bg-[#020B51] px-4 py-2.5 text-sm font-semibold text-white"
            @click="mobileNavOpen = false; scrollToTelechargerApp()"
          >
            Télécharger l’app
          </button>
          <NuxtLink
            to="/espace-entreprise"
            class="inline-flex items-center justify-center rounded-full border border-[#020B51] px-4 py-2.5 text-sm font-semibold text-[#020B51]"
            @click="mobileNavOpen = false"
          >
            Espace entreprise
          </NuxtLink>
      </div>
      </div>
    </header>

    <!-- Hero -->
    <section
      id="home"
      ref="heroBlockRef"
      class="hero-block relative z-30 px-3 pb-12 pt-12 sm:px-4 sm:pb-14 sm:pt-16 lg:px-5 lg:pb-16 lg:pt-[4.5rem]"
      :class="{ 'hero-block--visible': heroSectionVisible }"
    >
      <div class="mx-auto flex max-w-[760px] flex-col items-center text-center">
        <h1
          class="hero-title text-[1.9rem] font-extrabold leading-[1.18] tracking-tight text-[#020B51] sm:text-[2.55rem] md:text-[2.9rem]"
        >
          Votre passerelle vers les meilleurs
          <span
            class="mx-1 inline-block rounded-[0.7rem] bg-[#4478FF] px-2.5 py-[0.12em] text-white sm:mx-1.5 sm:rounded-xl sm:px-3"
          >ouvriers</span>
          et prestataires spécialisés
        </h1>
        <p class="hero-lead mt-4 max-w-lg text-[0.95rem] text-[#8B8EA3] sm:mt-5 sm:text-lg">
          Trouvez rapidement un professionnel vérifié, près de chez vous.
        </p>

        <form
          class="hero-search relative z-40 mt-8 w-full max-w-[560px] sm:mt-9"
          @submit.prevent="onHeroSearch"
    >
      <div
            class="flex items-center gap-2 rounded-full border border-slate-200/80 bg-white p-1.5 shadow-[0_16px_40px_-22px_rgba(2,11,81,0.35)] sm:p-2"
          >
            <span class="pl-3 text-[#A0A3B5]" aria-hidden="true">
              <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7" />
                <path stroke-linecap="round" d="M20 20l-3.5-3.5" />
              </svg>
            </span>
            <label class="sr-only" for="hero-search-input">Recherche de service</label>
            <input
              id="hero-search-input"
              v-model="heroQuery"
              type="search"
              autocomplete="off"
              placeholder="De quoi avez-vous besoin ?"
              class="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-[#020B51] outline-none placeholder:text-[#A0A3B5] sm:text-[0.95rem]"
              aria-autocomplete="list"
              aria-controls="hero-search-suggestions"
              :aria-expanded="showHeroSuggestions"
              @focus="heroSearchFocused = true"
              @blur="onHeroSearchBlur"
      >
        <button
              type="submit"
              class="md-btn-motion md-shine shrink-0 rounded-full bg-[#020B51] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4478FF]"
            >
              Rechercher
            </button>
    </div>

          <div
            v-if="showHeroSuggestions"
            id="hero-search-suggestions"
            class="absolute left-0 right-0 top-[calc(100%+10px)] z-50 rounded-[24px] border border-[#E6EAF7] bg-white p-2 text-left shadow-[0_24px_60px_rgba(2,11,81,0.18)]"
            role="listbox"
          >
            <button
              v-for="metier in heroSuggestions"
              :key="metier.label"
              type="button"
              role="option"
              class="flex w-full items-center gap-3.5 rounded-2xl px-3.5 py-2 text-[15px] font-medium text-[#020B51] transition hover:bg-[#F5F7FE]"
              @mousedown.prevent="selectHeroMetier(metier.label)"
            >
              <img
                v-if="metier.image"
                :src="metier.image"
                alt=""
                class="h-9 w-9 shrink-0 object-contain"
          loading="lazy"
          decoding="async"
              >
              <span
                v-else
                class="hero-suggest-icon flex h-9 w-9 shrink-0 items-center justify-center"
                aria-hidden="true"
                v-html="metier.icon"
              />
              {{ metier.label }}
            </button>
            <p
              v-if="!heroSuggestions.length"
              class="px-3.5 py-3.5 text-sm text-[#8B8EA3]"
            >
              Aucun métier trouvé. Essayez « plomberie » ou « ménage ».
            </p>
          </div>
        </form>

        <div class="hero-tags relative z-0 mt-5 flex flex-wrap items-center justify-center gap-2">
          <button
            v-for="tag in quickTags"
            :key="tag"
          type="button"
            class="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-[#6B6F82] transition hover:border-[#4478FF]/40 hover:text-[#020B51]"
            @click="selectHeroMetier(tag)"
          >
            {{ tag }}
          </button>
    </div>

        <p class="hero-b2b mt-6 text-sm text-[#8B8EA3]">
          Vous êtes une entreprise ?
          <NuxtLink
            to="/offres-entreprises"
            class="font-semibold text-[#020B51] underline-offset-2 hover:underline"
          >
            Découvrir nos offres →
          </NuxtLink>
        </p>

        <div class="hero-stores mt-8 flex w-full max-w-[560px] flex-col gap-3 sm:mt-9 sm:flex-row sm:justify-center">
          <a
            :href="APP_STORE_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="md-btn-motion md-shine md-glow-btn inline-flex flex-1 items-center justify-center gap-3 rounded-full bg-[#4478FF] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#3366ee]"
          >
            <svg class="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
            </svg>
            Télécharger dans l’App Store
          </a>
           <a
            :href="PLAY_STORE_URL"
           target="_blank"
           rel="noopener noreferrer"
            class="md-btn-motion md-shine inline-flex flex-1 items-center justify-center gap-3 rounded-full bg-[#F6C431] px-5 py-3.5 text-sm font-semibold text-[#020B51] transition hover:bg-[#ffd24a]"
          >
            <svg class="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M3.6 2.3c-.3.2-.5.6-.5 1v17.4c0 .4.2.8.5 1l9.3-9.7L3.6 2.3zm11.3 6.3L6.5 3.1l9.7 5.6-1.3-.1zm.6 1.1l1.9 1.1c.7.4.7 1.4 0 1.8l-1.9 1.1-2.1-2 2.1-2zm-1.9 3.2l1.3-.1-9.7 5.6 8.4-5.5z" />
            </svg>
            Disponible sur Google Play
          </a>
        </div>
      </div>
    </section>

    <div class="relative z-0 bg-[#EEF0F5]">
      <!-- Stats -->
      <section
        class="px-3 pb-5 pt-6 sm:px-4 sm:pb-6 sm:pt-8 lg:px-5 lg:pt-10"
        aria-label="Chiffres clés"
      >
        <div
          ref="statsBlockRef"
          class="mx-auto grid max-w-[1280px] grid-cols-2 overflow-hidden rounded-[28px] bg-white shadow-[0_8px_28px_-12px_rgba(15,23,42,0.12)] sm:grid-cols-4"
        >
          <div
            v-for="(stat, i) in heroStats"
            :key="stat.label"
            class="reveal relative flex flex-col items-center justify-center px-3 py-6 text-center sm:px-4 sm:py-7"
            :style="{ '--reveal-delay': `${0.08 + i * 0.08}s` }"
          >
            <span
              v-if="i > 0"
              class="absolute left-0 top-1/2 hidden h-10 w-px -translate-y-1/2 bg-slate-200/90 sm:block"
              aria-hidden="true"
            />
            <p class="stat-value text-[1.75rem] font-extrabold leading-none tracking-tight text-[#020B51] sm:text-[2rem]">
              <template v-if="stat.kind === 'count'">
                {{ displayedStats[i] }}<span v-if="stat.plus" class="text-[#4478FF]">+</span><span v-if="stat.suffix">{{ stat.suffix }}</span>
              </template>
              <template v-else>{{ stat.value }}</template>
            </p>
            <p class="mt-2 text-[0.78rem] font-medium text-[#8B8EA3] sm:text-[0.82rem]">
              {{ stat.label }}
            </p>
    </div>
        </div>
      </section>

      <!-- Explorer -->
    <div
      ref="prestataireSectionBlockRef"
      class="prestataire-section-block"
      :class="{ 'prestataire-section-block--visible': prestataireSectionVisible }"
    >
    <section
          id="explorer"
          class="scroll-mt-28 px-3 pb-14 pt-1 sm:px-4 sm:pb-16 lg:px-5"
      aria-labelledby="prestataires-heading"
    >
      <div
            class="mx-auto grid max-w-[1280px] items-start gap-8 rounded-[32px] bg-white p-6 shadow-[0_10px_36px_-14px_rgba(15,23,42,0.14)] sm:gap-9 sm:p-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-8 lg:p-9 xl:p-10"
      >
        <div
              class="prestataire-anim-left max-w-md text-left lg:sticky lg:top-28"
            >
              <span
                class="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-3 py-1 text-[0.8rem] font-semibold text-[#4478FF]"
              >
                <span class="md-pulse-dot h-2 w-2 rounded-full bg-[#F6C431]" aria-hidden="true" />
                Explorer
              </span>
          <h2
            id="prestataires-heading"
                class="mt-5 text-[1.55rem] font-extrabold leading-[1.25] tracking-tight text-[#020B51] sm:text-[1.9rem]"
              >
                Mille Services, c’est avoir accès aux prestataires
                <span
                  class="mx-1 inline-block rounded-[10px] bg-[#4478FF] px-2.5 py-0.5 text-white"
                >proches</span>
                de chez vous !
          </h2>
              <p class="mt-4 text-[0.92rem] leading-relaxed text-[#8B8EA3] sm:text-[0.95rem]">
                Un plombier, un carreleur, un électricien ou un autre professionnel ?
                Recherchez, comparez et contactez-le en quelques clics.
              </p>
              <button
                type="button"
                class="md-btn-motion md-shine mt-8 inline-flex items-center gap-3 rounded-full bg-[#020B51] py-3 pl-5 pr-3 text-sm font-semibold text-white transition hover:bg-[#4478FF]"
                :aria-expanded="explorerMetiersOpen"
                @click="explorerMetiersOpen = !explorerMetiersOpen"
              >
                {{ explorerMetiersOpen ? 'Voir moins' : 'Voir tous les métiers' }}
                <span
                  class="md-arrow inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/70 transition-transform duration-300"
                  :class="explorerMetiersOpen ? 'rotate-90' : ''"
                  aria-hidden="true"
                >
                  <svg
                    v-if="explorerMetiersOpen"
                    class="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.4"
                    viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 12H5M11 6l-6 6 6 6" />
                  </svg>
                  <svg
                    v-else
                    class="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.4"
                    viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </button>
    </div>

            <div class="prestataire-anim-right min-w-0">
              <TransitionGroup
                name="metier-grid"
                tag="div"
                class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4"
              >
                <button
                  v-for="metier in visibleExplorerMetiers"
                  :key="metier.label"
                  type="button"
                  class="flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-[18px] border border-[#EEF0F6] bg-[#F8F9FD] px-2 py-3.5 text-center transition hover:-translate-y-0.5 hover:bg-[#EEF2F8] hover:shadow-[0_10px_24px_-16px_rgba(2,11,81,0.35)] sm:min-h-[108px]"
                  @click="openServiceDownloadModal(metier.label)"
                >
                  <img
                    v-if="metier.image"
                    :src="metier.image"
                    :alt="metier.label"
                    class="h-11 w-11 object-contain sm:h-12 sm:w-12"
          loading="lazy"
          decoding="async"
        />
                  <span
                    v-else
                    class="flex h-11 w-11 items-center justify-center sm:h-12 sm:w-12"
                    aria-hidden="true"
                    v-html="metier.icon"
                  />
                  <span class="px-0.5 text-[11px] font-semibold leading-tight text-[#020B51] sm:text-[12px]">
                    {{ metier.label }}
                  </span>
                </button>
              </TransitionGroup>
            </div>
      </div>
    </section>
    </div>

      <!-- Comment ça marche -->
    <section
        id="comment-ca-marche"
        class="scroll-mt-28 px-3 pb-16 pt-4 sm:px-4 sm:pb-20 lg:px-5"
        aria-labelledby="how-it-works-heading"
      >
        <div class="mx-auto max-w-[1280px]">
          <span
            class="reveal inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-3 py-1 text-[0.8rem] font-semibold text-[#4478FF]"
          >
            <span class="md-pulse-dot h-2 w-2 rounded-full bg-[#F6C431]" aria-hidden="true" />
            Comment ça marche
          </span>
          <h2
            id="how-it-works-heading"
            class="reveal mt-5 max-w-xl text-[1.7rem] font-extrabold leading-[1.2] tracking-tight text-[#020B51] sm:text-[2.1rem]"
            style="--reveal-delay: 0.1s"
          >
            Un professionnel chez vous en
            <span
              class="mt-2 inline-block rounded-[12px] bg-[#F6C431] px-3 py-1 text-[#0A0A0A]"
            >3 étapes</span>
        </h2>

          <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            <article
              v-for="(step, stepIdx) in howItWorksSteps"
              :key="step.n"
              class="reveal card-lift md-card-motion flex min-h-[320px] flex-col overflow-hidden rounded-[24px] shadow-[0_10px_30px_-16px_rgba(15,23,42,0.18)] sm:min-h-[360px]"
              :style="{ '--reveal-delay': `${0.15 + stepIdx * 0.12}s` }"
              :class="
                step.featured
                  ? 'bg-[#020B51] text-white'
                  : 'bg-gradient-to-b from-[#EEF2F8] to-white text-[#020B51]'
              "
            >
              <div class="flex flex-1 items-center justify-center px-6 pt-8">
                <span
                  class="anim-float flex h-28 w-28 items-center justify-center"
                  aria-hidden="true"
                  v-html="step.icon"
                />
              </div>
              <div class="px-6 pb-7 pt-2">
                <p
                  class="text-sm font-semibold"
                  :class="step.featured ? 'text-[#F6C431]' : 'text-[#4478FF]'"
                >
                  {{ step.n }}
                </p>
                <h3 class="mt-2 text-lg font-extrabold tracking-tight sm:text-xl">
                  {{ step.title }}
                </h3>
                <p
                  class="mt-2 text-sm leading-relaxed"
                  :class="step.featured ? 'text-white/75' : 'text-[#8B8EA3]'"
                >
                  {{ step.body }}
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>

    <!-- Mille Services Entreprises -->
    <section
      id="entreprises"
      class="relative z-[1] scroll-mt-28 overflow-hidden rounded-[3.5rem] bg-[#020B51] px-3 py-14 text-white sm:rounded-[4.5rem] sm:px-4 sm:py-16 lg:rounded-[5.5rem] lg:px-5 lg:py-20"
      aria-labelledby="entreprises-heading"
    >
      <div class="mx-auto max-w-[1280px]">
        <span
          class="reveal inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[0.8rem] font-semibold text-white"
        >
          <span class="md-pulse-dot h-2 w-2 rounded-full bg-[#F6C431]" aria-hidden="true" />
          Mille Services Entreprises
        </span>

        <div class="mt-6 grid items-end gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
          <h2
            id="entreprises-heading"
            class="reveal text-[1.75rem] font-extrabold leading-[1.2] tracking-tight sm:text-[2.25rem] lg:text-[2.5rem]"
            style="--reveal-delay: 0.1s"
          >
            Les services de votre entreprise,
            <span class="mt-2 inline-flex flex-wrap gap-2">
              <span class="rounded-[12px] bg-[#5B8CFF] px-3 py-1">gérés pour</span>
              <span class="rounded-[12px] bg-[#5B8CFF] px-3 py-1">vous</span>
            </span>
          </h2>
          <p class="text-sm leading-relaxed text-white/75 sm:text-base lg:pb-2">
            Maintenance, sécurité, nettoyage et plus encore : centralisez les interventions
            de vos bureaux, agences et sites dans une seule plateforme, avec des prestataires vérifiés.
          </p>
        </div>

        <div class="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          <article
            v-for="(feat, featIdx) in entrepriseFeatures"
            :key="feat.title"
            class="reveal card-lift md-card-motion rounded-[22px] border border-white/10 bg-white/[0.04] p-5"
            :style="{ '--reveal-delay': `${0.15 + featIdx * 0.08}s` }"
          >
            <span
              class="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl"
              :style="{ background: feat.tint }"
              aria-hidden="true"
              v-html="feat.icon"
            />
            <h3 class="text-base font-extrabold tracking-tight">{{ feat.title }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-white/65">{{ feat.body }}</p>
          </article>
        </div>

        <div
          id="offres-entreprises"
          class="mt-10 grid scroll-mt-28 gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:gap-6"
        >
          <!-- Prestations -->
          <div class="reveal rounded-[28px] bg-white p-5 text-[#020B51] sm:p-7" style="--reveal-delay: 0.2s">
            <h3 class="text-lg font-extrabold tracking-tight sm:text-xl">
              Les prestations accessibles
            </h3>
            <ul class="mt-5 list-none space-y-2.5 p-0">
              <li
                v-for="item in entreprisePrestations"
                :key="item.n"
              >
                <NuxtLink
                  to="/offres-entreprises"
                  class="flex w-full items-center gap-3 rounded-[16px] border border-slate-200/90 bg-[#F7F8FC] px-3.5 py-3 text-left transition hover:border-[#5B8CFF]/40 hover:bg-white sm:gap-4 sm:px-4"
                >
                  <span class="w-8 shrink-0 text-sm font-extrabold text-[#4478FF]">{{ item.n }}</span>
                  <span class="min-w-0 flex-1 text-sm font-semibold text-[#020B51] sm:text-[0.95rem]">
                    {{ item.label }}
                  </span>
                  <span
                    class="hidden h-9 w-9 shrink-0 items-center justify-center sm:inline-flex"
                    aria-hidden="true"
                    v-html="item.icon"
                  />
                  <span
                    class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E8EEFF] text-[#4478FF]"
                    aria-hidden="true"
                  >
                    <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </NuxtLink>
              </li>
            </ul>
                  </div>

          <!-- Offres + usage -->
          <div class="flex flex-col gap-3">
            <article
              v-for="(offre, offreIdx) in entrepriseOffres"
              :key="offre.code || offre.name"
              class="reveal card-lift md-card-motion relative overflow-hidden rounded-[24px] p-5 sm:p-6"
              :style="{ '--reveal-delay': `${0.25 + offreIdx * 0.08}s` }"
                    :class="
                offre.featured
                  ? 'bg-[#F6C431] text-[#020B51]'
                  : 'border border-white/10 bg-white/[0.06] text-white'
              "
            >
              <p
                class="text-xs font-semibold uppercase tracking-wide"
                :class="offre.featured ? 'text-[#020B51]/70' : 'text-white/55'"
              >
                {{ offre.eyebrow }}
              </p>
              <div class="mt-2 flex items-start justify-between gap-3">
                <div>
                  <h4 class="text-xl font-extrabold tracking-tight">{{ offre.name }}</h4>
                  <p class="mt-2 text-sm sm:text-base">
                    <span class="text-lg font-extrabold sm:text-xl">{{ offre.price }}</span>
                    <span
                      v-if="offre.unit"
                      :class="offre.featured ? 'text-[#020B51]/75' : 'text-white/65'"
                    >
                      {{ offre.unit }}
                    </span>
                  </p>
                </div>
                <span
                  v-if="offre.icon"
                  class="mt-1 inline-flex h-12 w-12 items-center justify-center rounded-2xl"
                  :class="offre.featured ? 'bg-white/40' : 'bg-white/10'"
                  aria-hidden="true"
                  v-html="offre.icon"
                />
              </div>
            </article>

            <div class="rounded-[24px] border border-white/10 bg-white/[0.06] p-5 sm:p-6">
              <p class="text-lg font-extrabold tracking-tight sm:text-xl">
                1 245 000 FCFA
                <span class="font-semibold text-white/60">ce mois</span>
              </p>
              <div class="mt-4 h-2.5 overflow-hidden rounded-full bg-white/15">
                <div class="progress-fill h-full w-[62%] rounded-full bg-[#F6C431]" />
              </div>
              <NuxtLink
                to="/espace-entreprise"
                class="mt-5 inline-flex items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#020B51] transition hover:bg-white/90"
              >
                Voir l’espace
              </NuxtLink>
            </div>
          </div>
        </div>

        <div class="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <NuxtLink
            to="/offres-entreprises"
            class="md-btn-motion md-shine inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#020B51] transition hover:bg-white/90"
          >
            Découvrir les offres
                <span
              class="md-arrow inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#020B51] text-white"
              aria-hidden="true"
                >
              <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
              </svg>
                </span>
          </NuxtLink>
          <a
            href="/souscrire"
            class="md-btn-motion inline-flex items-center justify-center rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Souscrire maintenant
          </a>
              </div>
          </div>
    </section>

    <!-- Devenir prestataire -->
    <section
      id="devenir-prestataire"
      class="relative z-[1] scroll-mt-28 bg-[#F4F6FB] px-3 py-14 sm:px-4 sm:py-16 lg:px-5 lg:py-20"
      aria-labelledby="devenir-prestataire-heading"
    >
      <div class="mx-auto max-w-[1280px]">
        <div class="grid gap-4 lg:grid-cols-[1.05fr_0.95fr] lg:gap-5">
          <!-- Carte bleue CTA -->
                  <article
            class="reveal flex flex-col justify-between rounded-[2rem] bg-[#020B51] p-7 text-white sm:rounded-[2.5rem] sm:p-9 lg:min-h-[340px]"
          >
            <div>
              <span
                class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[0.8rem] font-semibold text-white"
              >
                <span class="md-pulse-dot h-2 w-2 rounded-full bg-[#F6C431]" aria-hidden="true" />
                Devenir prestataire
              </span>
              <h2
                id="devenir-prestataire-heading"
                class="mt-6 text-[1.65rem] font-extrabold leading-[1.2] tracking-tight sm:text-[2rem] lg:text-[2.15rem]"
              >
                Vous êtes un professionnel&nbsp;?
                Trouvez de
                <span class="relative inline-block">
                  <span class="relative z-[1]">nouveaux clients</span>
                  <span
                    class="absolute inset-x-0 bottom-0.5 -z-0 h-[0.55em] rounded-sm bg-[#F6C431]/90"
                    aria-hidden="true"
                  />
                </span>
              </h2>
              <p class="mt-5 max-w-md text-sm leading-relaxed text-white/75 sm:text-[0.95rem]">
                Rejoignez Mille Services, recevez des demandes près de chez vous
                et développez votre activité avec des clients sérieux.
              </p>
            </div>
            <button
              type="button"
              class="md-btn-motion md-shine mt-8 inline-flex w-fit items-center gap-3 rounded-full bg-[#F6C431] py-3 pl-5 pr-3 text-sm font-semibold text-[#020B51] transition hover:bg-[#ffd24a]"
              @click="openPrestataireModal"
            >
              Devenir prestataire
              <span
                class="md-arrow inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#020B51] text-white"
                aria-hidden="true"
              >
                <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </span>
            </button>
          </article>

          <!-- Colonne droite -->
          <div class="grid gap-4 sm:grid-rows-[1.15fr_auto]">
            <article class="reveal relative min-h-[200px] overflow-hidden rounded-[2rem] sm:min-h-[220px] sm:rounded-[2.5rem]" style="--reveal-delay: 0.12s">
              <img
                src="/images/prestataire-gains.jpg"
                alt="Ibrahima, électricien en intervention"
                class="absolute inset-0 h-full w-full object-cover"
                            loading="lazy"
              >
              <div class="absolute inset-0 bg-gradient-to-t from-[#020B51]/85 via-[#020B51]/25 to-transparent" />
              <div class="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <p class="text-sm font-medium text-white/90">
                  Gains de la semaine d’Ibrahima, électricien
                </p>
                <p class="mt-1 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  86 500 F
                </p>
                          </div>
            </article>

            <div class="grid gap-4 sm:grid-cols-2">
              <article
                v-for="(card, cardIdx) in prestataireValueCards"
                :key="card.title"
                class="reveal card-lift rounded-[1.75rem] bg-white p-5 shadow-[0_10px_30px_-18px_rgba(2,11,81,0.35)] sm:rounded-[2rem] sm:p-6"
                :style="{ '--reveal-delay': `${0.2 + cardIdx * 0.1}s` }"
              >
                <span
                  class="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl"
                  :style="{ background: card.tint }"
                  aria-hidden="true"
                  v-html="card.icon"
                />
                <h3 class="text-base font-extrabold tracking-tight text-[#020B51]">
                  {{ card.title }}
                </h3>
                <p class="mt-2 text-sm leading-relaxed text-[#6B6F82]">
                  {{ card.body }}
                </p>
              </article>
            </div>
          </div>
        </div>

        <!-- 4 étapes -->
        <div class="reveal mt-5 rounded-[2rem] bg-white p-6 sm:rounded-[2.5rem] sm:p-8" style="--reveal-delay: 0.18s">
          <h3 class="text-lg font-extrabold tracking-tight text-[#020B51] sm:text-xl">
            Rejoindre Mille Services en 4 étapes
          </h3>
          <div class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
            <article
              v-for="(step, stepIdx) in prestataireSteps"
              :key="step.n"
              class="reveal card-lift rounded-[1.5rem] p-5"
              :style="{ '--reveal-delay': `${0.22 + stepIdx * 0.08}s` }"
              :class="step.featured ? 'bg-[#FFF6D6]' : 'bg-[#EEF2F8]'"
            >
              <span
                class="inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-extrabold"
                :class="step.featured ? 'bg-[#F6C431] text-[#020B51]' : 'bg-[#020B51] text-white'"
              >
                {{ step.n }}
              </span>
              <h4 class="mt-4 text-base font-extrabold tracking-tight text-[#020B51]">
                {{ step.title }}
              </h4>
              <p class="mt-2 text-sm leading-relaxed text-[#6B6F82]">
                {{ step.body }}
              </p>
            </article>
                        </div>
                      </div>

        <!-- Parrainage -->
        <div
          id="parrainage"
          class="reveal mt-10 flex flex-col items-start gap-5 rounded-[2rem] bg-gradient-to-r from-[#F6C431] to-[#E8A91A] p-6 sm:mt-12 sm:rounded-[2.5rem] sm:p-7 lg:flex-row lg:items-center lg:gap-8 lg:p-8"
          style="--reveal-delay: 0.1s"
        >
          <div class="anim-float shrink-0" aria-hidden="true">
            <svg viewBox="0 0 88 88" width="88" height="88" xmlns="http://www.w3.org/2000/svg">
              <rect x="18" y="38" width="52" height="38" rx="6" fill="#E11D48" />
              <rect x="18" y="28" width="52" height="14" rx="4" fill="#BE123C" />
              <rect x="40" y="28" width="8" height="48" fill="#F6C431" />
              <path d="M44 28c-10-14-22-10-22 0 8-2 16 2 22 8 6-6 14-10 22-8 0-10-12-14-22 0z" fill="#F6C431" />
              <circle cx="44" cy="28" r="5" fill="#FDE68A" />
            </svg>
          </div>
          <div class="min-w-0 flex-1">
            <h3 class="text-xl font-extrabold tracking-tight text-[#020B51] sm:text-2xl">
              Parrainez vos proches, gagnez 500 F
            </h3>
            <p class="mt-2 max-w-xl text-sm leading-relaxed text-[#020B51]/80 sm:text-base">
              Chaque proche inscrit vous rapporte 10 points. À 200 points, payez un service jusqu’à 10 000 F.
            </p>
          </div>
          <button
            type="button"
            class="md-btn-motion md-shine md-glow-btn inline-flex shrink-0 items-center gap-3 rounded-full bg-[#020B51] py-3 pl-5 pr-3 text-sm font-semibold text-white transition hover:bg-[#031a6b]"
            @click="openParrainageModal"
          >
            Découvrir le parrainage
            <span
              class="md-arrow inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#020B51]"
              aria-hidden="true"
            >
              <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </span>
          </button>
        </div>
      </div>
    </section>

    <!-- Avis clients -->
    <section
      id="avis-clients"
      class="relative z-[1] scroll-mt-28 bg-[#F4F6FB] px-3 pb-14 pt-2 sm:px-4 sm:pb-16 lg:px-5 lg:pb-20"
      aria-labelledby="avis-clients-heading"
    >
      <div class="mx-auto grid max-w-[1280px] gap-4 lg:grid-cols-[1.15fr_0.85fr] lg:gap-5">
        <!-- Carte avis rotative (1 h) -->
        <article class="reveal relative flex min-h-[280px] flex-col overflow-hidden rounded-[2rem] bg-white p-6 sm:min-h-[320px] sm:rounded-[2.5rem] sm:p-8">
          <span
            class="pointer-events-none absolute right-6 top-2 select-none text-[7rem] font-serif leading-none text-[#D7E3FF]"
            aria-hidden="true"
          >“</span>
          <span
            id="avis-clients-heading"
            class="inline-flex w-fit items-center gap-2 rounded-full border border-[#D7E3FF] bg-[#EEF4FF] px-3 py-1 text-[0.8rem] font-semibold text-[#020B51]"
          >
            <span class="md-pulse-dot h-2 w-2 rounded-full bg-[#F6C431]" aria-hidden="true" />
            Avis clients
          </span>

          <div v-if="avisPending" class="mt-8 text-sm text-slate-500">
            Chargement des avis…
          </div>

          <template v-else-if="featuredAvis">
            <Transition name="avis-carousel" mode="out-in">
              <div :key="featuredAvis.id" class="mt-6 flex flex-1 flex-col">
                <div
                  class="flex gap-1"
                  :aria-label="`Note ${featuredAvis.note} sur 5`"
                      >
                        <span
                          v-for="star in 5"
                          :key="star"
                    class="text-2xl leading-none"
                    :class="star <= featuredAvis.note ? 'text-[#F6C431]' : 'text-slate-300'"
                  >★</span>
                </div>
                <p class="mt-5 flex-1 text-xl font-extrabold leading-snug tracking-tight text-[#020B51] sm:text-2xl">
                  « {{ featuredAvis.commentaire || 'Prestation réalisée avec satisfaction.' }} »
                </p>
                <div class="mt-8 flex items-center gap-3">
                  <div
                    class="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8EEFF] text-sm font-extrabold text-[#020B51]"
                    :class="featuredAvis.anonyme ? 'blur-[4px]' : ''"
                  >
                    <img
                      v-if="featuredAvis.avatarUrl"
                      :src="avatarSrc(featuredAvis.avatarUrl)"
                      alt=""
                      class="h-full w-full object-cover"
                      loading="lazy"
                    >
                    <template v-else>{{ initials(featuredAvis.nomClient) }}</template>
                      </div>
                  <div class="min-w-0">
                    <p
                      class="font-extrabold text-[#020B51]"
                      :class="featuredAvis.anonyme ? 'blur-[3.5px] select-none' : ''"
                    >
                      {{ featuredAvis.nomClient }}
                    </p>
                    <p class="text-sm text-[#8B8EA3]">
                      Client · {{ featuredAvis.note }}/5
                    </p>
                  </div>
                </div>
                </div>
              </Transition>
          </template>

          <div v-else class="mt-8 text-sm text-slate-500">
            Aucun avis pour le moment.
            </div>
        </article>

        <!-- Colonne droite -->
        <div class="flex flex-col gap-4">
          <article class="reveal flex flex-1 flex-col justify-between rounded-[2rem] bg-white p-6 sm:rounded-[2.5rem] sm:p-7" style="--reveal-delay: 0.12s">
            <div>
              <h3 class="text-xl font-extrabold tracking-tight text-[#020B51] sm:text-2xl">
                Votre avis compte
              </h3>
              <p class="mt-3 text-sm leading-relaxed text-[#6B6F82] sm:text-base">
                Après chaque prestation, notez votre prestataire dans l’application.
                Vous pouvez masquer votre identité.
              </p>
            </div>
              <button
                type="button"
              class="mt-6 inline-flex w-fit items-center justify-center rounded-full border border-[#020B51] px-5 py-2.5 text-sm font-semibold text-[#020B51] transition hover:bg-[#020B51] hover:text-white"
              @click="scrollToTelechargerApp"
            >
              Ouvrir l’application
            </button>
          </article>

          <article class="reveal flex items-center gap-4 rounded-[2rem] bg-[#020B51] p-5 text-white sm:rounded-[2.5rem] sm:p-6" style="--reveal-delay: 0.2s">
            <span
              class="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F6C431] text-[#020B51]"
              aria-hidden="true"
            >
              <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M3 5.5c0-.8.7-1.5 1.5-1.5h2.2c.7 0 1.3.5 1.4 1.2l.4 2.3a1.5 1.5 0 01-.4 1.3L6.8 11a12.5 12.5 0 006.2 6.2l1.7-1.3a1.5 1.5 0 011.3-.4l2.3.4c.7.1 1.2.7 1.2 1.4v2.2c0 .8-.7 1.5-1.5 1.5C10.2 21 3 13.8 3 5.5z"
                />
              </svg>
            </span>
            <div class="min-w-0">
              <p class="font-extrabold tracking-tight">Besoin d’aide ? 24h/7</p>
              <a
                href="tel:+221766444400"
                class="mt-1 block text-sm text-white/80 transition hover:text-white"
              >
                +221 76 644 44 00
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section
      id="faq"
      class="relative z-[1] scroll-mt-28 bg-[#F4F6FB] px-3 pb-14 pt-4 sm:px-4 sm:pb-16 sm:pt-5 lg:px-5 lg:pb-20 lg:pt-6"
      aria-labelledby="faq-heading"
    >
      <div class="mx-auto max-w-[1280px]">
        <!-- FAQ card -->
        <div class="reveal rounded-[2rem] bg-white p-6 sm:rounded-[2.5rem] sm:p-8 lg:p-10">
          <div class="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
            <div>
              <span
                class="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-[#F4F6FB] px-3 py-1 text-[0.8rem] font-semibold text-[#020B51]"
              >
                <span class="md-pulse-dot h-2 w-2 rounded-full bg-[#F6C431]" aria-hidden="true" />
                FAQ
              </span>
        <h2
          id="faq-heading"
                class="mt-5 text-[1.75rem] font-extrabold leading-[1.2] tracking-tight text-[#020B51] sm:text-[2.15rem]"
        >
                Questions
                <span class="mt-2 inline-block rounded-[12px] bg-[#4478FF] px-3 py-1 text-white shadow-[0_8px_18px_-10px_rgba(68,120,255,0.7)]">
                  fréquentes
                </span>
        </h2>
              <p class="mt-4 text-sm leading-relaxed text-[#6B6F82] sm:text-base">
                Une autre question&nbsp;? Notre équipe vous répond 24h/24 et 7j/7.
              </p>
            </div>

        <div
          ref="faqListRef"
              class="faq-accordion-list space-y-2.5"
          :class="{ 'faq-accordion-list--animate': faqSectionVisible }"
        >
          <div
            v-for="(item, i) in faqItems"
            :key="item.id"
                class="faq-accordion-item overflow-hidden rounded-[1.25rem] border transition-colors duration-200"
            :style="{ '--faq-stagger': `${i * 0.1}s` }"
            :class="
              openFaqIndex === i
                    ? 'border-[#020B51] bg-[#EEF2FF]'
                    : 'border-slate-200/90 bg-white'
            "
          >
            <button
              type="button"
                  class="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[0.95rem] font-semibold text-[#020B51] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#020B51] focus-visible:ring-offset-2 sm:px-5 sm:py-4 sm:text-base"
              :aria-expanded="openFaqIndex === i"
              :aria-controls="`faq-panel-${item.id}`"
              :id="`faq-trigger-${item.id}`"
              @click="toggleFaq(i)"
            >
              <span>{{ item.question }}</span>
              <span
                    class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-200"
                :class="
                  openFaqIndex === i
                        ? 'bg-[#020B51] text-white'
                        : 'bg-[#E8EEFF] text-[#020B51]'
                "
                aria-hidden="true"
              >
                <svg
                      v-if="openFaqIndex === i"
                      class="h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                      stroke-width="2.6"
                  viewBox="0 0 24 24"
                >
                      <path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
                    </svg>
                    <svg
                      v-else
                      class="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2.6"
                      viewBox="0 0 24 24"
                    >
                      <path stroke-linecap="round" d="M12 5v14M5 12h14" />
                </svg>
              </span>
            </button>
            <div
              v-show="openFaqIndex === i"
              :id="`faq-panel-${item.id}`"
              role="region"
              :aria-labelledby="`faq-trigger-${item.id}`"
                  class="px-5 pb-5 text-sm leading-relaxed text-[#6B6F82] sm:px-5"
            >
                  <p class="whitespace-pre-line">{{ item.answer }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <LandingFooter class="reveal" />

    <!-- Modale téléchargement (métier / générique / parrainage) -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div
          v-if="downloadModal"
          class="fixed inset-0 z-[100] flex items-center justify-center p-5"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="downloadModalTitleId"
        >
          <button
            type="button"
            class="absolute inset-0 bg-[#020B51]/45 backdrop-blur-[4px]"
            aria-label="Fermer"
            @click="closeDownloadModal"
          />
          <div
            class="relative z-[1] w-full max-w-[460px] rounded-[2rem] bg-white px-7 pb-7 pt-8 text-center shadow-[0_40px_80px_rgba(2,11,81,0.3)] sm:rounded-[2rem] sm:px-8 sm:pb-8 sm:pt-9"
          >
            <button
              type="button"
              class="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F1F2F8] text-[#020B51] transition hover:bg-[#E0E7F5]"
              aria-label="Fermer la fenêtre"
              @click="closeDownloadModal"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                <path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>

            <div class="anim-float mx-auto flex justify-center" aria-hidden="true">
              <template v-if="downloadModal.kind === 'parrainage'">
                <svg viewBox="0 0 88 88" width="92" height="92" xmlns="http://www.w3.org/2000/svg">
                  <rect x="18" y="38" width="52" height="38" rx="6" fill="#E11D48" />
                  <rect x="18" y="28" width="52" height="14" rx="4" fill="#BE123C" />
                  <rect x="40" y="28" width="8" height="48" fill="#F6C431" />
                  <path d="M44 28c-10-14-22-10-22 0 8-2 16 2 22 8 6-6 14-10 22-8 0-10-12-14-22 0z" fill="#F6C431" />
                  <circle cx="44" cy="28" r="5" fill="#FDE68A" />
                </svg>
              </template>
              <template v-else-if="downloadModalIconImage">
                <img
                  :src="downloadModalIconImage"
                  alt=""
                  class="h-[84px] w-[84px] object-contain"
                >
              </template>
              <template v-else-if="downloadModalIconHtml">
                <span class="service-modal-icon" v-html="downloadModalIconHtml" />
              </template>
              <template v-else>
                <img
                  src="/images/logo/mille-services-logo-bleu.svg"
                  alt=""
                  class="h-14 w-auto object-contain"
                >
              </template>
          </div>

            <h2
              :id="downloadModalTitleId"
              class="mt-3.5 text-2xl font-bold tracking-tight text-[#020B51]"
            >
              {{ downloadModalTitle }}
            </h2>
            <p class="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#6B6F82]">
              {{ downloadModalBody }}
            </p>

            <div class="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <a
                :href="APP_STORE_URL"
                target="_blank"
                rel="noopener noreferrer"
                class="md-btn-motion inline-flex h-[54px] items-center justify-center gap-2.5 rounded-2xl bg-[#020B51] px-[18px] text-sm font-bold text-white transition hover:bg-[#031a6b]"
              >
                <svg class="h-[22px] w-[22px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                </svg>
                App Store
              </a>
              <a
                :href="PLAY_STORE_URL"
                target="_blank"
                rel="noopener noreferrer"
                class="md-btn-motion inline-flex h-[54px] items-center justify-center gap-2.5 rounded-2xl bg-[#020B51] px-[18px] text-sm font-bold text-white transition hover:bg-[#031a6b]"
              >
                <svg class="h-[22px] w-[22px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M3.6 2.3c-.3.2-.5.6-.5 1v17.4c0 .4.2.8.5 1l9.3-9.7L3.6 2.3zm11.3 6.3L6.5 3.1l9.7 5.6-1.3-.1zm.6 1.1l1.9 1.1c.7.4.7 1.4 0 1.8l-1.9 1.1-2.1-2 2.1-2zm-1.9 3.2l1.3-.1-9.7 5.6 8.4-5.5z" />
                </svg>
                Play Store
              </a>
            </div>
          </div>
          </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const config = useRuntimeConfig()

const mobileNavOpen = ref(false)
const APP_STORE_URL = 'https://apps.apple.com/us/app/mille-services/id6760831174'
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.mille.services'
const heroQuery = ref('')
const heroSearchFocused = ref(false)

type DownloadModalState =
  | { kind: 'service'; label: string }
  | { kind: 'app' }
  | { kind: 'parrainage' }
  | { kind: 'prestataire' }
  | null

const downloadModal = ref<DownloadModalState>(null)

const downloadModalTitleId = computed(() => {
  if (!downloadModal.value) return 'download-modal-title'
  if (downloadModal.value.kind === 'parrainage') return 'parrainage-modal-title'
  if (downloadModal.value.kind === 'service') return 'service-modal-title'
  return 'download-modal-title'
})

const downloadModalTitle = computed(() => {
  const m = downloadModal.value
  if (!m) return ''
  if (m.kind === 'service') return m.label
  if (m.kind === 'parrainage') return 'Parrainage'
  if (m.kind === 'prestataire') return 'Devenir prestataire'
  return 'Télécharger l’application'
})

const downloadModalBody = computed(() => {
  const m = downloadModal.value
  if (!m) return ''
  if (m.kind === 'service') {
    return 'Pour réserver ce service, comparer les prestataires et payer en toute sécurité, téléchargez l’application Mille Services.'
  }
  if (m.kind === 'parrainage') {
    return 'Votre code de parrainage se trouve dans l’application, dans Compte › Parrainage. Chaque proche inscrit vous rapporte 500 F.'
  }
  if (m.kind === 'prestataire') {
    return 'Téléchargez l’application, choisissez « Prestataire » et complétez votre profil : notre équipe le valide sous 24 à 48 h.'
  }
  return 'Mille Services est disponible sur iPhone et Android. Trouvez un professionnel près de chez vous en quelques minutes.'
})

watch([downloadModal, mobileNavOpen], ([modal, navOpen]) => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = modal || navOpen ? 'hidden' : ''
})

function closeDownloadModal() {
  downloadModal.value = null
}

function openServiceDownloadModal(label: string) {
  downloadModal.value = { kind: 'service', label }
  heroSearchFocused.value = false
}

function openParrainageModal() {
  downloadModal.value = { kind: 'parrainage' }
}

function openAppDownloadModal() {
  downloadModal.value = { kind: 'app' }
}

function openPrestataireModal() {
  downloadModal.value = { kind: 'prestataire' }
}

function onModalKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && downloadModal.value) {
    closeDownloadModal()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onModalKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onModalKeydown)
})

const navItems = [
  { label: 'Accueil', hash: '#home', to: '/#home' },
  { label: 'Explorer', hash: '#explorer', to: '/#explorer' },
  { label: 'Entreprises', hash: '#entreprises', to: '/#entreprises' },
  { label: 'Offres entreprises', hash: '#offres-entreprises', to: '/offres-entreprises' },
  { label: 'Devenir prestataire', hash: '#devenir-prestataire', to: '/#devenir-prestataire' },
  { label: 'FAQ', hash: '#faq', to: '/#faq' },
] as const

const quickTags = ['Plomberie', 'Électricité', 'Ménage', 'Climatisation'] as const

const heroStats = [
  { value: '40', label: 'métiers disponibles', plus: true, kind: 'count', target: 40, suffix: '' },
  { value: '24h/7', label: 'assistance clients', plus: false, kind: 'static', target: 0, suffix: '' },
  { value: '3', label: 'offres entreprises', plus: false, kind: 'count', target: 3, suffix: '' },
  { value: '100%', label: 'prestataires vérifiés', plus: false, kind: 'count', target: 100, suffix: '%' },
] as const

const displayedStats = ref(heroStats.map((s) => (s.kind === 'count' ? 0 : 0)))
const statsAnimated = ref(false)
const statsBlockRef = ref<HTMLElement | null>(null)
let statsIo: IntersectionObserver | null = null
let statsRaf = 0

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3
}

function animateStats() {
  if (statsAnimated.value) return
  statsAnimated.value = true
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReduced) {
    displayedStats.value = heroStats.map((s) => (s.kind === 'count' ? s.target : 0))
    return
  }
  const duration = 1400
  const start = performance.now()
  const tick = (now: number) => {
    const p = Math.min(1, (now - start) / duration)
    const e = easeOutCubic(p)
    displayedStats.value = heroStats.map((s) =>
      s.kind === 'count' ? Math.round(s.target * e) : 0,
    )
    if (p < 1) statsRaf = requestAnimationFrame(tick)
  }
  statsRaf = requestAnimationFrame(tick)
}

const entrepriseFeatures = [
  {
    title: 'Prestataires vérifiés',
    body: 'Des professionnels contrôlés, notés et disponibles près de vos sites.',
    tint: 'linear-gradient(145deg,#FDE68A,#F6C431)',
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#020B51" stroke-width="2" stroke-linecap="round"><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>`,
  },
  {
    title: 'Une facture par mois',
    body: 'Regroupez toutes les interventions dans une facturation claire et unique.',
    tint: 'linear-gradient(145deg,#BFDBFE,#60A5FA)',
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#020B51" stroke-width="2" stroke-linecap="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>`,
  },
  {
    title: 'Multi-sites simplifié',
    body: 'Pilotez bureaux, agences et entrepôts depuis un seul tableau de bord.',
    tint: 'linear-gradient(145deg,#FED7AA,#FB923C)',
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#020B51" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 19c1.5-3 4-5 6-5s4.5 2 6 5M14 19c.7-1.5 2-3 3.5-3S20 17 21 19"/></svg>`,
  },
  {
    title: 'Alertes & suivi',
    body: 'Soyez notifié à chaque étape : acceptation, arrivée, fin et paiement.',
    tint: 'linear-gradient(145deg,#93C5FD,#3B82F6)',
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#020B51" stroke-width="2" stroke-linecap="round"><path d="M6 9a6 6 0 0112 0c0 7 2 7 2 9H4c0-2 2-2 2-9z"/><path d="M10 20a2 2 0 004 0"/></svg>`,
  },
] as const

const buildingIconLight = `<svg viewBox="0 0 40 40" width="36" height="36"><rect x="8" y="16" width="24" height="16" rx="3" fill="#7AA2FF"/><rect x="14" y="8" width="12" height="10" rx="2" fill="#A8C4FF"/><rect x="12" y="20" width="4" height="4" fill="#E8EEFF"/><rect x="18" y="20" width="4" height="4" fill="#E8EEFF"/><rect x="24" y="20" width="4" height="4" fill="#E8EEFF"/></svg>`
const buildingIconDark = `<svg viewBox="0 0 40 40" width="36" height="36"><rect x="8" y="16" width="24" height="16" rx="3" fill="#020B51"/><rect x="14" y="8" width="12" height="10" rx="2" fill="#1E3A8A"/><rect x="12" y="20" width="4" height="4" fill="#F6C431"/><rect x="18" y="20" width="4" height="4" fill="#F6C431"/><rect x="24" y="20" width="4" height="4" fill="#F6C431"/></svg>`

const entreprisePrestations = [
  {
    n: '01',
    label: 'Nettoyage et entretien des locaux',
    icon: `<svg viewBox="0 0 32 32" width="28" height="28"><rect x="12" y="4" width="8" height="6" rx="2" fill="#A5B4FC"/><path d="M10 10h12l-2 16H12L10 10z" fill="#818CF8"/></svg>`,
  },
  {
    n: '02',
    label: 'Électricité et maintenance technique',
    icon: `<svg viewBox="0 0 32 32" width="28" height="28"><circle cx="16" cy="14" r="8" fill="#FDE68A"/><path d="M16 8l-2 7h3l-1.5 6 6-9h-3l2.5-4z" fill="#F59E0B"/><path d="M13 24h6M14 27h4" stroke="#B45309" stroke-width="2" stroke-linecap="round"/></svg>`,
  },
  {
    n: '03',
    label: 'Climatisation et confort des espaces',
    icon: `<svg viewBox="0 0 32 32" width="28" height="28"><rect x="4" y="10" width="24" height="10" rx="3" fill="#7DD3FC"/><rect x="7" y="13" width="18" height="4" rx="1.5" fill="#E0F2FE"/><path d="M9 22v3M16 22v3M23 22v3" stroke="#0284C7" stroke-width="2" stroke-linecap="round"/></svg>`,
  },
  {
    n: '04',
    label: 'Plomberie et sanitaires',
    icon: `<svg viewBox="0 0 32 32" width="28" height="28"><path d="M10 6h12v6H10z" fill="#93C5FD"/><path d="M14 12v10a2 2 0 002 2h0a2 2 0 002-2V12" stroke="#2563EB" stroke-width="2.5" fill="none"/><circle cx="16" cy="8" r="2" fill="#1D4ED8"/></svg>`,
  },
  {
    n: '05',
    label: 'Sécurité et contrôle d’accès',
    icon: `<svg viewBox="0 0 32 32" width="28" height="28"><path d="M16 4l10 4v7c0 7-4 11-10 13C10 26 6 22 6 15V8l10-4z" fill="#86EFAC"/><path d="M12 16l3 3 5-6" fill="none" stroke="#166534" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  {
    n: '06',
    label: 'Peinture et petits travaux',
    icon: `<svg viewBox="0 0 32 32" width="28" height="28"><rect x="8" y="6" width="16" height="14" rx="3" fill="#FDBA74"/><path d="M12 20v6M20 20v6M10 26h12" stroke="#C2410C" stroke-width="2" stroke-linecap="round"/><rect x="11" y="9" width="10" height="6" rx="1.5" fill="#FFEDD5"/></svg>`,
  },
  {
    n: '07',
    label: 'Espaces verts et extérieurs',
    icon: `<svg viewBox="0 0 32 32" width="28" height="28"><circle cx="16" cy="12" r="7" fill="#86EFAC"/><path d="M16 12c-2 4-2 8-2 12M16 12c2 4 2 8 2 12M10 14c4 1 8 1 12 0" stroke="#166534" stroke-width="1.8" stroke-linecap="round"/><path d="M16 24v4" stroke="#166534" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  },
] as const

const { fetchOffres } = useEntreprisesApi()
const { data: offresEntreprisesApi } = await useAsyncData(
  'landing-offres-entreprises',
  async () => {
    try {
      return await fetchOffres()
    } catch {
      return null
    }
  },
)

const entrepriseOffres = computed(() => {
  const items = offresEntreprisesApi.value?.items
  if (!items?.length) {
    return [
      {
        code: 'ess',
        eyebrow: 'Petites structures',
        name: 'Offre Essentiel',
        price: '75 000 F',
        unit: ' HT / mois',
        featured: false,
        icon: buildingIconLight,
      },
      {
        code: 'pro',
        eyebrow: 'Le plus choisi',
        name: 'Offre Pro',
        price: '180 000 F',
        unit: ' HT / mois',
        featured: true,
        icon: buildingIconDark,
      },
      {
        code: 'sur',
        eyebrow: 'Grandes structures',
        name: 'Offre Sur mesure',
        price: 'Sur devis',
        unit: '',
        featured: false,
        icon: buildingIconLight,
      },
    ]
  }
  return items.map((o, idx) => ({
    code: o.code || o.id,
    eyebrow: o.tag || '',
    name: `Offre ${o.name}`,
    price:
      o.price == null
        ? 'Sur devis'
        : `${o.priceLabel}${o.priceLabel.includes('F') ? '' : ' F'}`,
    unit: o.price == null ? '' : o.unit.includes('HT') ? ' HT / mois' : ` ${o.unit}`,
    featured: o.featured,
    icon: o.featured || idx === 1 ? buildingIconDark : buildingIconLight,
  }))
})

const prestataireValueCards = [
  {
    title: 'Vos prix, vos règles',
    body: 'Fixez vos tarifs librement et acceptez uniquement les missions qui vous conviennent.',
    tint: 'linear-gradient(145deg,#FDE68A,#F6C431)',
    icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#020B51" stroke-width="2" stroke-linecap="round"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/><path d="M6 15h4"/></svg>`,
  },
  {
    title: 'Paiement garanti',
    body: 'Chaque prestation validée est payée via la plateforme, sans relance ni impayé.',
    tint: 'linear-gradient(145deg,#BFDBFE,#60A5FA)',
    icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#020B51" stroke-width="2" stroke-linecap="round"><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>`,
  },
] as const

const prestataireSteps = [
  {
    n: '1',
    title: 'Inscrivez-vous',
    body: 'Créez votre compte prestataire dans l’application.',
    featured: false,
  },
  {
    n: '2',
    title: 'Complétez votre profil',
    body: 'Photo, pièce d’identité et certificat de résidence.',
    featured: false,
  },
  {
    n: '3',
    title: 'Profil validé',
    body: 'Notre équipe vérifie votre dossier sous 24 à 48 h.',
    featured: false,
  },
  {
    n: '4',
    title: 'Recevez des demandes',
    body: 'Ajoutez vos services et vos prix, et passez en ligne.',
    featured: true,
  },
] as const

const howItWorksSteps = [
  {
    n: '01',
    title: 'Décrivez votre besoin',
    body: 'Choisissez le service, vos prestations et votre adresse. Le prix s’affiche tout de suite.',
    featured: false,
    icon: `<svg viewBox="0 0 96 96" width="112" height="112" xmlns="http://www.w3.org/2000/svg">
      <rect x="24" y="18" width="48" height="62" rx="10" fill="#5B8CFF"/>
      <rect x="30" y="28" width="36" height="46" rx="6" fill="#E8F0FF"/>
      <rect x="36" y="12" width="24" height="12" rx="4" fill="#F6C431"/>
      <path d="M38 42h20M38 52h16M38 62h18" stroke="#7AA2FF" stroke-width="4" stroke-linecap="round"/>
      <circle cx="68" cy="66" r="12" fill="#22C55E"/>
      <path d="M62 66l4 4 8-8" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
  },
  {
    n: '02',
    title: 'Comparez les prestataires',
    body: 'Note, avis, distance et tarifs : choisissez le professionnel vérifié qui vous convient.',
    featured: true,
    icon: `<svg viewBox="0 0 96 96" width="112" height="112" xmlns="http://www.w3.org/2000/svg">
      <rect x="22" y="22" width="52" height="56" rx="14" fill="#E8EEFF"/>
      <circle cx="48" cy="42" r="14" fill="#94A3B8"/>
      <path d="M28 72c4-12 12-18 20-18s16 6 20 18" fill="#64748B"/>
      <circle cx="66" cy="64" r="13" fill="#22C55E"/>
      <path d="M60 64l4 4 8-8" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
  },
  {
    n: '03',
    title: 'Suivez et payez dans l’app',
    body: 'Suivez son arrivée en direct, puis payez en toute sécurité dans l’application.',
    featured: false,
    icon: `<svg viewBox="0 0 96 96" width="112" height="112" xmlns="http://www.w3.org/2000/svg">
      <rect x="30" y="14" width="36" height="64" rx="10" fill="#1E293B"/>
      <rect x="34" y="22" width="28" height="44" rx="4" fill="#DBEAFE"/>
      <path d="M40 52c6-10 16-10 22 0" fill="none" stroke="#3B82F6" stroke-width="3" stroke-linecap="round"/>
      <circle cx="48" cy="42" r="4" fill="#EF4444"/>
      <rect x="54" y="58" width="28" height="18" rx="4" fill="#F6C431" transform="rotate(-12 68 67)"/>
      <rect x="58" y="62" width="20" height="4" rx="1" fill="#FDE68A" transform="rotate(-12 68 64)"/>
    </svg>`,
  },
] as const

/** Icônes “3D” légères (SVG colorés) — alignées sur le mock Explorer. */
const filled = (body: string) =>
  `<svg viewBox="0 0 48 48" width="48" height="48" xmlns="http://www.w3.org/2000/svg">${body}</svg>`

type ExplorerMetier = { label: string; image: string | null; icon: string }

const explorerMetierIcons: Record<string, { image: string | null; icon: string }> = {
  Plomberie: {
    image: 'https://res.cloudinary.com/dktazufhq/image/upload/v1793560925/milleservices/documents/file_q7wtkz.png',
    icon: '',
  },
  Carrelage: {
    image: 'https://res.cloudinary.com/dktazufhq/image/upload/v1793560797/milleservices/documents/file_rkwk6k.png',
    icon: '',
  },
  Électricité: {
    image: null,
    icon: filled('<circle cx="24" cy="22" r="12" fill="#FDE68A"/><path d="M21 34h6M22 38h4" stroke="#B45309" stroke-width="2.2" stroke-linecap="round"/><path d="M24 12l-3 10h4l-2 8 8-12h-4l3-6z" fill="#F59E0B"/>'),
  },
  Climatisation: {
    image: null,
    icon: filled('<rect x="8" y="14" width="32" height="16" rx="4" fill="#7DD3FC"/><rect x="11" y="17" width="26" height="6" rx="2" fill="#E0F2FE"/><path d="M14 34v3M24 34v3M34 34v3" stroke="#0284C7" stroke-width="2.4" stroke-linecap="round"/>'),
  },
  Ménage: {
    image: null,
    icon: filled('<rect x="18" y="10" width="12" height="8" rx="2" fill="#A5B4FC"/><path d="M16 18h16l-2 20H18L16 18z" fill="#818CF8"/><circle cx="24" cy="28" r="3" fill="#EEF2FF"/>'),
  },
  Peinture: {
    image: 'https://res.cloudinary.com/dktazufhq/image/upload/v1793560847/milleservices/documents/file_vpa9x7.png',
    icon: '',
  },
  Maçonnerie: {
    image: null,
    icon: filled('<rect x="8" y="28" width="32" height="8" rx="1" fill="#FDBA74"/><rect x="8" y="20" width="15" height="7" rx="1" fill="#FB923C"/><rect x="25" y="20" width="15" height="7" rx="1" fill="#FB923C"/><rect x="14" y="12" width="20" height="7" rx="1" fill="#F97316"/>'),
  },
  'Menuiserie bois': {
    image: null,
    icon: filled('<path d="M10 34L24 10l14 24H10z" fill="#FCD34D"/><path d="M18 34l6-10 6 10H18z" fill="#D97706"/><rect x="22" y="30" width="4" height="8" fill="#92400E"/>'),
  },
  'Coiffure femme': {
    image: null,
    icon: filled('<path d="M14 20c0-6 4-10 10-10s10 4 10 10c0 4-2 6-4 8H18c-2-2-4-4-4-8z" fill="#F9A8D4"/><rect x="20" y="28" width="8" height="12" rx="2" fill="#EC4899"/><circle cx="34" cy="16" r="3" fill="#FBCFE8"/>'),
  },
  'Mécanique moto': {
    image: null,
    icon: filled('<rect x="10" y="22" width="22" height="10" rx="4" fill="#F87171"/><circle cx="16" cy="34" r="5" fill="#334155"/><circle cx="32" cy="34" r="5" fill="#334155"/><path d="M30 22l6-6h4" stroke="#0F172A" stroke-width="2.2" stroke-linecap="round" fill="none"/>'),
  },
  Jardinage: {
    image: null,
    icon: filled('<ellipse cx="24" cy="18" rx="10" ry="8" fill="#86EFAC"/><rect x="21" y="24" width="6" height="12" fill="#4ADE80"/><rect x="14" y="34" width="20" height="6" rx="2" fill="#A16207"/>'),
  },
  'Réseaux informatiques': {
    image: null,
    icon: filled('<rect x="8" y="12" width="32" height="20" rx="3" fill="#38BDF8"/><rect x="11" y="15" width="26" height="12" rx="1.5" fill="#E0F2FE"/><path d="M24 8a10 10 0 0110 10M24 12a6 6 0 016 6" stroke="#0284C7" stroke-width="2" stroke-linecap="round" fill="none"/>'),
  },
  'Menuiserie aluminium': {
    image: null,
    icon: filled('<rect x="10" y="12" width="28" height="24" rx="2" fill="#CBD5E1"/><rect x="14" y="16" width="20" height="16" fill="#E2E8F0"/><rect x="22" y="28" width="4" height="8" fill="#64748B"/>'),
  },
  'Menuiserie métallique': {
    image: null,
    icon: filled('<rect x="12" y="10" width="24" height="28" rx="2" fill="#94A3B8"/><rect x="16" y="14" width="16" height="12" fill="#E2E8F0"/><circle cx="30" cy="30" r="2" fill="#475569"/>'),
  },
  Serrurerie: {
    image: null,
    icon: filled('<rect x="18" y="22" width="12" height="16" rx="2" fill="#FBBF24"/><circle cx="24" cy="16" r="8" fill="none" stroke="#F59E0B" stroke-width="3"/><circle cx="24" cy="30" r="2" fill="#92400E"/>'),
  },
  Vitrerie: {
    image: null,
    icon: filled('<rect x="10" y="12" width="28" height="24" rx="2" fill="#BAE6FD"/><path d="M10 12l28 24M38 12L10 36" stroke="#38BDF8" stroke-width="2"/><rect x="10" y="12" width="28" height="24" rx="2" fill="none" stroke="#0284C7" stroke-width="2"/>'),
  },
  'Staff et plâtre': {
    image: null,
    icon: filled('<rect x="8" y="30" width="32" height="6" rx="1" fill="#E7E5E4"/><path d="M12 30V18l12-6 12 6v12" fill="#F5F5F4" stroke="#A8A29E" stroke-width="2"/>'),
  },
  'Pose de papier peint': {
    image: null,
    icon: filled('<rect x="10" y="10" width="28" height="28" rx="2" fill="#FDE68A"/><path d="M10 18h28M10 26h28M10 34h28" stroke="#F59E0B" stroke-width="2"/><rect x="30" y="10" width="8" height="28" fill="#FEF3C7"/>'),
  },
  Tapisserie: {
    image: null,
    icon: filled('<rect x="12" y="10" width="24" height="28" rx="2" fill="#DDD6FE"/><path d="M16 16h16M16 22h16M16 28h12" stroke="#8B5CF6" stroke-width="2" stroke-linecap="round"/>'),
  },
  Débouchage: {
    image: null,
    icon: filled('<circle cx="24" cy="18" r="8" fill="#94A3B8"/><rect x="20" y="24" width="8" height="14" rx="2" fill="#64748B"/><path d="M16 38h16" stroke="#334155" stroke-width="3" stroke-linecap="round"/>'),
  },
  'Froid et frigoriste': {
    image: null,
    icon: filled('<rect x="12" y="10" width="24" height="28" rx="3" fill="#BAE6FD"/><rect x="16" y="14" width="16" height="8" rx="1" fill="#E0F2FE"/><circle cx="24" cy="30" r="3" fill="#0EA5E9"/>'),
  },
  Électroménager: {
    image: null,
    icon: filled('<rect x="12" y="8" width="24" height="32" rx="3" fill="#93C5FD"/><circle cx="24" cy="24" r="8" fill="#DBEAFE"/><circle cx="24" cy="24" r="4" fill="#3B82F6"/><rect x="20" y="12" width="8" height="2" rx="1" fill="#1D4ED8"/>'),
  },
  'Réparation TV': {
    image: null,
    icon: filled('<rect x="8" y="12" width="32" height="20" rx="2" fill="#1E293B"/><rect x="11" y="15" width="26" height="14" fill="#38BDF8"/><rect x="20" y="34" width="8" height="3" fill="#64748B"/>'),
  },
  'Technicien CHR': {
    image: null,
    icon: filled('<rect x="14" y="14" width="20" height="20" rx="3" fill="#FED7AA"/><circle cx="24" cy="24" r="5" fill="#FB923C"/><circle cx="34" cy="16" r="5" fill="#FBBF24"/><path d="M32 16l4 4M36 16l-4 4" stroke="#92400E" stroke-width="1.6"/>'),
  },
  Électromécanique: {
    image: null,
    icon: filled('<rect x="14" y="14" width="20" height="22" rx="3" fill="#86EFAC"/><path d="M24 18l-3 8h4l-2 8 8-12h-4l3-4z" fill="#FDE68A"/><rect x="18" y="12" width="12" height="4" rx="1" fill="#22C55E"/>'),
  },
  'Lessive et repassage': {
    image: null,
    icon: filled('<path d="M12 34l8-20h8l8 20H12z" fill="#CBD5E1"/><rect x="18" y="18" width="12" height="4" rx="1" fill="#64748B"/><path d="M20 28h8" stroke="#334155" stroke-width="2"/>'),
  },
  'Entretien de piscine': {
    image: null,
    icon: filled('<rect x="8" y="22" width="32" height="14" rx="2" fill="#7DD3FC"/><path d="M10 22c4-8 24-8 28 0" fill="#38BDF8"/><path d="M14 18v10M20 16v12" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'),
  },
  'Traitement phytosanitaire': {
    image: null,
    icon: filled('<rect x="16" y="18" width="16" height="18" rx="4" fill="#86EFAC"/><path d="M24 18V12M20 12h8" stroke="#166534" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="28" r="3" fill="#22C55E"/>'),
  },
  Vulcanisation: {
    image: null,
    icon: filled('<circle cx="24" cy="24" r="14" fill="#1E293B"/><circle cx="24" cy="24" r="8" fill="#334155"/><circle cx="24" cy="24" r="3" fill="#94A3B8"/>'),
  },
  'Tôlerie auto et moto': {
    image: null,
    icon: filled('<path d="M10 28h28l-4-10H14l-4 10z" fill="#F87171"/><rect x="12" y="28" width="24" height="6" rx="1" fill="#EF4444"/><circle cx="16" cy="36" r="3" fill="#334155"/><circle cx="32" cy="36" r="3" fill="#334155"/>'),
  },
  Maquillage: {
    image: null,
    icon: filled('<rect x="20" y="8" width="8" height="20" rx="2" fill="#F9A8D4"/><rect x="20" y="28" width="8" height="12" rx="2" fill="#EC4899"/><circle cx="24" cy="14" r="2" fill="#FEF2F2"/>'),
  },
  'Massage pour femme': {
    image: null,
    icon: filled('<ellipse cx="24" cy="28" rx="12" ry="8" fill="#D8B4FE"/><circle cx="18" cy="20" r="5" fill="#E9D5FF"/><circle cx="28" cy="18" r="6" fill="#C4B5FD"/><circle cx="24" cy="14" r="3" fill="#FBCFE8"/>'),
  },
  'Pédicure et manucure': {
    image: null,
    icon: filled('<rect x="18" y="10" width="12" height="22" rx="3" fill="#FDA4AF"/><rect x="20" y="32" width="8" height="8" rx="2" fill="#FB7185"/><circle cx="24" cy="18" r="2" fill="#fff"/>'),
  },
  Couture: {
    image: null,
    icon: filled('<circle cx="24" cy="24" r="12" fill="#C4B5FD"/><circle cx="24" cy="24" r="4" fill="#EDE9FE"/><path d="M24 12v24M12 24h24" stroke="#7C3AED" stroke-width="2"/><path d="M30 14l8-4" stroke="#5B21B6" stroke-width="2" stroke-linecap="round"/>'),
  },
  Cordonnerie: {
    image: null,
    icon: filled('<path d="M8 30c4-2 8-4 14-4h10c4 0 8 2 8 6v2H8v-4z" fill="#A16207"/><path d="M10 28c2-6 8-10 14-8" stroke="#78350F" stroke-width="2" fill="none"/><ellipse cx="16" cy="34" rx="6" ry="3" fill="#92400E"/>'),
  },
  Vidéosurveillance: {
    image: null,
    icon: filled('<rect x="10" y="16" width="22" height="14" rx="3" fill="#94A3B8"/><circle cx="21" cy="23" r="4" fill="#0F172A"/><circle cx="21" cy="23" r="2" fill="#38BDF8"/><path d="M32 20l8-4v16l-8-4V20z" fill="#64748B"/>'),
  },
  'Santé à domicile': {
    image: null,
    icon: filled('<rect x="12" y="14" width="24" height="20" rx="3" fill="#FCA5A5"/><path d="M22 18v12M16 24h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect x="20" y="10" width="8" height="5" rx="1" fill="#EF4444"/>'),
  },
  'Assistance personnes âgées': {
    image: null,
    icon: filled('<path d="M24 20c4 0 8 4 8 10H16c0-6 4-10 8-10z" fill="#F9A8D4"/><circle cx="24" cy="14" r="5" fill="#FBCFE8"/><path d="M30 34l6 6M32 32l4-2" stroke="#BE185D" stroke-width="2.4" stroke-linecap="round"/><path d="M18 22l-4 4" fill="#F472B6"/>'),
  },
  Nounou: {
    image: null,
    icon: filled('<path d="M22 12c0-2 2-4 4-4s3 1 3 3-2 4-4 5" stroke="#F9A8D4" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="18" y="20" width="12" height="16" rx="6" fill="#FEF3C7"/><circle cx="24" cy="18" r="2" fill="#FDE68A"/>'),
  },
}

const explorerMetiersPreviewLabels = [
  'Plomberie',
  'Carrelage',
  'Électricité',
  'Climatisation',
  'Ménage',
  'Peinture',
  'Maçonnerie',
  'Menuiserie bois',
  'Coiffure femme',
  'Mécanique moto',
  'Jardinage',
  'Réseaux informatiques',
] as const

const explorerMetiersAllLabels = [
  'Plomberie',
  'Électricité',
  'Maçonnerie',
  'Carrelage',
  'Peinture',
  'Menuiserie bois',
  'Menuiserie aluminium',
  'Menuiserie métallique',
  'Serrurerie',
  'Vitrerie',
  'Staff et plâtre',
  'Pose de papier peint',
  'Tapisserie',
  'Débouchage',
  'Climatisation',
  'Froid et frigoriste',
  'Électroménager',
  'Réparation TV',
  'Technicien CHR',
  'Électromécanique',
  'Ménage',
  'Lessive et repassage',
  'Entretien de piscine',
  'Jardinage',
  'Traitement phytosanitaire',
  'Mécanique moto',
  'Vulcanisation',
  'Tôlerie auto et moto',
  'Coiffure femme',
  'Maquillage',
  'Massage pour femme',
  'Pédicure et manucure',
  'Couture',
  'Cordonnerie',
  'Réseaux informatiques',
  'Vidéosurveillance',
  'Santé à domicile',
  'Assistance personnes âgées',
  'Nounou',
] as const

function metierFromLabel(label: string): ExplorerMetier {
  const visual = explorerMetierIcons[label] ?? {
    image: null,
    icon: filled(`<circle cx="24" cy="24" r="12" fill="#BFDBFE"/><text x="24" y="28" text-anchor="middle" font-size="14" font-weight="700" fill="#1E3A8A">${label.slice(0, 1)}</text>`),
  }
  return { label, image: visual.image, icon: visual.icon }
}

const explorerMetiersPreview = explorerMetiersPreviewLabels.map(metierFromLabel)
const explorerMetiersAll = explorerMetiersAllLabels.map(metierFromLabel)

const explorerMetiersOpen = ref(false)
const visibleExplorerMetiers = computed(() =>
  explorerMetiersOpen.value ? explorerMetiersAll : explorerMetiersPreview,
)

function normalizeSearch(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

const heroSuggestions = computed(() => {
  const q = heroQuery.value.trim()
  if (!q) return [] as ExplorerMetier[]
  const nq = normalizeSearch(q)
  return explorerMetiersAll
    .filter((m) => normalizeSearch(m.label).includes(nq))
    .slice(0, 5)
})

const showHeroSuggestions = computed(
  () => heroSearchFocused.value && heroQuery.value.trim().length > 0,
)

const downloadModalMetier = computed(() => {
  const m = downloadModal.value
  if (!m) return null
  if (m.kind === 'service') return metierFromLabel(m.label)
  if (m.kind === 'prestataire') return metierFromLabel('Électricité')
  return null
})

const downloadModalIconImage = computed(() => downloadModalMetier.value?.image || null)
const downloadModalIconHtml = computed(() => downloadModalMetier.value?.icon || null)

function onHeroSearchBlur() {
  window.setTimeout(() => {
    heroSearchFocused.value = false
  }, 120)
}

function selectHeroMetier(label: string) {
  heroQuery.value = label
  openServiceDownloadModal(label)
}

function onHeroSearch() {
  const q = heroQuery.value.trim()
  if (!q) {
    openAppDownloadModal()
    return
  }
  const nq = normalizeSearch(q)
  const exact = explorerMetiersAll.find((m) => normalizeSearch(m.label) === nq)
  const first = exact ?? heroSuggestions.value[0]
  if (first) {
    selectHeroMetier(first.label)
    return
  }
  openAppDownloadModal()
}

function scrollToTelechargerApp() {
  openAppDownloadModal()
}

function scrollToHashTarget(hash: string) {
  if (!hash || typeof document === 'undefined') return
  const id = hash.startsWith('#') ? hash.slice(1) : hash
  nextTick(() => {
    requestAnimationFrame(() => {
      const el = document.getElementById(id)
  if (!el) return
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({
    behavior: reduceMotion ? 'auto' : 'smooth',
    block: 'start',
  })
    })
  })
}



/** FAQ (contenu éditorial) */
const faqItems = [
  {
    id: 'demande',
    question: 'Comment demander un Mille Services ?',
    answer:
      'Décrivez votre besoin, indiquez le type de service et le lieu d’intervention : vous recevez les propositions des prestataires proches de chez vous, avec leurs prix, leur note et leurs avis.',
  },
  {
    id: 'prestataire',
    question: 'Comment devenir prestataire Mille Services ?',
    answer:
      'Inscrivez-vous, complétez votre profil et vos documents. Une fois votre profil validé par notre équipe, ajoutez vos compétences et vos prix : vous recevez les demandes autour de vous.',
  },
  {
    id: 'pourquoi',
    question: 'Pourquoi Mille Services ?',
    answer:
      'C’est le moyen simple, rapide et fiable de trouver des prestataires près de chez vous. Tous les services sont réunis sur une seule plateforme, avec un paiement sécurisé dans l’application.',
  },
  {
    id: 'double-profil',
    question: 'Peut-on avoir un profil client et un profil prestataire ?',
    answer:
      'Oui. Un même compte peut avoir un profil client pour commander des services et un profil prestataire pour en proposer.',
  },
  {
    id: 'entreprises',
    question: 'Proposez-vous des offres pour les entreprises ?',
    answer:
      'Oui. Trois formules mensuelles couvrent l’entretien, la maintenance et la sécurité de vos locaux, avec une facture unique et un espace entreprise pour suivre vos demandes.',
  },
  {
    id: 'parrainage',
    question: 'Comment fonctionne le parrainage ?',
    answer:
      'Chaque proche qui s’inscrit avec votre code vous rapporte 500 F, soit 10 points. À 200 points, vous payez un service jusqu’à 10 000 F avec vos points.',
  },
  {
    id: 'aide',
    question: '24h/7 : besoin d’aide ?',
    answer:
      'Notre équipe vous accompagne 24h/24 et 7j/7, par téléphone au +221 76 644 44 00 ou au +221 32 824 17 67.',
  },
] as const

const openFaqIndex = ref<number | null>(0)

function toggleFaq(index: number) {
  openFaqIndex.value = openFaqIndex.value === index ? null : index
}

/** FAQ : animation au scroll (relancée à chaque entrée dans le viewport) */
const faqListRef = ref<HTMLElement | null>(null)
const faqSectionVisible = ref(false)

function playFaqEntrance() {
  faqSectionVisible.value = false
  nextTick(() => {
    requestAnimationFrame(() => {
      faqSectionVisible.value = true
    })
  })
}

function resetFaqEntrance() {
  faqSectionVisible.value = false
}

let faqIo: IntersectionObserver | null = null

/** Avis publics (API Nest) */
interface AvisPublicItem {
  id: string
  nomClient: string
  note: number
  commentaire: string | null
  avatarUrl: string | null
  anonyme?: boolean
}

const { data: avisRaw, pending: avisPending } = await useFetch<AvisPublicItem[]>(
  '/prestataires/public/avis',
  {
    baseURL: (config.public.apiBase as string) || 'http://localhost:3000',
    default: () => [],
    transform: (res: unknown): AvisPublicItem[] => {
      if (Array.isArray(res)) return res as AvisPublicItem[]
      if (
        res &&
        typeof res === 'object' &&
        'data' in res &&
        Array.isArray((res as { data: unknown }).data)
      ) {
        return (res as { data: AvisPublicItem[] }).data
      }
      return []
    },
  },
)

const avisList = computed(() => avisRaw.value ?? [])

const avisOffset = ref(0)
let avisRotateTimer: number | null = null

/** Avis affiché (rotation de tous les avis, 1 h) */
const featuredAvis = computed((): AvisPublicItem | null => {
  const list = avisList.value
  if (!list.length) return null
  return list[avisOffset.value % list.length] ?? null
})

const AVIS_ROTATE_INTERVAL_MS = 60 * 60 * 1000

function stopAvisRotate() {
  if (avisRotateTimer != null) {
    window.clearInterval(avisRotateTimer)
    avisRotateTimer = null
  }
}

function startAvisRotate() {
  if (!import.meta.client) return
  stopAvisRotate()
  const len = avisList.value.length
  if (len <= 1) {
    avisOffset.value = 0
    return
  }
  avisRotateTimer = window.setInterval(() => {
        const l = avisList.value.length
    if (l > 1) {
      avisOffset.value = (avisOffset.value + 1) % l
    }
  }, AVIS_ROTATE_INTERVAL_MS)
}

watch(
  () => avisList.value.length,
  () => {
    if (!import.meta.client) return
    startAvisRotate()
  },
)

onMounted(() => {
  startAvisRotate()
})

onBeforeUnmount(() => {
  stopAvisRotate()
})

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0]![0]!}${parts[1]![0]!}`.toUpperCase()
  }
  return name.slice(0, 2).toUpperCase() || '?'
}

function avatarSrc(url: string) {
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  const base = (config.public.apiBase as string) || ''
  return url.startsWith('/') ? `${base}${url}` : `${base}/${url}`
}

/** Hero : animations au scroll (relancées à chaque entrée dans le viewport) */
const heroBlockRef = ref<HTMLElement | null>(null)
const heroSectionVisible = ref(false)

function playHeroEntrance() {
  heroSectionVisible.value = false
  nextTick(() => {
    requestAnimationFrame(() => {
      heroSectionVisible.value = true
    })
  })
}

function resetHeroEntrance() {
  heroSectionVisible.value = false
}

let heroIo: IntersectionObserver | null = null

/** Section Prestataires (3) : entrée au scroll */
const prestataireSectionBlockRef = ref<HTMLElement | null>(null)
const prestataireSectionVisible = ref(false)

function playPrestataireSectionEntrance() {
  prestataireSectionVisible.value = false
  nextTick(() => {
    requestAnimationFrame(() => {
      prestataireSectionVisible.value = true
    })
  })
}

function resetPrestataireSectionEntrance() {
  prestataireSectionVisible.value = false
}

let prestataireSectionIo: IntersectionObserver | null = null
let revealIo: IntersectionObserver | null = null

function observeRevealElements(root: ParentNode = document) {
  if (typeof IntersectionObserver === 'undefined') return
  if (!revealIo) {
    revealIo = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement
          if (entry.isIntersecting) {
            el.classList.add('reveal--in')
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
  }
  root.querySelectorAll('.reveal:not(.reveal--in)').forEach((el) => {
    revealIo?.observe(el)
  })
}

onMounted(() => {
  scrollToHashTarget(route.hash)
  observeRevealElements()

  const statsEl = statsBlockRef.value
  if (statsEl && typeof IntersectionObserver !== 'undefined') {
    statsIo = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry?.isIntersecting) return
        animateStats()
        statsIo?.disconnect()
        statsIo = null
      },
      { threshold: 0.35 },
    )
    statsIo.observe(statsEl)
  }

  const heroEl = heroBlockRef.value
  if (heroEl && typeof IntersectionObserver !== 'undefined') {
    heroIo = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        if (entry.isIntersecting) {
          playHeroEntrance()
        } else {
          resetHeroEntrance()
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -5% 0px' },
    )
    heroIo.observe(heroEl)
  }

  const prestataireEl = prestataireSectionBlockRef.value
  if (prestataireEl && typeof IntersectionObserver !== 'undefined') {
    prestataireSectionIo = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        if (entry.isIntersecting) {
          playPrestataireSectionEntrance()
        } else {
          resetPrestataireSectionEntrance()
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -5% 0px' },
    )
    prestataireSectionIo.observe(prestataireEl)
  }

  const faqEl = faqListRef.value
  if (faqEl && typeof IntersectionObserver !== 'undefined') {
    faqIo = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        if (entry.isIntersecting) {
          playFaqEntrance()
        } else {
          resetFaqEntrance()
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    faqIo.observe(faqEl)
  }
})

onUnmounted(() => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
  if (avisRotateTimer) clearInterval(avisRotateTimer)
  if (statsRaf) cancelAnimationFrame(statsRaf)
  statsIo?.disconnect()
  statsIo = null
  heroIo?.disconnect()
  heroIo = null
  prestataireSectionIo?.disconnect()
  prestataireSectionIo = null
  faqIo?.disconnect()
  faqIo = null
  revealIo?.disconnect()
  revealIo = null
})

function isNavActive(hash: string) {
  if (route.path !== '/') return false
  const current = route.hash || '#home'
  return current === hash
}

function navPillClass(active: boolean, fullWidth = false) {
  return [
    'rounded-full px-2.5 py-1.5 text-[13px] font-medium transition-colors xl:px-3',
    fullWidth ? 'w-full px-3 py-2 text-left text-sm' : '',
    active
      ? 'bg-[#E8EEFF] font-semibold text-[#020B51]'
      : 'text-[#8B8EA3] hover:bg-slate-50 hover:text-[#020B51]',
  ]
}

watch(
  () => route.hash,
  (hash) => scrollToHashTarget(hash),
)

useHead({
  title: 'Mille Services — Accueil',
  meta: [
    {
      name: 'description',
      content:
        'Plateforme de mise en relation entre particuliers et prestataires de services.',
    },
  ],
})
</script>

<style scoped>
.landing-dots {
  background-color: transparent;
  background-image: radial-gradient(#d0d4de 1.05px, transparent 1.05px);
  background-size: 18px 18px;
  opacity: 0.7;
  mask-image: linear-gradient(
    to bottom,
    #000 0%,
    #000 38%,
    rgba(0, 0, 0, 0.35) 58%,
    transparent 78%
  );
  -webkit-mask-image: linear-gradient(
    to bottom,
    #000 0%,
    #000 38%,
    rgba(0, 0, 0, 0.35) 58%,
    transparent 78%
  );
}

@keyframes hero-fade-up {
  from {
    opacity: 0;
    transform: translate3d(0, 2.25rem, 0) scale(0.985);
    filter: blur(8px);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
    filter: blur(0);
  }
}

@keyframes reveal-up {
  from {
    opacity: 0;
    transform: translate3d(0, 2rem, 0) scale(0.97);
    filter: blur(6px);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
    filter: blur(0);
  }
}

@keyframes soft-float {
  0%,
  100% {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  50% {
    transform: translate3d(0, -12px, 0) rotate(1.2deg);
  }
}

@keyframes progress-grow {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

@keyframes hero-accent-pop {
  0% {
    transform: scale(0.88) rotate(-2deg);
  opacity: 0;
}
  60% {
    transform: scale(1.04) rotate(0.5deg);
  }
  100% {
    transform: scale(1) rotate(0deg);
    opacity: 1;
  }
}

.reveal {
  opacity: 0;
  transform: translate3d(0, 2rem, 0) scale(0.97);
  will-change: transform, opacity, filter;
}

.reveal--in {
  animation: reveal-up 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  animation-delay: var(--reveal-delay, 0s);
}

.anim-float {
  animation: soft-float 4s ease-in-out infinite;
}

.card-lift {
  transition:
    transform 0.45s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.45s ease,
    border-color 0.3s ease;
}

.card-lift:hover {
  transform: translateY(-8px) scale(1.015);
  box-shadow: 0 28px 50px -26px rgba(2, 11, 81, 0.42);
}

.progress-fill {
  transform-origin: left center;
  animation: progress-grow 1.4s cubic-bezier(0.22, 1, 0.36, 1) 0.35s both;
}

.stat-value {
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}

.hero-block--visible .hero-title span {
  animation: hero-accent-pop 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.35s both;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.25s ease;
}

.modal-fade-enter-active > div:last-child,
.modal-fade-leave-active > div:last-child {
  transition:
    opacity 0.28s ease,
    transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-from > div:last-child,
.modal-fade-leave-to > div:last-child {
  opacity: 0;
  transform: translateY(12px) scale(0.97);
}

.metier-grid-enter-active,
.metier-grid-leave-active {
  transition:
    opacity 0.28s ease,
    transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.metier-grid-enter-from,
.metier-grid-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.96);
}

.metier-grid-move {
  transition: transform 0.28s ease;
}

.hero-title,
.hero-lead,
.hero-search,
.hero-tags,
.hero-b2b,
.hero-stores {
  opacity: 0;
  transform: translate3d(0, 2rem, 0);
}

.hero-block--visible .hero-title {
  animation: hero-fade-up 0.95s cubic-bezier(0.22, 1, 0.36, 1) 0.04s forwards;
}

.hero-block--visible .hero-lead {
  animation: hero-fade-up 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.16s forwards;
}

.hero-block--visible .hero-search {
  animation: hero-fade-up 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.28s forwards;
}

.hero-block--visible .hero-tags {
  animation: hero-fade-up 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.4s forwards;
}

.hero-block--visible .hero-b2b {
  animation: hero-fade-up 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.5s forwards;
}

.hero-block--visible .hero-stores {
  animation: hero-fade-up 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.6s forwards;
}

/* Section Explorer : entrée au scroll */
.prestataire-anim-left,
.prestataire-anim-right {
  opacity: 0;
  transform: translate3d(0, 2rem, 0) scale(0.98);
}

.prestataire-section-block--visible .prestataire-anim-left {
  animation: hero-fade-up 0.95s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.prestataire-section-block--visible .prestataire-anim-right {
  animation: hero-fade-up 0.95s cubic-bezier(0.22, 1, 0.36, 1) 0.2s forwards;
}

/* FAQ : accordéons — entrée en cascade depuis le bas */
@keyframes faq-item-rise {
  from {
    opacity: 0;
    transform: translate3d(0, 2rem, 0) scale(0.98);
    filter: blur(4px);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
    filter: blur(0);
  }
}

.faq-accordion-item {
  opacity: 0;
  transform: translate3d(0, 2rem, 0);
}

.faq-accordion-list--animate .faq-accordion-item {
  animation: faq-item-rise 0.75s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  animation-delay: var(--faq-stagger, 0s);
}

/* Carrousel avis clients */
.avis-carousel-enter-active,
.avis-carousel-leave-active {
  transition:
    opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.55s cubic-bezier(0.22, 1, 0.36, 1),
    filter 0.55s ease;
}

.avis-carousel-enter-from {
  opacity: 0;
  transform: translateX(1.75rem) scale(0.98);
  filter: blur(4px);
}

.avis-carousel-leave-to {
  opacity: 0;
  transform: translateX(-1.75rem) scale(0.98);
  filter: blur(4px);
}

.hero-suggest-icon :deep(svg) {
  width: 36px;
  height: 36px;
}

.service-modal-icon :deep(svg) {
  width: 84px;
  height: 84px;
}

.hero-tags button {
  transition:
    transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
    border-color 0.25s ease,
    color 0.25s ease,
    box-shadow 0.3s ease;
}

.hero-tags button:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 22px -14px rgba(2, 11, 81, 0.35);
}

.hero-search > div {
  transition:
    box-shadow 0.4s ease,
    transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.hero-block--visible .hero-search > div:focus-within {
  transform: translateY(-2px) scale(1.01);
  box-shadow: 0 22px 48px -20px rgba(68, 120, 255, 0.45);
}

@media (prefers-reduced-motion: reduce) {
  .landing-dots,
  .hero-title,
  .hero-lead,
  .hero-search,
  .hero-tags,
  .hero-b2b,
  .hero-stores,
  .hero-block--visible .hero-title span,
  .reveal,
  .reveal--in,
  .anim-float,
  .progress-fill {
    animation: none !important;
    opacity: 1;
    transform: none;
    filter: none;
  }

  .card-lift:hover,
  .hero-tags button:hover {
    transform: none;
    box-shadow: none;
  }

  .prestataire-anim-left,
  .prestataire-anim-right {
    animation: none;
    opacity: 1;
    transform: none;
  }

  .avis-carousel-enter-active,
  .avis-carousel-leave-active,
  .modal-fade-enter-active,
  .modal-fade-leave-active,
  .metier-grid-enter-active,
  .metier-grid-leave-active,
  .metier-grid-move {
    transition: none;
  }

  .avis-carousel-enter-from,
  .avis-carousel-leave-to {
    opacity: 1;
    transform: none;
    filter: none;
  }

  .faq-accordion-item {
    animation: none;
    opacity: 1;
    transform: none;
  }
}
</style>
