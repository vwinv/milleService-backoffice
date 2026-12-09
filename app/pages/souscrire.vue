<template>
  <div class="relative min-h-screen overflow-x-hidden bg-white text-slate-900">
    <div class="landing-dots pointer-events-none absolute inset-0 z-0" aria-hidden="true" />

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
            class="hidden items-center justify-center rounded-full bg-[#020B51] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#4478FF] sm:inline-flex lg:px-4 lg:text-sm"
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

    <main class="relative z-10 px-3 pb-16 pt-8 sm:px-4 sm:pb-20 sm:pt-10 lg:px-5">
      <div class="mx-auto max-w-[1100px]">
        <NuxtLink
          to="/offres-entreprises"
          class="inline-flex items-center text-sm font-semibold text-[#2F6BFF] transition hover:text-[#020B51]"
        >
          ← Retour aux offres
        </NuxtLink>

        <h1 class="mt-4 text-[clamp(2rem,3.8vw,3.1rem)] font-extrabold leading-[1.08] tracking-tight text-[#020B51]">
          Souscrire à une
          <span class="mt-2 inline-block rounded-[14px] bg-[#4478FF] px-3 py-1 text-white">
            offre entreprise
          </span>
        </h1>

        <div class="mt-8 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-6">
          <!-- Wizard -->
          <section
            class="rounded-[28px] border border-slate-200/80 bg-white p-5 shadow-[0_20px_50px_rgba(2,11,81,0.07)] sm:rounded-[32px] sm:p-8 lg:p-10"
          >
            <!-- Steps -->
            <ol class="mb-8 flex flex-wrap items-center gap-2 sm:gap-3" aria-label="Étapes">
              <li
                v-for="(label, idx) in stepLabels"
                :key="label"
                class="flex items-center gap-2"
              >
                <span
                  class="inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold"
                  :class="
                    step === idx + 1
                      ? 'bg-[#020B51] text-white'
                      : step > idx + 1
                        ? 'bg-[#F6C431] text-[#020B51]'
                        : 'bg-[#EEF0F6] text-[#8B8EA3]'
                  "
                >
                  <svg
                    v-if="step > idx + 1"
                    class="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="3"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  <template v-else>{{ idx + 1 }}</template>
                </span>
                <span
                  class="hidden text-sm font-semibold sm:inline"
                  :class="step === idx + 1 ? 'text-[#020B51]' : 'text-[#8B8EA3]'"
                >
                  {{ label }}
                </span>
                <span
                  v-if="idx < stepLabels.length - 1"
                  class="mx-1 hidden h-px w-6 bg-[#E2E6F3] sm:inline-block"
                  aria-hidden="true"
                />
              </li>
            </ol>

            <!-- Step 1: offre -->
            <div v-if="step === 1">
              <h2 class="text-[1.65rem] font-extrabold tracking-tight text-[#020B51] sm:text-[1.75rem]">
                Choisissez votre offre
              </h2>
              <p class="mt-1.5 text-sm text-[#8B8EA3]">
                Vous pourrez en discuter avec notre équipe avant la signature.
              </p>

              <div class="mt-6 grid gap-3 sm:grid-cols-3 sm:gap-3">
                <button
                  v-for="offre in offresEntreprises"
                  :key="offre.id"
                  type="button"
                  class="relative flex flex-col items-start rounded-[24px] border-2 p-5 text-left transition"
                  :class="
                    selectedId === offre.id
                      ? 'border-[#020B51] bg-[#F3F5FF]'
                      : 'border-[#E2E6F3] bg-white hover:border-[#C3C7D9]'
                  "
                  @click="selectedId = offre.id"
                >
                  <span
                    class="absolute right-4 top-4 inline-flex h-6 w-6 items-center justify-center rounded-full border-2"
                    :class="
                      selectedId === offre.id
                        ? 'border-[#020B51] bg-[#020B51] text-white'
                        : 'border-[#C3C7D9] bg-white'
                    "
                    aria-hidden="true"
                  >
                    <svg
                      v-if="selectedId === offre.id"
                      class="h-3 w-3"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="3"
                      viewBox="0 0 24 24"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <span
                    class="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8EEFF] text-[#4478FF]"
                    aria-hidden="true"
                    v-html="offerIcon"
                  />
                  <b class="mt-3 text-lg font-extrabold text-[#020B51]">Offre {{ offre.name }}</b>
                  <span class="mt-1 text-sm font-semibold text-[#2F6BFF]">
                    {{ priceLine(offre) }}
                  </span>
                  <span class="mt-2 text-[13px] leading-relaxed text-[#8B8EA3]">
                    {{ offre.desc }}
                  </span>
                </button>
              </div>

              <div class="mt-8 flex justify-end">
                <button
                  type="button"
                  class="inline-flex items-center gap-2 rounded-full bg-[#020B51] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#4478FF]"
                  @click="goToStep(2)"
                >
                  Continuer
                  <span
                    class="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/60"
                    aria-hidden="true"
                  >
                    <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </button>
              </div>
            </div>

            <!-- Step 2: infos entreprise (après Continuer) -->
            <div v-else-if="step === 2">
              <h2 class="text-[1.65rem] font-extrabold tracking-tight text-[#020B51] sm:text-[1.75rem]">
                Informations sur l'entreprise
              </h2>
              <p class="mt-1.5 text-sm text-[#8B8EA3]">
                Offre choisie :
                <b class="text-[#020B51]">{{ selectedOffre?.name }}</b>
                ·
                <button
                  type="button"
                  class="font-semibold text-[#2F6BFF] hover:underline"
                  @click="goToStep(1)"
                >
                  changer
                </button>
              </p>

              <div class="mt-5 grid gap-x-4 gap-y-3 sm:grid-cols-2">
                <label class="block sm:col-span-1">
                  <span class="mb-1.5 block text-xs font-semibold text-[#8B8EA3]">Nom de l'entreprise</span>
                  <input
                    v-model="form.entreprise"
                    type="text"
                    class="h-[52px] w-full rounded-[14px] border border-slate-200 bg-[#F8F9FC] px-4 text-sm text-[#020B51] outline-none ring-[#4478FF]/30 focus:ring-2"
                    placeholder="Ex : Teranga Bureaux SA"
                  >
                </label>
                <label class="block sm:col-span-1">
                  <span class="mb-1.5 block text-xs font-semibold text-[#8B8EA3]">Secteur d'activité</span>
                  <select
                    v-model="form.secteur"
                    class="h-[52px] w-full rounded-[14px] border border-slate-200 bg-[#F8F9FC] px-4 text-sm text-[#020B51] outline-none ring-[#4478FF]/30 focus:ring-2"
                  >
                    <option value="">Choisir un secteur</option>
                    <option v-for="s in secteurs" :key="s" :value="s">{{ s }}</option>
                  </select>
                </label>
                <label class="block">
                  <span class="mb-1.5 block text-xs font-semibold text-[#8B8EA3]">Nom et prénom du représentant</span>
                  <input
                    v-model="form.representant"
                    type="text"
                    class="h-[52px] w-full rounded-[14px] border border-slate-200 bg-[#F8F9FC] px-4 text-sm text-[#020B51] outline-none ring-[#4478FF]/30 focus:ring-2"
                    placeholder="Prénom et nom"
                  >
                </label>
                <label class="block">
                  <span class="mb-1.5 block text-xs font-semibold text-[#8B8EA3]">Fonction du représentant</span>
                  <input
                    v-model="form.fonction"
                    type="text"
                    class="h-[52px] w-full rounded-[14px] border border-slate-200 bg-[#F8F9FC] px-4 text-sm text-[#020B51] outline-none ring-[#4478FF]/30 focus:ring-2"
                    placeholder="Ex : Directeur administratif"
                  >
                </label>
                <label class="block">
                  <span class="mb-1.5 block text-xs font-semibold text-[#8B8EA3]">Adresse e-mail professionnelle</span>
                  <input
                    v-model="form.email"
                    type="email"
                    class="h-[52px] w-full rounded-[14px] border bg-[#F8F9FC] px-4 text-sm text-[#020B51] outline-none ring-[#4478FF]/30 focus:ring-2"
                    :class="emailError ? 'border-red-400 focus:ring-red-200' : 'border-slate-200'"
                    placeholder="nom@entreprise.sn"
                    @blur="checkEmailAvailability"
                  >
                  <span
                    v-if="emailChecking"
                    class="mt-1.5 block text-[11px] leading-relaxed text-[#8B8EA3]"
                  >
                    Vérification de l’e-mail…
                  </span>
                  <span
                    v-else-if="emailError"
                    class="mt-1.5 block text-[12px] font-medium leading-relaxed text-red-600"
                  >
                    {{ emailError }}
                  </span>
                  <span
                    v-else
                    class="mt-1.5 block text-[11px] leading-relaxed text-[#8B8EA3]"
                  >
                    Cet e-mail servira de connexion à l’espace entreprise. S’il existe déjà (client ou prestataire), changez-le.
                  </span>
                </label>
                <label class="block">
                  <span class="mb-1.5 block text-xs font-semibold text-[#8B8EA3]">Numéro de téléphone</span>
                  <input
                    v-model="form.telephone"
                    type="tel"
                    class="h-[52px] w-full rounded-[14px] border border-slate-200 bg-[#F8F9FC] px-4 text-sm text-[#020B51] outline-none ring-[#4478FF]/30 focus:ring-2"
                    placeholder="+221 77 000 00 00"
                  >
                </label>
                <label class="block">
                  <span class="mb-1.5 block text-xs font-semibold text-[#8B8EA3]">NINEA</span>
                  <input
                    v-model="form.nineaNumero"
                    type="text"
                    class="h-[52px] w-full rounded-[14px] border border-slate-200 bg-[#F8F9FC] px-4 text-sm text-[#020B51] outline-none ring-[#4478FF]/30 focus:ring-2"
                    placeholder="Numéro NINEA"
                  >
                </label>
                <label class="block">
                  <span class="mb-1.5 block text-xs font-semibold text-[#8B8EA3]">RCCM</span>
                  <input
                    v-model="form.rccmNumero"
                    type="text"
                    class="h-[52px] w-full rounded-[14px] border border-slate-200 bg-[#F8F9FC] px-4 text-sm text-[#020B51] outline-none ring-[#4478FF]/30 focus:ring-2"
                    placeholder="Numéro RCCM"
                  >
                </label>
                <label class="block sm:col-span-2">
                  <span class="mb-1.5 block text-xs font-semibold text-[#8B8EA3]">Siège social</span>
                  <input
                    v-model="form.adresse"
                    type="text"
                    class="h-[52px] w-full rounded-[14px] border border-slate-200 bg-[#F8F9FC] px-4 text-sm text-[#020B51] outline-none ring-[#4478FF]/30 focus:ring-2"
                    placeholder="Rue, quartier, ville"
                  >
                </label>
                <label class="block sm:col-span-2">
                  <span class="mb-1.5 block text-xs font-semibold text-[#8B8EA3]">Informations complémentaires</span>
                  <textarea
                    v-model="form.info"
                    rows="4"
                    class="w-full resize-none rounded-[14px] border border-slate-200 bg-[#F8F9FC] px-4 py-3 text-sm text-[#020B51] outline-none ring-[#4478FF]/30 focus:ring-2"
                    placeholder="Nombre de sites, surface, horaires, besoins particuliers…"
                  />
                </label>
              </div>

              <p v-if="formError" class="mt-3 text-sm font-medium text-red-600">{{ formError }}</p>

              <div class="mt-8 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  class="inline-flex items-center justify-center rounded-full border border-[#020B51] px-6 py-3 text-sm font-semibold text-[#020B51] transition hover:bg-[#020B51]/5"
                  @click="goToStep(1)"
                >
                  Retour
                </button>
                <button
                  type="button"
                  class="inline-flex items-center gap-2 rounded-full bg-[#020B51] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#4478FF]"
                  @click="goDocuments"
                >
                  Continuer vers les documents
                  <span
                    class="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/60"
                    aria-hidden="true"
                  >
                    <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </button>
              </div>
            </div>

            <!-- Step 3: documents PDF -->
            <div v-else-if="step === 3">
              <h2 class="text-[1.65rem] font-extrabold tracking-tight text-[#020B51] sm:text-[1.75rem]">
                Documents du dossier
              </h2>
              <p class="mt-1.5 text-sm text-[#8B8EA3]">
                Joignez les 4 pièces en PDF (10 Mo max chacune). Elles seront étudiées avec votre demande.
              </p>

              <ul class="mt-6 space-y-3">
                <li
                  v-for="doc in DOC_SPECS"
                  :key="doc.key"
                  class="rounded-[18px] border border-[#E8EBF5] bg-[#F8F9FC] p-4"
                >
                  <div class="flex flex-wrap items-start justify-between gap-3">
                    <div class="min-w-0">
                      <p class="text-sm font-bold text-[#020B51]">{{ doc.label }}</p>
                      <p class="mt-0.5 text-xs text-[#8B8EA3]">{{ doc.hint }}</p>
                      <p
                        v-if="documents[doc.key].fileName"
                        class="mt-2 truncate text-xs font-semibold text-[#1E7A4A]"
                      >
                        {{ documents[doc.key].fileName }}
                      </p>
                    </div>
                    <div class="flex flex-wrap items-center gap-2">
                      <label
                        class="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#020B51] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#4478FF]"
                        :class="uploadingKey === doc.key ? 'opacity-60' : ''"
                      >
                        {{
                          uploadingKey === doc.key
                            ? 'Envoi…'
                            : documents[doc.key].url
                              ? 'Remplacer'
                              : 'Ajouter PDF'
                        }}
                        <input
                          type="file"
                          accept="application/pdf,.pdf"
                          class="hidden"
                          :disabled="!!uploadingKey"
                          @change="onDocumentSelected(doc.key, $event)"
                        >
                      </label>
                      <button
                        v-if="documents[doc.key].url"
                        type="button"
                        class="rounded-full border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600"
                        @click="clearDocument(doc.key)"
                      >
                        Retirer
                      </button>
                    </div>
                  </div>
                </li>
              </ul>

              <p v-if="formError" class="mt-3 text-sm font-medium text-red-600">{{ formError }}</p>

              <div class="mt-8 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  class="inline-flex items-center justify-center rounded-full border border-[#020B51] px-6 py-3 text-sm font-semibold text-[#020B51] transition hover:bg-[#020B51]/5"
                  @click="goToStep(2)"
                >
                  Retour
                </button>
                <button
                  type="button"
                  class="inline-flex items-center gap-2 rounded-full bg-[#020B51] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#4478FF]"
                  :disabled="!!uploadingKey"
                  @click="goRecapFromDocs"
                >
                  Voir le récapitulatif
                  <span
                    class="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/60"
                    aria-hidden="true"
                  >
                    <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </button>
              </div>
            </div>

            <!-- Step 4: récap -->
            <div v-else-if="step === 4">
              <h2 class="text-[1.65rem] font-extrabold tracking-tight text-[#020B51] sm:text-[1.75rem]">
                Vérifiez vos informations
              </h2>
              <p class="mt-1.5 text-sm text-[#8B8EA3]">
                Vous pouvez encore les modifier avant d'envoyer la demande.
              </p>

              <div class="mt-5 overflow-hidden rounded-[22px] border border-[#EEF0F6]">
                <div
                  v-for="(row, idx) in recapRows"
                  :key="row.label"
                  class="grid gap-2 px-5 py-3.5 text-sm sm:grid-cols-[240px_1fr] sm:gap-4"
                  :class="[
                    idx ? 'border-t border-[#EEF0F6]' : '',
                    idx === 0 ? 'bg-[#F3F5FF]' : 'bg-white',
                  ]"
                >
                  <span class="text-[#8B8EA3]">{{ row.label }}</span>
                  <b
                    class="font-semibold"
                    :class="row.value ? 'text-[#020B51]' : 'text-[#B0B5C9]'"
                  >
                    {{ row.value || 'Non renseigné' }}
                  </b>
                </div>
              </div>

              <label class="mt-5 flex items-start gap-2.5 text-[13px] leading-snug text-[#8B8EA3]">
                <input
                  v-model="form.accepteContact"
                  type="checkbox"
                  class="mt-0.5 accent-[#020B51]"
                >
                J'accepte d'être contacté par l'équipe Mille Services au sujet de cette demande.
              </label>
              <p v-if="formError" class="mt-2 text-sm font-medium text-red-600">{{ formError }}</p>

              <div class="mt-8 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  class="inline-flex items-center justify-center rounded-full border border-[#020B51] px-6 py-3 text-sm font-semibold text-[#020B51] transition hover:bg-[#020B51]/5"
                  @click="goToStep(3)"
                >
                  Modifier
                </button>
                <button
                  type="button"
                  class="inline-flex items-center gap-2 rounded-full bg-[#F6C431] px-6 py-3.5 text-sm font-semibold text-[#020B51] transition hover:bg-[#ffd24a]"
                  :disabled="submitting"
                  @click="submitDemande"
                >
                  {{ submitting ? 'Envoi…' : 'Valider la demande de souscription' }}
                  <span
                    v-if="!submitting"
                    class="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#020B51] text-white"
                    aria-hidden="true"
                  >
                    <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </button>
              </div>
            </div>

            <!-- Step 5: confirmation -->
            <div v-else class="px-1 py-2 text-center sm:px-4">
              <span
                class="mx-auto flex h-[84px] w-[84px] items-center justify-center rounded-full bg-[#E3F6EA] text-[#1E7A4A]"
                aria-hidden="true"
              >
                <svg class="h-10 w-10" fill="none" stroke="currentColor" stroke-width="2.6" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </span>
              <h2 class="mt-5 text-[1.75rem] font-extrabold tracking-tight text-[#020B51] sm:text-[1.9rem]">
                Dossier reçu, merci&nbsp;!
              </h2>
              <p class="mx-auto mt-2 max-w-[520px] text-[15px] leading-relaxed text-[#8B8EA3]">
                Notre équipe étudie votre dossier pour l'offre
                <b class="text-[#020B51]">{{ selectedOffre?.name }}</b>
                sous 48 h ouvrées. Le mot de passe de suivi a été envoyé à
                {{ form.email || 'votre adresse e-mail' }}.
              </p>

              <div
                v-if="confirmationRef"
                class="mx-auto mt-6 max-w-md rounded-2xl border border-[#DDE3FF] bg-[#F5F7FF] px-5 py-4 text-left"
              >
                <p class="text-xs font-semibold uppercase tracking-wide text-[#8B8EA3]">
                  Numéro de dossier
                </p>
                <p class="mt-1 text-xl font-extrabold tracking-wide text-[#020B51]">
                  {{ confirmationRef }}
                </p>
                <p class="mt-3 text-xs leading-relaxed text-[#8B8EA3]">
                  Utilisez ce numéro avec le mot de passe reçu par e-mail pour suivre votre dossier.
                </p>
              </div>

              <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
                <NuxtLink
                  :to="confirmationRef ? `/suivi-souscription?ref=${encodeURIComponent(confirmationRef)}` : '/suivi-souscription'"
                  class="inline-flex items-center justify-center rounded-full bg-[#020B51] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#4478FF]"
                >
                  Suivre mon dossier
                </NuxtLink>
                <NuxtLink
                  to="/#home"
                  class="inline-flex items-center justify-center rounded-full border border-[#020B51] px-6 py-3 text-sm font-semibold text-[#020B51]"
                >
                  Retour à l'accueil
                </NuxtLink>
              </div>
            </div>
          </section>

          <!-- Sidebar -->
          <aside
            class="rounded-[24px] border border-slate-200/80 bg-white p-5 shadow-[0_12px_36px_-16px_rgba(2,11,81,0.18)] lg:sticky lg:top-28"
          >
            <p class="text-xs font-semibold text-[#8B8EA3]">Votre offre</p>
            <div class="mt-3 flex items-center gap-3">
              <span
                class="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8EEFF] text-[#4478FF]"
                aria-hidden="true"
                v-html="offerIcon"
              />
              <div class="min-w-0">
                <b class="block text-lg font-extrabold text-[#020B51]">
                  Offre {{ selectedOffre?.name }}
                </b>
                <span class="text-sm font-semibold text-[#2F6BFF]">
                  {{ selectedOffre ? priceLine(selectedOffre) : '' }}
                </span>
              </div>
            </div>
            <ul class="mt-4 space-y-2">
              <li
                v-for="item in (selectedOffre?.included ?? []).slice(0, 4)"
                :key="item"
                class="flex items-start gap-2 text-xs leading-snug text-[#4A5072]"
              >
                <span
                  class="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E3F6EA] text-[10px] font-bold text-[#1E7A4A]"
                  aria-hidden="true"
                >✓</span>
                {{ item }}
              </li>
            </ul>
            <div class="mt-5 rounded-2xl bg-[#F3F5FF] p-3.5 text-xs leading-relaxed text-[#4A5072]">
              <b class="mb-1 block text-[13px] text-[#020B51]">Besoin d'aide&nbsp;?</b>
              <a href="tel:+221766444400" class="font-semibold text-[#2F6BFF] hover:underline">
                +221 76 644 44 00
              </a>
              · 24h/7
            </div>
          </aside>
        </div>
      </div>
    </main>

    <LandingFooter />
  </div>
</template>

<script setup lang="ts">
import {
  offresEntreprisesFallback,
  type OffreEntreprise,
} from '~/data/offres-entreprises'

const route = useRoute()
const router = useRouter()
const { fetchOffres, fetchEntreprisesApi, uploadDocument } = useEntreprisesApi()
const APP_STORE_URL = 'https://apps.apple.com/us/app/mille-services/id6760831174'
const stepLabels = ['Offre', 'Informations', 'Documents', 'Récapitulatif', 'Confirmation'] as const
const DOC_SPECS = [
  {
    key: 'bonDeCommande' as const,
    label: 'Bon de commande',
    hint: 'PDF du bon de commande signé',
  },
  {
    key: 'ninea' as const,
    label: 'NINEA',
    hint: 'Attestation NINEA en PDF',
  },
  {
    key: 'rccm' as const,
    label: 'RCCM',
    hint: 'Extrait RCCM en PDF',
  },
  {
    key: 'pieceIdentite' as const,
    label: 'Pièce d’identité du représentant',
    hint: 'CNI ou passeport du représentant (PDF)',
  },
]
const secteurs = [
  'Bureaux et services',
  'Santé',
  'Hôtellerie et restauration',
  'Commerce et distribution',
  'Éducation',
  'Industrie et logistique',
  'Immobilier et syndic',
  'Autre',
] as const

const navItems = [
  { label: 'Accueil', to: '/#home', active: false },
  { label: 'Explorer', to: '/#explorer', active: false },
  { label: 'Entreprises', to: '/#entreprises', active: false },
  { label: 'Offres entreprises', to: '/offres-entreprises', active: true },
  { label: 'Devenir prestataire', to: '/#devenir-prestataire', active: false },
  { label: 'FAQ', to: '/#faq', active: false },
]

const offerIcon = `<svg viewBox="0 0 48 48" width="28" height="28" fill="none"><rect x="10" y="18" width="28" height="22" rx="4" fill="currentColor" opacity=".85"/><rect x="16" y="8" width="16" height="12" rx="3" fill="currentColor" opacity=".55"/><rect x="15" y="24" width="5" height="5" fill="#fff" opacity=".9"/><rect x="22" y="24" width="5" height="5" fill="#fff" opacity=".9"/><rect x="29" y="24" width="5" height="5" fill="#fff" opacity=".9"/></svg>`

const step = ref(1)
const selectedId = ref('pro')
const formError = ref('')
const emailError = ref('')
const emailChecking = ref(false)
const emailOk = ref(false)
const submitting = ref(false)
const confirmationRef = ref('')
const uploadingKey = ref('')
const form = reactive({
  entreprise: '',
  secteur: '',
  representant: '',
  fonction: '',
  email: '',
  telephone: '',
  adresse: '',
  nineaNumero: '',
  rccmNumero: '',
  info: '',
  accepteContact: true,
})
const documents = reactive({
  bonDeCommande: { url: '', fileName: '' },
  ninea: { url: '', fileName: '' },
  rccm: { url: '', fileName: '' },
  pieceIdentite: { url: '', fileName: '' },
})

const { data: offresData } = await useAsyncData('souscrire-offres', async () => {
  try {
    return await fetchOffres()
  } catch {
    return {
      items: offresEntreprisesFallback.map((o) => ({
        ...o,
        code: o.id,
        price: o.id === 'sur' ? null : Number(o.priceLabel.replace(/\s/g, '')),
        desc: o.desc,
      })),
      comparaison: [],
    }
  }
})

const offresEntreprises = computed<OffreEntreprise[]>(() => {
  const items = offresData.value?.items ?? []
  if (!items.length) return offresEntreprisesFallback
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

const selectedOffre = computed(
  (): OffreEntreprise | undefined =>
    offresEntreprises.value.find((o) => o.id === selectedId.value) ??
    offresEntreprises.value[1] ??
    offresEntreprisesFallback[1],
)

function priceLine(offre: OffreEntreprise) {
  if (offre.id === 'sur' || offre.priceLabel.toLowerCase().includes('devis')) {
    return 'Sur devis'
  }
  return `${offre.priceLabel} F HT / mois`
}

const recapRows = computed(() => [
  {
    label: 'Offre choisie',
    value: selectedOffre.value
      ? `Offre ${selectedOffre.value.name} · ${priceLine(selectedOffre.value)}`
      : '',
  },
  { label: "Nom de l'entreprise", value: form.entreprise },
  { label: "Secteur d'activité", value: form.secteur },
  { label: 'Représentant', value: form.representant },
  { label: 'Fonction', value: form.fonction },
  { label: 'E-mail professionnel', value: form.email },
  { label: 'Téléphone', value: form.telephone },
  { label: 'NINEA', value: form.nineaNumero },
  { label: 'RCCM', value: form.rccmNumero },
  { label: 'Siège social', value: form.adresse },
  { label: 'Informations complémentaires', value: form.info },
  ...DOC_SPECS.map((doc) => ({
    label: doc.label,
    value: documents[doc.key].fileName || (documents[doc.key].url ? 'PDF joint' : ''),
  })),
])

const allDocsReady = computed(() =>
  DOC_SPECS.every((doc) => !!documents[doc.key].url),
)

function syncFromQuery() {
  const q = String(route.query.offre || '').trim()
  if (offresEntreprises.value.some((o) => o.id === q)) {
    selectedId.value = q
  }
  const etape = Number(route.query.etape || 1)
  if (Number.isFinite(etape) && etape >= 1 && etape <= 5) {
    step.value = etape
  }
}

function goToStep(next: number) {
  formError.value = ''
  step.value = next
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const query: Record<string, string> = {}
  if (selectedId.value) query.offre = selectedId.value
  if (next > 1) query.etape = String(next)
  if (confirmationRef.value && next === 5) query.ref = confirmationRef.value
  void router.replace({ path: '/souscrire', query })
}

async function onDocumentSelected(
  key: keyof typeof documents,
  event: Event,
) {
  const input = event.target as HTMLInputElement | null
  const file = input?.files?.[0]
  formError.value = ''
  if (!file) return
  if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
    formError.value = 'Seuls les fichiers PDF sont acceptés.'
    if (input) input.value = ''
    return
  }
  if (file.size > 10 * 1024 * 1024) {
    formError.value = 'Chaque PDF doit faire moins de 10 Mo.'
    if (input) input.value = ''
    return
  }
  uploadingKey.value = key
  try {
    const uploaded = await uploadDocument(file)
    documents[key].url = uploaded.url
    documents[key].fileName = uploaded.originalName || file.name
  } catch {
    formError.value = `Impossible d’envoyer « ${DOC_SPECS.find((d) => d.key === key)?.label || key} ». Réessayez.`
    documents[key].url = ''
    documents[key].fileName = ''
  } finally {
    uploadingKey.value = ''
    if (input) input.value = ''
  }
}

function clearDocument(key: keyof typeof documents) {
  documents[key].url = ''
  documents[key].fileName = ''
}

function goDocuments() {
  void goRecapThenDocuments()
}

async function goRecapThenDocuments() {
  formError.value = ''
  if (
    !form.entreprise.trim() ||
    !form.representant.trim() ||
    !form.email.trim() ||
    !form.telephone.trim() ||
    !form.nineaNumero.trim() ||
    !form.rccmNumero.trim() ||
    !form.adresse.trim()
  ) {
    formError.value =
      'Complétez les informations obligatoires (entreprise, NINEA, RCCM, siège, représentant, e-mail, téléphone).'
    return
  }
  const ok = await checkEmailAvailability()
  if (!ok) {
    formError.value = emailError.value || 'Changez l’e-mail : il est déjà utilisé dans notre base.'
    return
  }
  goToStep(3)
}

function goRecapFromDocs() {
  formError.value = ''
  if (!allDocsReady.value) {
    formError.value =
      'Joignez les 4 documents PDF : bon de commande, NINEA, RCCM et pièce d’identité.'
    return
  }
  goToStep(4)
}

async function checkEmailAvailability() {
  const email = form.email.trim().toLowerCase()
  emailError.value = ''
  emailOk.value = false
  if (!email) return false
  if (!email.includes('@') || !email.includes('.')) {
    emailError.value = 'Saisissez un e-mail professionnel valide, puis changez-le s’il est déjà utilisé.'
    return false
  }
  emailChecking.value = true
  try {
    const result = await fetchEntreprisesApi<{
      available?: boolean
      message?: string
    }>(`/entreprises/souscriptions/check-email?email=${encodeURIComponent(email)}`)
    if (result?.available) {
      emailOk.value = true
      emailError.value = ''
      return true
    }
    emailOk.value = false
    emailError.value =
      result?.message ||
      'Cet e-mail existe déjà. Changez-le pour une adresse dédiée à l’espace entreprise.'
    return false
  } catch (e: unknown) {
    const err = e as { data?: { message?: string | string[] }; message?: string }
    const msg = err?.data?.message
    emailError.value = Array.isArray(msg)
      ? msg.join(' ')
      : msg ||
        'Impossible de vérifier cet e-mail. Réessayez ou choisissez une autre adresse.'
    emailOk.value = false
    return false
  } finally {
    emailChecking.value = false
  }
}

async function submitDemande() {
  formError.value = ''
  if (!form.accepteContact) {
    formError.value = 'Merci d’accepter d’être contacté pour envoyer la demande.'
    return
  }
  if (
    !form.entreprise.trim() ||
    !form.representant.trim() ||
    !form.email.trim() ||
    !form.telephone.trim() ||
    !form.nineaNumero.trim() ||
    !form.rccmNumero.trim() ||
    !form.adresse.trim()
  ) {
    formError.value =
      'Complétez les informations obligatoires avant de valider (entreprise, NINEA, RCCM, siège, représentant, e-mail, téléphone).'
    return
  }
  if (!allDocsReady.value) {
    formError.value = 'Les 4 documents PDF sont obligatoires.'
    goToStep(3)
    return
  }
  submitting.value = true
  try {
    const ok = await checkEmailAvailability()
    if (!ok) {
      formError.value = emailError.value || 'Changez l’e-mail : il est déjà utilisé dans notre base.'
      goToStep(2)
      return
    }
    const result = await fetchEntreprisesApi<{
      reference: string
    }>('/entreprises/souscriptions', {
      method: 'POST',
      body: {
        offreCode: selectedId.value,
        entrepriseNom: form.entreprise.trim(),
        secteur: form.secteur.trim() || undefined,
        representant: form.representant.trim(),
        fonction: form.fonction.trim() || undefined,
        email: form.email.trim(),
        telephone: form.telephone.trim(),
        adresse: form.adresse.trim(),
        nineaNumero: form.nineaNumero.trim(),
        rccmNumero: form.rccmNumero.trim(),
        info: form.info.trim() || undefined,
        accepteContact: form.accepteContact,
        bonDeCommande: {
          url: documents.bonDeCommande.url,
          fileName: documents.bonDeCommande.fileName || undefined,
        },
        ninea: {
          url: documents.ninea.url,
          fileName: documents.ninea.fileName || undefined,
        },
        rccm: {
          url: documents.rccm.url,
          fileName: documents.rccm.fileName || undefined,
        },
        pieceIdentite: {
          url: documents.pieceIdentite.url,
          fileName: documents.pieceIdentite.fileName || undefined,
        },
      },
    })
    confirmationRef.value = result.reference
    goToStep(5)
  } catch (e: unknown) {
    const err = e as { data?: { message?: string | string[] }; message?: string }
    const msg = err?.data?.message
    const text = Array.isArray(msg)
      ? msg.join(' ')
      : msg || err?.message || 'Impossible d’envoyer la demande. Réessayez.'
    formError.value = text
    if (/e-mail|email/i.test(text)) {
      emailError.value = text
      goToStep(2)
    } else if (/document|PDF|NINEA|RCCM|bon de commande|pièce/i.test(text)) {
      goToStep(3)
    }
  } finally {
    submitting.value = false
  }
}

watch(
  () => form.email,
  () => {
    emailError.value = ''
    emailOk.value = false
  },
)

watch(
  () => [route.query.offre, route.query.etape, offresEntreprises.value.length],
  () => {
    syncFromQuery()
  },
  { immediate: true },
)

useSeoMeta({
  title: 'Souscrire — Offres entreprises | Mille Services',
  description:
    'Souscrivez à une offre entreprise Mille Services : Essentiel, Pro ou Sur mesure.',
})
</script>

<style scoped>
.landing-dots {
  background-image: radial-gradient(#d0d4de 1.05px, transparent 1.05px);
  background-size: 18px 18px;
  opacity: 0.45;
  mask-image: linear-gradient(to bottom, #000 0%, #000 55%, transparent 100%);
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 55%, transparent 100%);
}
</style>
