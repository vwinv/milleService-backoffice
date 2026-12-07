<template>
  <div>
    <NuxtLink
      :to="`/espace-entreprise/${slug}/demandes`"
      class="mb-3 inline-flex items-center text-[13px] font-semibold text-[#2149C4]"
    >
      ← Retour aux demandes
    </NuxtLink>

    <p v-if="errorMsg" class="mb-4 rounded-[18px] bg-[#FDE8E8] px-4 py-3.5 text-sm font-semibold text-[#B42318]">
      {{ errorMsg }}
    </p>

    <div
      v-if="loading && !demande"
      class="rounded-[28px] border border-[#E8EBF5] bg-white"
    >
      <EspaceEntrepriseLoader
        title="Chargement de la demande…"
        subtitle="Récupération du suivi et des détails"
      />
    </div>

    <template v-else-if="demande">
      <!-- En-tête prototype eHead -->
      <div class="mb-[22px] flex flex-wrap items-end justify-between gap-4">
        <div>
          <span
            class="inline-flex items-center gap-2 rounded-full border border-[#DDE3FF] bg-white px-3.5 py-[7px] text-[12px] font-semibold text-[#3448C5]"
          >
            <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
            {{ demandeRef(demande.id) }} · créée le {{ formatCreated(demande.createdAt) }}
          </span>
          <h1 class="mt-2.5 text-[32px] font-bold leading-[1.15] text-[#020B51]">
            {{ demande.serviceType || demande.titre }}
          </h1>
        </div>
        <div class="flex flex-wrap items-center gap-2.5">
          <span
            class="inline-flex h-[26px] items-center gap-1.5 rounded-[13px] px-2.5 text-[12px] font-semibold whitespace-nowrap"
            :style="badgeTone"
          >
            <i class="h-[7px] w-[7px] rounded bg-current" />
            {{ badgeLabel }}
          </span>
          <button
            v-if="canCloturer"
            type="button"
            class="inline-flex h-[42px] items-center rounded-full bg-[#020B51] px-[18px] text-[13px] font-semibold text-white disabled:opacity-60"
            :disabled="busy"
            @click="cloturer"
          >
            Clôturer la demande
          </button>
          <button
            v-if="canAnnuler"
            type="button"
            class="inline-flex h-[42px] items-center rounded-full bg-[#B42318] px-[18px] text-[13px] font-semibold text-white disabled:opacity-60"
            :disabled="busy"
            @click="cancel"
          >
            Annuler la demande
          </button>
        </div>
      </div>

      <!-- Suivi -->
      <section class="rounded-[28px] border border-[#E8EBF5] bg-white px-[22px] py-[26px]">
        <b class="text-base">Suivi de la demande</b>

        <div
          v-if="isAnnulee"
          class="mt-4 flex items-center gap-3 rounded-[18px] bg-[#FDE8E8] px-4 py-3.5 text-sm font-semibold text-[#B42318]"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6">
            <path stroke-linecap="round" d="M18 6L6 18M6 6l12 12" />
          </svg>
          Demande annulée le {{ formatCreated(demande.updatedAt || demande.createdAt) }}
        </div>

        <div class="mt-[22px] grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          <div
            v-for="(s, i) in steps"
            :key="s.label"
            class="text-center"
          >
            <div class="relative flex justify-center">
              <span
                v-if="i > 0"
                class="absolute right-1/2 top-[19px] h-[3px] w-full"
                :style="{ background: !isAnnulee && i <= step ? '#4A7DF2' : '#E6E9F4' }"
              />
              <span
                class="relative z-[1] inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold"
                :style="stepCircleStyle(i)"
              >
                <svg
                  v-if="!isAnnulee && i < step"
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="3"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                <template v-else>{{ i + 1 }}</template>
              </span>
            </div>
            <b
              class="mt-2.5 block text-[13px]"
              :style="{ color: !isAnnulee && i <= step ? '#020B51' : '#8A90AD' }"
            >{{ s.label }}</b>
            <span class="mt-0.5 block text-[11px] text-[#5B6180]">
              {{ histDates[i] || '' }}
            </span>
          </div>
        </div>

        <div
          v-if="!isAnnulee"
          class="mt-5 rounded-[18px] bg-[#F5F7FE] px-4 py-3.5 text-sm text-[#020B51]"
        >
          <b>{{ steps[step].label }}</b> · {{ steps[step].hint }}
        </div>
      </section>

      <div class="mt-3.5 grid gap-3.5 lg:grid-cols-[1.5fr_1fr] lg:items-stretch">
        <!-- Détails -->
        <section class="flex min-h-[420px] flex-col rounded-[28px] border border-[#E8EBF5] bg-white p-6 sm:p-7 lg:h-full lg:min-h-0">
          <b class="text-base">Détails de la prestation</b>
          <div class="mt-2 flex flex-1 flex-col">
            <div
              v-for="row in detailRows"
              :key="row.label"
              class="grid grid-cols-1 gap-1 border-b border-[#F1F2F7] py-3.5 text-sm sm:grid-cols-[170px_1fr] sm:gap-3"
            >
              <span class="text-[#5B6180]">{{ row.label }}</span>
              <span class="font-medium text-[#020B51]">
                <span
                  v-if="row.icon"
                  class="inline-flex items-center gap-2"
                >
                  <span
                    class="inline-flex h-[26px] w-[26px] items-center justify-center overflow-hidden"
                    v-html="serviceIconHtml(row.icon, 26)"
                  />
                  {{ row.value }}
                </span>
                <span v-else-if="row.muted" class="font-medium text-[#5B6180]">{{ row.value }}</span>
                <template v-else>{{ row.value }}</template>
              </span>
            </div>
            <div class="mt-auto flex items-center gap-2 pt-5 text-[13px] text-[#5B6180]">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Incluse dans votre {{ offerLabel }}
            </div>
          </div>
        </section>

        <div class="flex flex-col gap-3.5">
          <section class="rounded-[28px] border border-[#E8EBF5] bg-white p-[22px]">
            <b class="text-base">Prestataire</b>

            <template v-if="isAnnulee">
              <p class="mt-2.5 text-sm text-[#5B6180]">
                Aucun prestataire, la demande est annulée.
              </p>
            </template>
            <template v-else-if="step >= 1 && assignedPro">
              <div class="mt-3.5 flex items-center gap-3">
                <img
                  :src="assignedPro.photo"
                  :alt="assignedPro.name"
                  class="h-[54px] w-[54px] shrink-0 rounded-full object-cover object-top"
                >
                <span class="min-w-0 flex-1">
                  <b class="block text-[15px] text-[#020B51]">{{ assignedPro.name }}</b>
                  <span class="text-[12px] text-[#5B6180]">
                    {{ assignedPro.missions }} missions · vérifié
                  </span>
                </span>
              </div>
              <button
                type="button"
                class="mt-3.5 inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#020B51] text-[13px] font-semibold text-[#020B51] transition hover:bg-[#020B51] hover:text-white"
                @click="contactPro"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M22 16.92v3a2 2 0 01-2.18 2 19.8 19.8 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.8 19.8 0 012.12 4.18 2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z" />
                </svg>
                Contacter
              </button>
            </template>
            <p v-else class="mt-2.5 text-sm text-[#5B6180]">
              Un prestataire vérifié sera attribué à l’acceptation de la demande.
            </p>
          </section>

          <section class="rounded-[28px] border border-[#E8EBF5] bg-white p-[22px]">
            <b class="text-base">Historique</b>
            <div class="mt-2.5">
              <div
                v-for="(h, i) in historique"
                :key="`hist-${step}-${h.label}-${i}`"
                class="flex gap-3 py-2"
              >
                <span
                  class="mt-[5px] h-2.5 w-2.5 shrink-0 rounded-full"
                  :style="{ background: h.color }"
                />
                <span class="text-[13px]">
                  <b class="block" :class="h.danger ? 'text-[#B42318]' : 'text-[#020B51]'">{{ h.label }}</b>
                  <span class="text-[#5B6180]">{{ h.date }}</span>
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>

      <!-- Rapport -->
      <section class="mt-3.5 rounded-[28px] border border-[#E8EBF5] bg-white p-6">
        <template v-if="rapport">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <span class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#4A7DF2] text-white">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" />
                  <path stroke-linecap="round" d="M14 3v5h5" />
                </svg>
              </span>
              <span>
                <b class="block text-[17px] text-[#020B51]">Rapport de prestation</b>
                <span class="text-[13px] text-[#5B6180]">
                  Intervention du {{ rapport.date }} · {{ rapport.duree }}
                </span>
              </span>
            </div>
            <button
              type="button"
              class="inline-flex h-[42px] items-center gap-2 rounded-full bg-[#020B51] px-[18px] text-[13px] font-semibold text-white"
              @click="voirRapport"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                <path stroke-linecap="round" d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" />
                <path stroke-linecap="round" d="M14 3v5h5" />
              </svg>
              Voir le rapport
            </button>
          </div>

          <div class="mt-[18px] grid gap-3.5 md:grid-cols-3">
            <div class="rounded-[18px] bg-[#F5F7FE] p-4">
              <span class="text-[12px] text-[#5B6180]">Travaux réalisés</span>
              <div
                v-for="t in rapport.travaux"
                :key="t"
                class="mt-2 flex items-start gap-2 text-[13px] text-[#020B51]"
              >
                <span class="mt-0.5 inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-[#E3F6EA] text-[#1E7A4A]">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                {{ t }}
              </div>
            </div>

            <div class="rounded-[18px] bg-[#F5F7FE] p-4">
              <span class="text-[12px] text-[#5B6180]">Observations du prestataire</span>
              <p class="mt-2 text-[13px] leading-relaxed text-[#020B51]">{{ rapport.obs }}</p>
              <span class="mt-3 block text-[12px] text-[#5B6180]">Intervenant</span>
              <b class="text-[13px] text-[#020B51]">{{ rapport.tech }}</b>
            </div>

            <div class="rounded-[18px] bg-[#F5F7FE] p-4">
              <span class="text-[12px] text-[#5B6180]">Validation sur site</span>
              <b class="mt-2 block text-[13px] text-[#020B51]">Signé par {{ rapport.sign }}</b>
              <span class="mt-3 block text-[12px] text-[#5B6180]">Note donnée</span>
              <span class="mt-1 flex gap-0.5 text-[#F2A20C]">
                <svg
                  v-for="n in 5"
                  :key="n"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  :class="n <= rapport.note ? 'text-[#F2A20C]' : 'text-[#D5D9E6]'"
                >
                  <path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.4l1.1-6.5L2.6 9.3l6.5-.9L12 2.5z" />
                </svg>
              </span>
            </div>
          </div>
        </template>

        <div v-else class="flex items-center gap-3">
          <span
            class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
            :style="{
              background: '#EEF0F6',
              color: '#8A90AD',
            }"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" />
              <path stroke-linecap="round" d="M14 3v5h5" />
            </svg>
          </span>
          <span>
            <b class="block text-base text-[#020B51]">Rapport de prestation</b>
            <span class="text-[13px] text-[#5B6180]">
              {{
                isAnnulee
                  ? 'Pas de rapport pour une demande annulée.'
                  : 'Le rapport sera disponible dès que la prestation sera terminée.'
              }}
            </span>
          </span>
        </div>
      </section>
    </template>

    <!-- Modal aperçu PDF rapport -->
    <Teleport to="body">
      <div
        v-if="showRapportModal && rapport && demande"
        class="fixed inset-0 z-[90] flex items-center justify-center bg-[#020B51]/55 p-4 backdrop-blur-[4px] sm:p-6"
        @click.self="showRapportModal = false"
      >
        <div
          class="flex max-h-[94vh] w-full max-w-[720px] flex-col overflow-hidden rounded-[32px] bg-[#F5F6FA] shadow-[0_40px_80px_rgba(2,11,81,.35)]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rapport-modal-title"
        >
          <div class="flex items-center gap-3 border-b border-[#EEF0F6] bg-white px-4 py-4 sm:px-6">
            <span class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] bg-[#EEF1FF] text-[#020B51]">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" />
                <path stroke-linecap="round" d="M14 3v5h5" />
              </svg>
            </span>
            <span class="min-w-0 flex-1">
              <b id="rapport-modal-title" class="block truncate text-base text-[#020B51]">
                {{ rapportDocumentName }}
              </b>
              <span class="text-[12px] text-[#5B6180]">Aperçu du document PDF</span>
            </span>
            <button
              type="button"
              class="inline-flex h-[42px] shrink-0 items-center gap-2 rounded-full bg-[#020B51] px-4 text-[13px] font-semibold text-white"
              @click="telechargerRapport"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                <path stroke-linecap="round" d="M12 3v12M7 10l5 5 5-5M5 21h14" />
              </svg>
              Télécharger le PDF
            </button>
            <button
              type="button"
              class="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-[#F1F2F8] text-[#020B51]"
              aria-label="Fermer"
              @click="showRapportModal = false"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                <path stroke-linecap="round" d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div class="flex-1 overflow-auto p-5 sm:p-6">
            <article
              ref="rapportPrintEl"
              class="relative mx-auto flex min-h-[842px] w-full max-w-[595px] flex-col overflow-hidden rounded-[6px] bg-white shadow-[0_12px_40px_rgba(2,11,81,.16)]"
            >
              <!-- En-tête PDF prototype -->
              <div
                class="relative shrink-0 px-10 pb-5 pt-8"
                style="background:#F5F7FE;background-image:radial-gradient(#C9D2F0 1.1px,transparent 1.1px);background-size:20px 20px"
              >
                <div class="pointer-events-none absolute -right-6 -top-8 h-[140px] w-[140px] rounded-full bg-[#FFC000]/20" />
                <div class="relative flex items-start justify-between gap-4">
                  <div>
                    <img
                      src="/images/logo/mille-services-logo-bleu.png"
                      alt="1000 Services"
                      class="h-[52px] w-auto object-contain"
                    >
                    <p class="mt-3 text-[11px] leading-relaxed text-[#5B6180]">
                      Mille Services · Cité Keur Gorgui, Dakar<br>
                      +221 76 644 44 00 · +221 32 824 17 67
                    </p>
                  </div>
                  <div class="text-right">
                    <span class="inline-flex items-center gap-2 rounded-full border border-[#EAEDF5] bg-white px-3 py-1 text-[11px] font-semibold text-[#2149C4]">
                      <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" />
                      Rapport de prestation
                    </span>
                    <b class="mt-2 block text-2xl leading-none text-[#020B51]">{{ demandeRef(demande.id) }}</b>
                    <span class="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#E3F6EA] px-2.5 py-1 text-[11px] font-semibold text-[#1E7A4A]">
                      Terminée
                    </span>
                  </div>
                </div>
              </div>

              <div class="flex flex-1 flex-col px-10 pb-6 pt-5">
                <div class="flex items-center gap-3.5 rounded-[20px] bg-[#F5F7FE] p-4">
                  <span
                    class="inline-flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white"
                    v-html="serviceIconHtml(demande.serviceType || demande.titre, 44)"
                  />
                  <span>
                    <b class="block text-base text-[#020B51]">{{ demande.serviceType || demande.titre }}</b>
                    <span class="block text-[12px] text-[#5B6180]">
                      {{ demande.siteNom || 'Site' }}{{ demande.siteAdresse ? ` · ${demande.siteAdresse}` : '' }}
                    </span>
                    <span class="mt-0.5 block text-[12px] font-medium text-[#2149C4]">
                      Intervention du {{ rapport.date }} · durée {{ rapport.duree }}
                    </span>
                  </span>
                </div>

                <div class="mt-4 grid grid-cols-3 gap-3">
                  <div class="rounded-[14px] border border-[#EAEDF5] bg-white px-3.5 py-3">
                    <span class="text-[11px] text-[#5B6180]">Client</span>
                    <b class="mt-1 block text-[13px] text-[#020B51]">{{ espace?.nom || 'Entreprise' }}</b>
                  </div>
                  <div class="rounded-[14px] border border-[#EAEDF5] bg-white px-3.5 py-3">
                    <span class="text-[11px] text-[#5B6180]">Contact sur place</span>
                    <b class="mt-1 block text-[13px] text-[#020B51]">{{ rapport.sign }}</b>
                  </div>
                  <div class="rounded-[14px] border border-[#EAEDF5] bg-white px-3.5 py-3">
                    <span class="text-[11px] text-[#5B6180]">Intervenant</span>
                    <b class="mt-1 block text-[13px] text-[#020B51]">{{ rapport.tech }}</b>
                  </div>
                </div>

                <b class="mt-5 block text-sm text-[#020B51]">Travaux réalisés</b>
                <div class="mt-2 space-y-2">
                  <div
                    v-for="t in rapport.travaux"
                    :key="t"
                    class="flex items-start gap-2 text-[13px] text-[#020B51]"
                  >
                    <span class="mt-0.5 inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-[#E3F6EA] text-[#1E7A4A]">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    {{ t }}
                  </div>
                </div>

                <b class="mt-5 block text-sm text-[#020B51]">Observations du prestataire</b>
                <div class="mt-2 rounded-[16px] bg-[#F5F7FE] px-4 py-3.5 text-[13px] leading-relaxed text-[#020B51]">
                  {{ rapport.obs }}
                </div>

                <div class="mt-5 grid grid-cols-2 gap-3">
                  <div class="rounded-[18px] bg-[#020B51] p-4 text-white">
                    <span class="text-[11px] text-[#C9CFF0]">Validation sur site</span>
                    <b class="mt-1.5 block text-[13px]">Signé par {{ rapport.sign }}</b>
                    <span class="mt-1 block text-[11px] text-[#C9CFF0]">{{ rapport.date }}</span>
                  </div>
                  <div class="rounded-[18px] bg-[#FFC000] p-4 text-[#020B51]">
                    <span class="text-[11px] font-semibold">Note donnée</span>
                    <div class="mt-2 flex items-center justify-between gap-2">
                      <span class="flex gap-0.5 text-[20px] leading-none">
                        <span
                          v-for="n in 5"
                          :key="n"
                          :class="n <= rapport.note ? 'text-[#020B51]' : 'text-[#020B51]/25'"
                        >★</span>
                      </span>
                      <b class="text-sm">{{ rapport.note }} / 5</b>
                    </div>
                  </div>
                </div>

                <!-- Pied de page fixé bas de page A4 (prototype) -->
                <div class="mt-auto flex items-center justify-between border-t border-[#EAEDF5] pt-4 text-[10px] leading-none">
                  <span class="font-normal text-[#5B6180]">
                    Rapport {{ demandeRef(demande.id) }} · {{ espace?.nom || 'Entreprise' }}
                  </span>
                  <span class="font-semibold text-[#2149C4]">
                    mille-services.com · Assistance 24h/7
                  </span>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'espace-entreprise',
  pageTransition: false,
  layoutTransition: false,
})

const route = useRoute()
const slug = computed(() => String(route.params.slug || ''))
const id = computed(() => String(route.params.id || ''))
const { fetchEntreprisesApi } = useEntreprisesApi()
const { espace, loadEspace } = useEntrepriseEspace()
const token = computed(() => getEntrepriseAccessToken())

type Demande = {
  id: string
  titre: string
  description: string
  serviceType: string
  prestations?: string[]
  dateSouhaitee?: string | null
  instructions?: string
  siteNom: string | null
  siteAdresse?: string
  siteContact?: string
  siteTelephone?: string
  statut: string
  createdAt: string
  updatedAt?: string
}

const cache = useState<Demande[]>('entreprise-demandes-items', () => [])
const preview = useState<Demande | null>('entreprise-demande-preview', () => null)
const errorMsg = ref('')
const busy = ref(false)
/** Clôture faite dans l’espace entreprise (après Terminée). */
const cloturee = ref(false)
const showRapportModal = ref(false)
const rapportPrintEl = ref<HTMLElement | null>(null)

function peekCache(demandeId: string): Demande | null {
  if (preview.value?.id === demandeId) return preview.value
  const fromList = cache.value.find((d) => d.id === demandeId)
  if (fromList) return fromList
  const recent = (espace.value?.demandesRecentes || []) as Demande[]
  return recent.find((d) => d.id === demandeId) || null
}

const initial = peekCache(id.value)
const demande = ref<Demande | null>(initial ? { ...initial } : null)
const loading = ref(!initial)

const steps = [
  { label: 'Demande créée', hint: 'Votre demande est enregistrée.' },
  { label: 'Acceptée', hint: 'Mille Services a validé la demande et attribué un prestataire.' },
  { label: 'Planifiée', hint: 'La date d’intervention est confirmée.' },
  { label: 'En cours', hint: 'Le prestataire intervient sur votre site.' },
  { label: 'Terminée', hint: 'L’intervention est finie, le rapport est disponible.' },
  { label: 'Clôturée', hint: 'Prestation validée et facturée.' },
]

/** Couleurs exactes du prototype EST / ESTX */
const EST: Array<[string, string, string]> = [
  ['En attente', '#FFF3CC', '#8A5A00'],
  ['Acceptée', '#E1E7FF', '#2149C4'],
  ['Planifiée', '#EFE6FF', '#6B3FD1'],
  ['En cours', '#DDF0FF', '#0B6BA8'],
  ['Terminée', '#E3F6EA', '#1E7A4A'],
  ['Clôturée', '#EEF0F6', '#3A4060'],
]
const ESTX: [string, string, string] = ['Annulée', '#FDE8E8', '#B42318']

const isAnnulee = computed(() => demande.value?.statut === 'ANNULEE')

function stepFromStatut(statut: string) {
  if (statut === 'EN_COURS') return 1
  if (statut === 'TERMINEE') return 4
  return 0
}

const step = computed(() => {
  if (isAnnulee.value) return 0
  if (cloturee.value && demande.value?.statut === 'TERMINEE') return 5
  return stepFromStatut(demande.value?.statut || 'EN_ATTENTE')
})

const canCloturer = computed(
  () => !isAnnulee.value && demande.value?.statut === 'TERMINEE' && !cloturee.value,
)
const canAnnuler = computed(
  () => !isAnnulee.value && !cloturee.value && step.value <= 1,
)

const badgeLabel = computed(() => (isAnnulee.value ? ESTX[0] : EST[step.value][0]))
const badgeTone = computed(() => {
  const [, bg, color] = isAnnulee.value ? ESTX : EST[step.value]
  return { background: bg, color }
})

const offerLabel = computed(() => {
  const n = espace.value?.offre?.name
  if (!n) return 'votre offre'
  return n.startsWith('Offre') ? n : `Offre ${n}`
})

/** Prestataires démo (prototype) — attribués dès l’acceptation. */
const DEMO_PROS = [
  { name: 'Djibril Diagne', missions: 3, photo: '/images/prestataire.png' },
  { name: 'Mame Diarra Yabou', missions: 12, photo: '/images/prestataire.png' },
  { name: 'Cheikh Tidiane Fall', missions: 8, photo: '/images/prestataire.png' },
  { name: 'Aïssatou Ba', missions: 5, photo: '/images/prestataire.png' },
  { name: 'Ibrahima Ndiaye', missions: 21, photo: '/images/prestataire.png' },
  { name: 'Fatou Sène', missions: 9, photo: '/images/prestataire.png' },
] as const

const assignedPro = computed(() => {
  if (!demande.value || isAnnulee.value || step.value < 1) return null
  let h = 0
  const raw = demande.value.id
  for (let i = 0; i < raw.length; i++) h = (h * 31 + raw.charCodeAt(i)) >>> 0
  return DEMO_PROS[h % DEMO_PROS.length]
})

function contactPro() {
  if (!assignedPro.value) return
  window.alert(`Appel vers ${assignedPro.value.name}`)
}

const OBS = [
  'Aucune anomalie constatée. Équipements en bon état.',
  'Usure constatée sur un élément : remplacement conseillé dans les 3 mois.',
  'Intervention réalisée comme prévu, accès facile.',
]
const DUREES = ['1 h 45', '2 h 30', '3 h', '4 h 15']

const rapport = computed(() => {
  const d = demande.value
  if (!d || isAnnulee.value || step.value < 4) return null
  let h = 0
  for (let i = 0; i < d.id.length; i++) h = (h * 31 + d.id.charCodeAt(i)) >>> 0
  const travaux = [
    ...(d.prestations?.length ? d.prestations : ['Intervention de base']),
    'Contrôle final et nettoyage de la zone d’intervention',
  ]
  return {
    date: formatCreated(d.updatedAt || d.createdAt),
    duree: DUREES[h % DUREES.length],
    tech: assignedPro.value?.name || 'Prestataire vérifié',
    travaux,
    obs: OBS[h % OBS.length],
    note: 4 + (h % 2),
    sign: (d.siteContact || '').trim() || 'le contact sur place',
  }
})

function voirRapport() {
  if (!rapport.value) return
  showRapportModal.value = true
}

/** Nom du document PDF : Rapport - {nom demande} */
const rapportDocumentName = computed(() => {
  const d = demande.value
  const nom = (d?.titre || d?.serviceType || demandeRef(d?.id || 'demande')).trim()
  return `Rapport - ${nom}`
})

async function telechargerRapport() {
  if (!import.meta.client || !rapport.value || !demande.value) return
  const d = demande.value
  const r = rapport.value
  try {
    await downloadRapportPdf({
      ref: demandeRef(d.id),
      fileName: `${rapportDocumentName.value}.pdf`,
      service: d.serviceType || d.titre,
      siteLine: [d.siteNom || 'Site', d.siteAdresse].filter(Boolean).join(' · '),
      dateLabel: r.date,
      duree: r.duree,
      client: espace.value?.nom || 'Entreprise',
      contact: r.sign,
      intervenant: r.tech,
      travaux: r.travaux,
      observations: r.obs,
      note: r.note,
      logoUrl: `${window.location.origin}/images/logo/mille-services-logo-bleu.png`,
      iconSvgHtml: serviceIconHtml(d.serviceType || d.titre, 44),
    })
  } catch {
    errorMsg.value = 'Impossible de générer le PDF. Réessayez.'
  }
}

function onEsc(e: KeyboardEvent) {
  if (e.key === 'Escape') showRapportModal.value = false
}

watch(showRapportModal, (open) => {
  if (!import.meta.client) return
  document.body.style.overflow = open ? 'hidden' : ''
  if (open) window.addEventListener('keydown', onEsc)
  else window.removeEventListener('keydown', onEsc)
})

onBeforeUnmount(() => {
  if (!import.meta.client) return
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onEsc)
})

function demandeRef(rawId: string) {
  let h = 0
  for (let i = 0; i < rawId.length; i++) h = (h * 31 + rawId.charCodeAt(i)) >>> 0
  return `DEM-${(h % 9000) + 1000}`
}

function formatCreated(iso?: string) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function clotureKey() {
  return `ent-demande-cloture:${id.value}`
}

function histKey() {
  return `ent-demande-hist:${id.value}`
}

/** Dates ISO des étapes franchies. */
const histIso = ref<string[]>([])

function todayIso() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function formatHistIso(iso?: string) {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return formatCreated(iso)
  const months = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
  return `${d} ${months[m - 1]} ${y}`
}

function syncHistToStep(target: number, baseIso?: string) {
  const createdIso = (baseIso || demande.value?.createdAt || todayIso()).slice(0, 10)
  const next = histIso.value.slice(0, target + 1)
  while (next.length <= target) {
    next.push(next.length === 0 ? createdIso : todayIso())
  }
  histIso.value = next
  if (import.meta.client) sessionStorage.setItem(histKey(), JSON.stringify(histIso.value))
}

function loadClotureState(statut: string) {
  cloturee.value = false
  if (import.meta.client && statut === 'TERMINEE') {
    cloturee.value = sessionStorage.getItem(clotureKey()) === '1'
  }
  if (import.meta.client) {
    const histRaw = sessionStorage.getItem(histKey())
    if (histRaw) {
      try {
        const parsed = JSON.parse(histRaw) as unknown
        if (Array.isArray(parsed) && parsed.every((x) => typeof x === 'string')) {
          histIso.value = parsed
        }
      } catch {
        /* ignore */
      }
    }
  }
  const target = statut === 'ANNULEE'
    ? 0
    : cloturee.value && statut === 'TERMINEE'
      ? 5
      : stepFromStatut(statut)
  syncHistToStep(target)
}

if (initial) loadClotureState(initial.statut)

function stepCircleStyle(i: number) {
  if (isAnnulee.value) return { background: '#EEF0F6', color: '#8A90AD' }
  const cur = i === step.value
  const done = i <= step.value
  return {
    background: cur ? '#020B51' : done ? '#4A7DF2' : '#EEF0F6',
    color: done ? '#fff' : '#8A90AD',
    boxShadow: cur ? '0 0 0 6px rgba(74,125,242,.18)' : undefined,
  }
}

const histDates = computed(() => {
  const arr = Array.from({ length: 6 }, () => '')
  if (!demande.value) return arr
  const n = isAnnulee.value ? 0 : step.value
  for (let i = 0; i <= n; i++) {
    arr[i] = formatHistIso(histIso.value[i] || demande.value.createdAt?.slice(0, 10))
  }
  return arr
})

const historique = computed(() => {
  const items: Array<{ label: string; date: string; color: string; danger?: boolean }> = []
  if (!demande.value) return items

  if (isAnnulee.value) {
    items.push({
      label: 'Annulée',
      date: formatCreated(demande.value.updatedAt || demande.value.createdAt),
      color: '#B42318',
      danger: true,
    })
    items.push({
      label: steps[0].label,
      date: formatHistIso(histIso.value[0] || demande.value.createdAt?.slice(0, 10)),
      color: '#C9CFEA',
    })
    return items
  }

  const current = step.value
  for (let i = current; i >= 0; i--) {
    items.push({
      label: steps[i].label,
      date: formatHistIso(histIso.value[i] || demande.value.createdAt?.slice(0, 10)),
      color: i === current ? '#4A7DF2' : '#C9CFEA',
    })
  }
  return items
})

const detailRows = computed(() => {
  const d = demande.value
  if (!d) return []
  const contact = [d.siteContact, d.siteTelephone].filter(Boolean).join(' · ') || '—'
  const svc = d.serviceType || d.titre
  const instr = (d.instructions || '').trim()
  return [
    { label: 'Type de prestation', value: svc, icon: svc },
    {
      label: 'Prestations',
      value: d.prestations?.length ? d.prestations.join(', ') : 'Intervention de base',
    },
    { label: 'Site', value: d.siteNom || '—' },
    { label: 'Adresse', value: d.siteAdresse || '—' },
    { label: 'Contact sur place', value: contact },
    { label: 'Date souhaitée', value: d.dateSouhaitee || 'Dès que possible' },
    { label: 'Instructions', value: instr || 'Aucune', muted: !instr },
    { label: 'Pièces jointes', value: 'Aucune', muted: true },
  ]
})

async function load() {
  errorMsg.value = ''
  const cached = peekCache(id.value)
  if (cached) {
    demande.value = { ...cached }
    loadClotureState(cached.statut)
    loading.value = false
  } else {
    demande.value = null
    loading.value = true
  }

  try {
    const full = await fetchEntreprisesApi<Demande>(`/entreprises/demandes/${id.value}`, {
      token: token.value,
    })
    demande.value = full
    loadClotureState(full.statut)
    cache.value = cache.value.map((d) => (d.id === full.id ? { ...d, ...full } : d))
    if (preview.value?.id === full.id) preview.value = full
  } catch {
    if (!demande.value) errorMsg.value = 'Impossible de charger cette demande.'
  } finally {
    loading.value = false
  }
}

async function patchStatut(statut: string) {
  const updated = await fetchEntreprisesApi<Demande>(`/entreprises/demandes/${id.value}`, {
    method: 'PATCH',
    token: token.value,
    body: { statut },
  })
  demande.value = updated
  await loadEspace(slug.value, { force: true })
  cache.value = cache.value.map((d) => (d.id === updated.id ? { ...d, ...updated } : d))
}

async function cloturer() {
  if (!canCloturer.value || busy.value) return
  if (!confirm('Clôturer cette demande ? La prestation sera validée et facturée.')) return
  busy.value = true
  try {
    cloturee.value = true
    syncHistToStep(5)
    if (import.meta.client) sessionStorage.setItem(clotureKey(), '1')
  } finally {
    busy.value = false
  }
}

async function cancel() {
  if (!demande.value || !confirm('Annuler cette demande ?')) return
  busy.value = true
  try {
    await patchStatut('ANNULEE')
    cloturee.value = false
    histIso.value = histIso.value.slice(0, 1)
    if (import.meta.client) {
      sessionStorage.removeItem(clotureKey())
      sessionStorage.setItem(histKey(), JSON.stringify(histIso.value))
    }
  } catch {
    errorMsg.value = 'Impossible d’annuler la demande.'
  } finally {
    busy.value = false
  }
}

watch(
  id,
  () => {
    void load()
  },
  { immediate: true },
)

useSeoMeta({
  title: () =>
    demande.value
      ? `${demande.value.serviceType || demande.value.titre} — Demande`
      : 'Détail demande — Espace entreprise',
})
</script>
