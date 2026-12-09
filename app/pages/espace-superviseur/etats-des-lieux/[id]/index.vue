<template>
  <div>
    <NuxtLink
      to="/espace-superviseur/etats-des-lieux"
      class="mb-3 inline-block border-0 bg-transparent p-0 text-[13px] font-semibold text-[#2149C4] hover:underline"
    >
      ← Retour aux états des lieux
    </NuxtLink>

    <div v-if="loading" class="mt-8 text-sm text-[#5B6180]">Chargement…</div>
    <div v-else-if="errorMsg" class="mt-8 text-sm text-rose-600">{{ errorMsg }}</div>

    <div v-else-if="item && form">
      <!-- Header prototype: chip + titre + actions -->
      <div class="mb-[22px] flex flex-wrap items-end justify-between gap-4">
        <div class="min-w-0">
          <span class="inline-flex items-center gap-2 text-[13px] font-semibold text-[#5B6180]">
            <i class="inline-block h-2 w-2 rounded-full bg-[#FFE34A]" aria-hidden="true" />
            État des lieux · {{ controleRef(item) }}
          </span>
          <h1 class="mt-2.5 text-[28px] font-bold leading-[1.15] tracking-tight text-[#020B51] sm:text-[32px]">
            {{ controleService(item) }} · {{ controleClient(item) }}
          </h1>
        </div>
        <div class="flex flex-wrap items-center gap-2.5">
          <span
            class="inline-flex rounded-full px-3 py-1.5 text-[13px] font-semibold"
            :class="
              form.st === 'valid'
                ? 'bg-[#E3F6EA] text-[#1E7A4A]'
                : 'bg-[#E1E7FF] text-[#2149C4]'
            "
          >
            {{ form.st === 'valid' ? 'Validé' : 'Brouillon' }}
          </span>
          <button
            v-if="!readonly"
            type="button"
            class="inline-flex h-10 items-center rounded-full border border-[#020B51] bg-white px-4 text-[13px] font-semibold text-[#020B51] disabled:opacity-50"
            :disabled="busy"
            @click="saveDraft"
          >
            Enregistrer le brouillon
          </button>
        </div>
      </div>

      <!-- Step chips -->
      <div class="mb-3.5 flex flex-wrap gap-2">
        <button
          v-for="step in visibleSteps"
          :key="step.id"
          type="button"
          class="rounded-full px-3.5 py-2 text-[13px] font-semibold transition"
          :class="
            activeSection === step.id
              ? 'bg-[#020B51] text-white'
              : 'bg-white text-[#020B51] shadow-[inset_0_0_0_1px_#E6E9F4] hover:bg-[#F8F9FD]'
          "
          @click="scrollToSection(step.id)"
        >
          {{ step.n }}. {{ step.label }}
        </button>
      </div>

      <!-- 1 -->
      <section id="edl1" class="lp-sec mt-3.5">
        <div class="mb-4 flex items-center gap-3">
          <span class="edl-num">1</span>
          <span class="min-w-0 flex-1">
            <b class="block text-[17px] text-[#020B51]">Informations générales sur l'intervention</b>
          </span>
          <span class="edl-ico" v-html="ICONS.file" />
        </div>
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label class="edl-lbl">
            Date de l'intervention
            <input v-model="form.gen.date" type="date" class="edl-inp" :disabled="readonly">
          </label>
          <label class="edl-lbl">
            Heure d'arrivée
            <input v-model="form.gen.heure" type="time" class="edl-inp" :disabled="readonly">
          </label>
          <label class="edl-lbl">
            Durée estimée
            <input v-model="form.gen.duree" type="text" placeholder="Ex : 2 h" class="edl-inp" :disabled="readonly">
          </label>
          <label class="edl-lbl">
            Personnes présentes
            <input v-model="form.gen.presents" type="text" placeholder="Ex : Fatou Ndiaye" class="edl-inp" :disabled="readonly">
          </label>
        </div>
        <div class="mt-3.5 flex flex-wrap gap-2.5 text-[13px] text-[#020B51]">
          <span class="rounded-xl bg-[#F5F7FE] px-3 py-2">Demande <b>{{ controleRef(item) }}</b></span>
          <span class="rounded-xl bg-[#F5F7FE] px-3 py-2">Prestation <b>{{ controleService(item) }}</b></span>
          <span class="rounded-xl bg-[#F5F7FE] px-3 py-2">
            Prestataire <b>{{ controlePrestataire(item)?.nom || '—' }}</b>
          </span>
        </div>
      </section>

      <!-- 2 -->
      <section id="edl2" class="lp-sec mt-3.5">
        <div class="mb-4 flex items-center gap-3">
          <span class="edl-num">2</span>
          <span class="min-w-0 flex-1">
            <b class="block text-[17px] text-[#020B51]">Adresse et informations sur le site</b>
            <span v-if="siteSubtitle" class="text-[13px] text-[#8B8EA3]">{{ siteSubtitle }}</span>
          </span>
          <span class="edl-ico" v-html="ICONS.pin" />
        </div>
        <div class="grid gap-3 sm:grid-cols-[1.4fr_1fr]">
          <label class="edl-lbl">
            Adresse
            <input v-model="form.site.adr" type="text" placeholder="Adresse du site" class="edl-inp" :disabled="readonly">
          </label>
          <label class="edl-lbl">
            Type de site
            <select v-model="form.site.type" class="edl-inp" :disabled="readonly">
              <option v-for="t in EDL_SITE_TYPES" :key="t" :value="t">{{ t }}</option>
            </select>
          </label>
          <label class="edl-lbl">
            Accès, étage, code
            <input v-model="form.site.acces" type="text" placeholder="Ex : 2e étage, badge à l'accueil" class="edl-inp" :disabled="readonly">
          </label>
          <label class="edl-lbl">
            Contact sur place
            <input v-model="form.site.contact" type="text" placeholder="Nom du contact" class="edl-inp" :disabled="readonly">
          </label>
          <label class="edl-lbl sm:col-span-2 lg:col-span-1">
            Téléphone du contact
            <input v-model="form.site.tel" type="text" placeholder="+221 …" class="edl-inp" :disabled="readonly">
          </label>
        </div>
      </section>

      <!-- 3 -->
      <section id="edl3" class="lp-sec mt-3.5">
        <div class="mb-4 flex items-center gap-3">
          <span class="edl-num">3</span>
          <span class="min-w-0 flex-1">
            <b class="block text-[17px] text-[#020B51]">Description de l'état des lieux</b>
            <span class="text-[13px] text-[#8B8EA3]">
              Points de contrôle adaptés à la prestation « {{ controleService(item) }} »
            </span>
          </span>
          <span class="edl-ico" v-html="ICONS.clip" />
        </div>
        <div class="flex flex-col gap-2">
          <div
            v-for="key in Object.keys(form.items)"
            :key="key"
            class="flex flex-wrap items-center gap-3 rounded-2xl bg-[#F8F9FD] px-3.5 py-2.5"
          >
            <b class="min-w-[180px] flex-1 text-[14px] font-semibold text-[#020B51]">{{ key }}</b>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="etat in EDL_ETATS"
                :key="etat.key"
                type="button"
                class="h-9 rounded-full px-3.5 text-[12px] font-semibold transition"
                :style="
                  form.items[key] === etat.key
                    ? { background: etat.bg, color: etat.color, border: `1.5px solid ${etat.color}` }
                    : { background: '#fff', color: '#020B51', border: '1.5px solid #E2E5EF' }
                "
                :disabled="readonly"
                @click="toggleItem(key, etat.key)"
              >
                {{ etat.label }}
              </button>
            </div>
          </div>
        </div>
        <label class="edl-lbl mt-4">
          Description
          <textarea
            v-model="form.etat"
            rows="4"
            placeholder="Décrivez l'état des lieux constaté sur site…"
            class="edl-ta"
            :disabled="readonly"
          />
        </label>
      </section>

      <!-- 4 -->
      <section id="edl4" class="lp-sec mt-3.5">
        <div class="mb-4 flex items-center gap-3">
          <span class="edl-num">4</span>
          <span class="min-w-0 flex-1">
            <b class="block text-[17px] text-[#020B51]">Observations du superviseur</b>
          </span>
          <span class="edl-ico" v-html="ICONS.list" />
        </div>
        <label class="edl-lbl">
          Observations
          <textarea
            v-model="form.obs"
            rows="4"
            placeholder="Risques, points d'attention, recommandations au prestataire…"
            class="edl-ta"
            :disabled="readonly"
          />
        </label>
      </section>

      <!-- 5 -->
      <section id="edl5" class="lp-sec mt-3.5">
        <div class="mb-4 flex items-center gap-3">
          <span class="edl-num">{{ stepNumber(5) }}</span>
          <span class="min-w-0 flex-1">
            <b class="block text-[17px] text-[#020B51]">Photos</b>
            <span class="text-[13px] text-[#8B8EA3]">
              Avant intervention (prestation) et état actuel constaté
            </span>
          </span>
          <span class="edl-ico" v-html="ICONS.cam" />
        </div>

        <div v-if="prestationPhotos.length" class="mb-5">
          <p class="mb-2.5 text-[13px] font-semibold text-[#020B51]">
            Photos avant intervention
            <span class="font-medium text-[#8B8EA3]">
              · {{ prestationPhotos.length }}
            </span>
          </p>
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            <div
              v-for="(src, i) in prestationPhotos"
              :key="`avant-${i}`"
              class="overflow-hidden rounded-[18px] bg-[#F5F7FE]"
            >
              <div class="relative aspect-[4/3]">
                <img :src="src" alt="" class="h-full w-full object-cover">
              </div>
            </div>
          </div>
        </div>

        <div>
          <p class="mb-2.5 text-[13px] font-semibold text-[#020B51]">
            Photos de l’état actuel
            <span class="font-medium text-[#8B8EA3]">
              · {{ form.photos.length }}
            </span>
          </p>
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            <div
              v-for="(photo, i) in form.photos"
              :key="`actuel-${i}`"
              class="overflow-hidden rounded-[18px] bg-[#F5F7FE]"
            >
              <div class="relative aspect-[4/3]">
                <img :src="photo.src" alt="" class="h-full w-full object-cover">
                <button
                  v-if="!readonly"
                  type="button"
                  class="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#020B51]/70 text-white"
                  aria-label="Retirer"
                  @click="form.photos.splice(i, 1)"
                >
                  ×
                </button>
              </div>
              <input
                v-model="photo.cap"
                type="text"
                placeholder="Légende"
                class="h-10 w-full bg-transparent px-3 text-[12px] outline-none"
                :disabled="readonly"
              >
            </div>

            <div
              v-if="!readonly && form.photos.length < 8"
              class="flex aspect-[4/3] flex-col items-stretch justify-center gap-2 rounded-[18px] border-2 border-dashed border-[#C9D2F0] bg-[#F8F9FD] p-2.5"
            >
              <p class="text-center text-[13px] font-semibold text-[#020B51]">
                Ajouter des photos
              </p>
              <label
                class="flex flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-[14px] bg-white px-2 py-2 text-center text-[12px] font-semibold text-[#020B51] shadow-[inset_0_0_0_1px_#E6E9F4]"
              >
                <span class="edl-ico !h-9 !w-9 !rounded-xl !bg-[#020B51] !text-white" v-html="ICONS.cam" />
                Galerie / fichiers
                <input
                  ref="galleryInputEl"
                  type="file"
                  accept="image/*"
                  multiple
                  class="hidden"
                  @change="onPhotosSelected"
                >
              </label>
              <button
                type="button"
                class="flex flex-1 flex-col items-center justify-center gap-1 rounded-[14px] bg-[#020B51] px-2 py-2 text-center text-[12px] font-semibold text-white"
                @click="openCamera"
              >
                <span class="edl-ico !h-9 !w-9 !rounded-xl !bg-white/15 !text-white" v-html="ICONS.cam" />
                Appareil photo
              </button>
              <input
                ref="cameraInputEl"
                type="file"
                accept="image/*"
                capture="environment"
                class="hidden"
                @change="onPhotosSelected"
              >
            </div>
          </div>
        </div>
      </section>

      <!-- Modal caméra (getUserMedia) -->
      <Teleport to="body">
        <div
          v-if="cameraOpen"
          class="fixed inset-0 z-[100] flex items-center justify-center bg-[#020B51]/70 p-4 backdrop-blur-[3px]"
          @click.self="closeCamera"
        >
          <div class="w-full max-w-lg overflow-hidden rounded-[28px] bg-[#0a1230] text-white shadow-2xl">
            <div class="flex items-center justify-between gap-3 px-5 py-4">
              <b class="text-[15px]">Prendre une photo</b>
              <button
                type="button"
                class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10"
                aria-label="Fermer"
                @click="closeCamera"
              >
                ×
              </button>
            </div>
            <div class="relative aspect-[4/3] bg-black">
              <video
                ref="cameraVideoEl"
                class="h-full w-full object-cover"
                playsinline
                muted
                autoplay
              />
              <p
                v-if="cameraBusy && !cameraError"
                class="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-white/80"
              >
                Ouverture de la caméra…
              </p>
              <p
                v-else-if="cameraError"
                class="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-[#FFB4B4]"
              >
                {{ cameraError }}
              </p>
            </div>
            <div class="flex flex-wrap items-center justify-center gap-3 px-5 py-4">
              <button
                type="button"
                class="inline-flex h-11 items-center rounded-full bg-white/10 px-5 text-[13px] font-semibold"
                @click="closeCamera"
              >
                Annuler
              </button>
              <button
                type="button"
                class="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#FFE34A] text-[#020B51] disabled:opacity-40"
                :disabled="!!cameraError || cameraBusy"
                aria-label="Capturer"
                @click="captureCameraPhoto"
              >
                <span class="h-5 w-5 rounded-full bg-[#020B51]" />
              </button>
              <button
                type="button"
                class="inline-flex h-11 items-center rounded-full bg-white/10 px-5 text-[13px] font-semibold"
                @click="fallbackCameraFile"
              >
                Autre appareil
              </button>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- 6 -->
      <section id="edl6" class="lp-sec mt-3.5">
        <div class="mb-4 flex items-center gap-3">
          <span class="edl-num">{{ stepNumber(6) }}</span>
          <span class="min-w-0 flex-1">
            <b class="block text-[17px] text-[#020B51]">Informations complémentaires</b>
          </span>
          <span class="edl-ico" v-html="ICONS.cog" />
        </div>
        <label class="edl-lbl">
          Informations complémentaires
          <textarea
            v-model="form.compl"
            rows="3"
            placeholder="Matériel à prévoir, contraintes horaires, consignes du client…"
            class="edl-ta"
            :disabled="readonly"
          />
        </label>
      </section>

      <!-- 7 -->
      <section id="edl7" class="mt-3.5 rounded-[32px] bg-[#020B51] p-[26px] text-white">
        <div class="mb-2 flex items-center gap-3">
          <span class="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[#FFE34A] text-[14px] font-bold text-[#020B51]">{{ stepNumber(7) }}</span>
          <b class="text-[17px]">Validation du formulaire</b>
        </div>
        <div class="mt-1.5 grid gap-3 sm:grid-cols-2">
          <label class="text-[12px] font-semibold text-[#C9CFF0]">
            Nom du superviseur
            <input v-model="form.valid.nom" type="text" class="edl-inp mt-1.5" :disabled="readonly">
          </label>
          <label class="text-[12px] font-semibold text-[#C9CFF0]">
            Date de validation
            <input v-model="form.valid.date" type="date" class="edl-inp mt-1.5" :disabled="readonly">
          </label>
        </div>
        <button
          type="button"
          class="mt-4 flex items-center gap-3 border-0 bg-transparent p-0 text-left text-[14px] text-white disabled:opacity-60"
          :disabled="readonly"
          @click="form.valid.ok = !form.valid.ok"
        >
          <span
            class="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2"
            :class="form.valid.ok ? 'border-[#FFE34A] bg-[#FFE34A] text-[#020B51]' : 'border-white/40 bg-transparent'"
          >
            <svg v-if="form.valid.ok" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </span>
          Je certifie que cet état des lieux reflète la situation constatée sur le site.
        </button>
        <div v-if="!readonly" class="mt-[22px] flex flex-wrap gap-2.5">
          <button
            type="button"
            class="inline-flex h-11 items-center gap-2 rounded-full bg-[#FFE34A] px-5 text-[14px] font-semibold text-[#020B51] disabled:opacity-50"
            :disabled="busy"
            @click="validateForm"
          >
            Valider et générer le rapport
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
          <button
            type="button"
            class="inline-flex h-11 items-center rounded-full bg-white/12 px-5 text-[14px] font-semibold text-white disabled:opacity-50"
            :disabled="busy"
            @click="saveDraft"
          >
            Enregistrer le brouillon
          </button>
        </div>
        <div v-else class="mt-[22px]">
          <NuxtLink
            :to="`/espace-superviseur/etats-des-lieux/${id}/rapport`"
            class="inline-flex h-11 items-center gap-2 rounded-full bg-[#FFE34A] px-5 text-[14px] font-semibold text-[#020B51]"
          >
            Voir le rapport généré
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </NuxtLink>
        </div>
        <p v-if="actionMsg" class="mt-3 text-sm text-emerald-300">{{ actionMsg }}</p>
        <p v-if="actionErr" class="mt-3 text-sm text-rose-300">{{ actionErr }}</p>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  useSuperviseurEspace,
  controleRef,
  controleService,
  controleClient,
  controlePrestataire,
  type SuperviseurControle,
} from '~/composables/useSuperviseurEspace'
import { useSuperviseurApi } from '~/composables/useSuperviseurApi'
import {
  EDL_ETATS,
  EDL_SITE_TYPES,
  emptyEdlRapport,
  type EdlRapport,
} from '~/utils/edlChecklist'

definePageMeta({ layout: 'espace-superviseur' })

const SECTIONS = [
  { id: 1, label: 'Informations' },
  { id: 2, label: 'Site' },
  { id: 3, label: 'État des lieux' },
  { id: 4, label: 'Observations' },
  { id: 5, label: 'Photos' },
  { id: 6, label: 'Compléments' },
  { id: 7, label: 'Validation' },
] as const

const ICONS = {
  file: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path d="M14 3v5h5"/></svg>`,
  pin: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s7-4.5 7-11a7 7 0 1 0-14 0c0 6.5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>`,
  clip: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg>`,
  list: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>`,
  cam: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h3l2-2h6l2 2h3v12H4V7Z"/><circle cx="12" cy="13" r="3.5"/></svg>`,
  cog: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9c.3.6.9 1 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>`,
}

const route = useRoute()
const { fetchSuperviseurApi } = useSuperviseurApi()
const { displayName, loadDashboard } = useSuperviseurEspace()

const id = computed(() => String(route.params.id || ''))
const item = ref<SuperviseurControle | null>(null)
const form = ref<EdlRapport | null>(null)
const loading = ref(true)
const errorMsg = ref('')
const busy = ref(false)
const actionMsg = ref('')
const actionErr = ref('')
const activeSection = ref(1)

const cameraOpen = ref(false)
const cameraError = ref('')
const cameraBusy = ref(false)
const cameraVideoEl = ref<HTMLVideoElement | null>(null)
const cameraInputEl = ref<HTMLInputElement | null>(null)
const galleryInputEl = ref<HTMLInputElement | null>(null)
let cameraStream: MediaStream | null = null

const readonly = computed(
  () => form.value?.st === 'valid' || item.value?.statut === 'VALIDEE',
)

const prestationPhotos = computed(() => {
  const fromApi = item.value?.prestation?.photos
  if (Array.isArray(fromApi) && fromApi.length) {
    return fromApi.filter((u) => typeof u === 'string' && /^https?:\/\//i.test(u))
  }
  const raw = String(item.value?.prestation?.imageUrl || '').trim()
  if (!raw) return [] as string[]
  return raw
    .split(/[\s,|;]+/)
    .map((u) => u.trim())
    .filter((u) => /^https?:\/\//i.test(u))
})

const visibleSteps = computed(() =>
  SECTIONS.map((s, i) => ({ id: s.id, label: s.label, n: i + 1 })),
)

function stepNumber(sectionId: number) {
  return visibleSteps.value.find((s) => s.id === sectionId)?.n ?? sectionId
}

const siteSubtitle = computed(() => {
  const ed = item.value?.entrepriseDemande
  if (ed?.siteNom) return ed.siteNom
  if (item.value?.prestation?.ville) return item.value.prestation.ville
  return ''
})

function toggleItem(key: string, etat: string) {
  if (!form.value || readonly.value) return
  form.value.items[key] = form.value.items[key] === etat ? '' : etat
}

function scrollToSection(n: number) {
  activeSection.value = n
  if (import.meta.client) {
    document.getElementById(`edl${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function buildInitialForm(c: SuperviseurControle): EdlRapport {
  const existing = c.rapport as EdlRapport | null | undefined
  if (existing && typeof existing === 'object' && existing.gen) {
    return JSON.parse(JSON.stringify(existing)) as EdlRapport
  }
  const ed = c.entrepriseDemande
  const p = c.prestation
  return emptyEdlRapport({
    service: controleService(c),
    siteAdr:
      [ed?.siteAdresse, ed?.siteVille].filter(Boolean).join(', ') ||
      [p?.adresse, p?.ville].filter(Boolean).join(', ') ||
      '',
    siteContact: ed?.siteContact || p?.clientNom || '',
    siteTel: ed?.siteTelephone || p?.clientTelephone || '',
    superviseurNom: displayName.value,
  })
}

async function compressImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const max = 1200
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas indisponible')
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', 0.72)
}

async function addPhotoDataUrl(src: string) {
  if (!form.value || readonly.value) return
  if (form.value.photos.length >= 8) return
  form.value.photos.push({ src, cap: '' })
}

async function onPhotosSelected(ev: Event) {
  const input = ev.target as HTMLInputElement
  const files = Array.from(input.files || [])
  input.value = ''
  if (!form.value || !files.length || readonly.value) return
  const room = 8 - form.value.photos.length
  for (const file of files.slice(0, room)) {
    try {
      const src = await compressImage(file)
      await addPhotoDataUrl(src)
    } catch {
      /* ignore */
    }
  }
}

function stopCameraStream() {
  cameraStream?.getTracks().forEach((t) => t.stop())
  cameraStream = null
  if (cameraVideoEl.value) cameraVideoEl.value.srcObject = null
}

function closeCamera() {
  cameraOpen.value = false
  cameraError.value = ''
  cameraBusy.value = false
  stopCameraStream()
}

async function waitForCameraVideo(tries = 12): Promise<HTMLVideoElement> {
  for (let i = 0; i < tries; i++) {
    await nextTick()
    if (cameraVideoEl.value) return cameraVideoEl.value
    await new Promise((r) => setTimeout(r, 40))
  }
  throw new Error('Vidéo indisponible')
}

async function requestCameraStream(): Promise<MediaStream> {
  const attempts: MediaStreamConstraints[] = [
    {
      audio: false,
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1280 },
        height: { ideal: 960 },
      },
    },
    { audio: false, video: { facingMode: 'user' } },
    { audio: false, video: true },
  ]
  let lastError: unknown
  for (const constraints of attempts) {
    try {
      return await navigator.mediaDevices.getUserMedia(constraints)
    } catch (e) {
      lastError = e
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Caméra indisponible')
}

async function openCamera() {
  if (!import.meta.client || readonly.value) return
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    cameraInputEl.value?.click()
    return
  }
  cameraOpen.value = true
  cameraError.value = ''
  cameraBusy.value = true
  try {
    stopCameraStream()
    const video = await waitForCameraVideo()
    cameraStream = await requestCameraStream()
    video.srcObject = cameraStream
    video.muted = true
    video.setAttribute('playsinline', 'true')
    await video.play()
  } catch (e) {
    const name = e instanceof DOMException ? e.name : ''
    const msg = e instanceof Error ? e.message : ''
    cameraError.value =
      /NotAllowed|PermissionDenied|Permission/i.test(`${name} ${msg}`)
        ? 'Autorisez l’accès à la caméra dans le navigateur, puis réessayez.'
        : 'Caméra indisponible. Utilisez « Autre appareil » ou la galerie.'
  } finally {
    cameraBusy.value = false
  }
}

async function captureCameraPhoto() {
  const video = cameraVideoEl.value
  if (!video || !form.value || cameraBusy.value) return
  if (!video.videoWidth || !video.videoHeight) return
  cameraBusy.value = true
  try {
    const max = 1200
    const scale = Math.min(1, max / Math.max(video.videoWidth, video.videoHeight))
    const w = Math.round(video.videoWidth * scale)
    const h = Math.round(video.videoHeight * scale)
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas indisponible')
    ctx.drawImage(video, 0, 0, w, h)
    const src = canvas.toDataURL('image/jpeg', 0.82)
    await addPhotoDataUrl(src)
    closeCamera()
  } catch {
    cameraError.value = 'Impossible de capturer la photo.'
  } finally {
    cameraBusy.value = false
  }
}

function fallbackCameraFile() {
  closeCamera()
  nextTick(() => cameraInputEl.value?.click())
}

onBeforeUnmount(() => {
  stopCameraStream()
})

async function load() {
  loading.value = true
  errorMsg.value = ''
  try {
    const c = await fetchSuperviseurApi<SuperviseurControle>(
      `/superviseur/controles/${id.value}`,
    )
    if (c.statut === 'VALIDEE' && c.rapport) {
      await navigateTo(`/espace-superviseur/etats-des-lieux/${id.value}/rapport`)
      return
    }
    if (c.statut === 'A_VERIFIER') {
      await fetchSuperviseurApi(`/superviseur/controles/${id.value}/demarrer`, {
        method: 'PATCH',
      })
      c.statut = 'EN_VISITE'
      await loadDashboard(true)
    }
    item.value = c
    form.value = buildInitialForm(c)
  } catch (e) {
    errorMsg.value = e instanceof Error ? e.message : 'Contrôle introuvable'
  } finally {
    loading.value = false
  }
}

async function saveDraft() {
  if (!form.value) return
  busy.value = true
  actionErr.value = ''
  try {
    const payload = { ...form.value, st: 'draft' as const }
    const updated = await fetchSuperviseurApi<SuperviseurControle>(
      `/superviseur/controles/${id.value}/rapport`,
      { method: 'PATCH', body: { rapport: payload } },
    )
    item.value = updated
    form.value = buildInitialForm(updated)
    actionMsg.value = 'État des lieux enregistré (brouillon).'
    await loadDashboard(true)
  } catch (e) {
    actionErr.value = e instanceof Error ? e.message : 'Enregistrement impossible'
  } finally {
    busy.value = false
  }
}

async function validateForm() {
  if (!form.value) return
  if (!form.value.valid.ok) {
    actionErr.value = 'Cochez la certification avant de valider.'
    scrollToSection(7)
    return
  }
  if (!form.value.valid.nom.trim()) {
    actionErr.value = 'Indiquez le nom du superviseur.'
    scrollToSection(7)
    return
  }
  busy.value = true
  actionErr.value = ''
  try {
    const payload = {
      ...form.value,
      st: 'valid' as const,
      validAt: form.value.valid.date || new Date().toISOString().slice(0, 10),
    }
    const updated = await fetchSuperviseurApi<SuperviseurControle>(
      `/superviseur/controles/${id.value}/valider`,
      { method: 'PATCH', body: { rapport: payload } },
    )
    item.value = updated
    form.value = buildInitialForm(updated)
    actionMsg.value = 'État des lieux validé · rapport généré.'
    try {
      await loadDashboard(true)
    } catch {
      /* non bloquant */
    }
    return await navigateTo(
      `/espace-superviseur/etats-des-lieux/${id.value}/rapport`,
      { replace: true },
    )
  } catch (e) {
    actionErr.value = e instanceof Error ? e.message : 'Validation impossible'
  } finally {
    busy.value = false
  }
}

watch(id, () => {
  void load()
})

onMounted(() => {
  void load()
})

useSeoMeta({ title: 'État des lieux — Mille Services' })
</script>

<style scoped>
.lp-sec {
  border-radius: 28px;
  border: 1px solid #e8ebf5;
  background: #fff;
  padding: 24px;
}
.edl-num {
  display: flex;
  height: 34px;
  width: 34px;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: 17px;
  background: #020b51;
  font-size: 14px;
  font-weight: 700;
  color: #fff;
}
.edl-ico {
  display: flex;
  height: 38px;
  width: 38px;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: #eef1ff;
  color: #020b51;
}
.edl-lbl {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: #5b6180;
}
.edl-inp {
  display: block;
  width: 100%;
  height: 50px;
  margin-top: 6px;
  border-radius: 14px;
  border: 1px solid #e2e5ef;
  background: #fff;
  padding: 0 14px;
  font-size: 14px;
  color: #020b51;
  outline: none;
}
.edl-inp:focus {
  border-color: #4a7df2;
}
.edl-inp:disabled {
  background: #f5f7fe;
  color: #5b6180;
}
.edl-ta {
  display: block;
  width: 100%;
  margin-top: 6px;
  min-height: 120px;
  border-radius: 14px;
  border: 1px solid #e2e5ef;
  background: #fff;
  padding: 12px 14px;
  font-size: 14px;
  color: #020b51;
  outline: none;
  resize: vertical;
}
.edl-ta:focus {
  border-color: #4a7df2;
}
.edl-ta:disabled {
  background: #f5f7fe;
  color: #5b6180;
}
</style>
