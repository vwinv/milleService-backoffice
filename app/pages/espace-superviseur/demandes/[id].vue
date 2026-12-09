<template>
  <div>
    <NuxtLink
      to="/espace-superviseur/etats-des-lieux"
      class="mb-3 inline-block text-[13px] font-semibold text-[#2149C4] hover:underline"
    >
      ← Retour aux états des lieux
    </NuxtLink>

    <div v-if="loading" class="mt-8 text-sm text-[#5B6180]">Chargement…</div>
    <div v-else-if="errorMsg" class="mt-8 text-sm text-rose-600">{{ errorMsg }}</div>

    <div v-else-if="item" class="space-y-3.5">
      <!-- En-tête -->
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div class="min-w-0">
          <span
            class="inline-flex rounded-full bg-[#FFE34A] px-3 py-1 text-[12px] font-bold text-[#111827]"
          >
            {{ controleRef(item) }} · {{ controleClient(item) }}
          </span>
          <h1 class="mt-2 text-[28px] font-extrabold tracking-tight text-[#020B51] sm:text-[34px]">
            {{ controleService(item) }}
          </h1>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold"
            :class="sourceStatutClass"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
            {{ sourceStatutLabel }}
          </span>
          <button
            v-if="edlOpen"
            type="button"
            class="inline-flex h-10 items-center rounded-full bg-[#020B51] px-4 text-[13px] font-semibold text-white disabled:opacity-50"
            :disabled="busy"
            @click="goEdl"
          >
            {{
              item.statut === 'EN_VISITE' || item.rapport
                ? 'Reprendre l’état des lieux'
                : 'Remplir l’état des lieux'
            }}
          </button>
        </div>
      </div>

      <!-- Suivi du statut -->
      <section class="rounded-[28px] border border-[#E8EBF5] bg-white px-[22px] py-6">
        <b class="text-[16px] text-[#020B51]">Suivi du statut</b>
        <div
          class="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
        >
          <div
            v-for="(step, i) in steps"
            :key="step.label"
            class="relative text-center"
          >
            <div class="relative flex justify-center">
              <span
                v-if="i > 0"
                class="absolute right-1/2 top-[17px] h-[3px] w-full"
                :class="i <= currentStep && !cancelled ? 'bg-[#4A7DF2]' : 'bg-[#E6E9F4]'"
              />
              <span
                class="relative z-[1] flex h-9 w-9 items-center justify-center rounded-full text-[13px] font-bold"
                :class="
                  i === currentStep && !cancelled
                    ? 'bg-[#020B51] text-white'
                    : i < currentStep && !cancelled
                      ? 'bg-[#4A7DF2] text-white'
                      : 'bg-[#EEF0F6] text-[#8A90AD]'
                "
              >
                <svg
                  v-if="i < currentStep && !cancelled"
                  width="15"
                  height="15"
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
              class="mt-2 block text-[12px]"
              :class="i <= currentStep && !cancelled ? 'text-[#020B51]' : 'text-[#8A90AD]'"
            >
              {{ step.label }}
            </b>
            <span class="text-[11px] text-[#8B8EA3]">{{ step.date }}</span>
          </div>
        </div>
        <div
          v-if="cancelled"
          class="mt-4 rounded-[14px] bg-[#FDE8E8] px-3.5 py-3 text-[13px] font-semibold text-[#B42318]"
        >
          Demande annulée
        </div>
      </section>

      <!-- Infos -->
      <div class="grid gap-3.5 lg:grid-cols-3">
        <section class="rounded-[28px] border border-[#E8EBF5] bg-white p-[22px]">
          <div class="mb-1 flex items-center gap-2.5">
            <span class="flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-[#EEF1FF] text-[#020B51]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" />
              </svg>
            </span>
            <b class="text-[16px] text-[#020B51]">Client</b>
          </div>
          <div class="divide-y divide-[#F1F2F7] text-[14px]">
            <div
              v-for="row in clientRows"
              :key="row.label"
              class="grid grid-cols-[130px_1fr] gap-3 py-2.5"
            >
              <span class="text-[#8B8EA3]">{{ row.label }}</span>
              <span class="font-medium text-[#020B51]">{{ row.value || '—' }}</span>
            </div>
          </div>
        </section>

        <section class="rounded-[28px] border border-[#E8EBF5] bg-white p-[22px]">
          <div class="mb-1 flex items-center gap-2.5">
            <span class="flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-[#EEF1FF] text-[#020B51]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 21s7-4.5 7-11a7 7 0 1 0-14 0c0 6.5 7 11 7 11Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
            </span>
            <b class="text-[16px] text-[#020B51]">Lieu d'intervention</b>
          </div>
          <div class="divide-y divide-[#F1F2F7] text-[14px]">
            <div
              v-for="row in lieuRows"
              :key="row.label"
              class="grid grid-cols-[130px_1fr] gap-3 py-2.5"
            >
              <span class="text-[#8B8EA3]">{{ row.label }}</span>
              <span class="font-medium text-[#020B51]">{{ row.value || '—' }}</span>
            </div>
          </div>
        </section>

        <section class="rounded-[28px] border border-[#E8EBF5] bg-white p-[22px]">
          <div class="mb-1 flex items-center gap-2.5">
            <span
              class="flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-[#F2F4FA] text-[14px] font-bold text-[#020B51]"
            >
              {{ controleService(item).slice(0, 1).toUpperCase() }}
            </span>
            <b class="text-[16px] text-[#020B51]">Prestation</b>
          </div>
          <div class="divide-y divide-[#F1F2F7] text-[14px]">
            <div
              v-for="row in prestationRows"
              :key="row.label"
              class="grid grid-cols-[130px_1fr] gap-3 py-2.5"
            >
              <span class="text-[#8B8EA3]">{{ row.label }}</span>
              <span class="font-medium text-[#020B51]">{{ row.value || '—' }}</span>
            </div>
          </div>
        </section>
      </div>

      <!-- Prestataire + EDL -->
      <div class="grid gap-3.5 lg:grid-cols-2">
        <section class="rounded-[28px] border border-[#E8EBF5] bg-white p-[22px]">
          <div class="mb-1 flex items-center gap-2.5">
            <span class="flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-[#EEF1FF] text-[#020B51]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </span>
            <b class="text-[16px] text-[#020B51]">Prestataire</b>
          </div>

          <div
            v-if="prestataire"
            class="mt-3.5 flex items-center gap-3 rounded-[18px] bg-[#F5F7FE] p-3"
          >
            <img
              v-if="prestataire.avatarUrl"
              :src="prestataire.avatarUrl"
              alt=""
              class="h-[46px] w-[46px] rounded-full object-cover"
            >
            <span
              v-else
              class="flex h-[46px] w-[46px] items-center justify-center rounded-full bg-[#FFE34A] text-[14px] font-bold text-[#020B51]"
            >
              {{ initials(prestataire.nom) }}
            </span>
            <span class="min-w-0 flex-1">
              <b class="block text-[14px] text-[#020B51]">{{ prestataire.nom }}</b>
              <span class="text-[12px] text-[#8B8EA3]">
                {{ [prestataire.metier, prestataire.telephone].filter(Boolean).join(' · ') || '—' }}
              </span>
            </span>
            <b v-if="prestataire.note != null" class="text-[13px] text-[#020B51]">
              ★ {{ String(prestataire.note).replace('.', ',') }}
            </b>
          </div>
          <p v-else class="mt-3 text-[13px] text-[#8B8EA3]">Aucun prestataire renseigné.</p>
        </section>

        <section class="rounded-[28px] bg-[#020B51] p-[22px] text-white">
          <div class="flex items-center gap-2.5">
            <span class="flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-[#FFE34A] text-[#020B51]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                <rect x="9" y="3" width="6" height="4" rx="1" />
                <path d="M9 12h6M9 16h4" />
              </svg>
            </span>
            <b class="flex-1 text-[16px]">État des lieux et rapport</b>
            <span
              class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold"
              :class="edlBadgeClass"
            >
              <span class="h-1.5 w-1.5 rounded-full bg-current" />
              {{ edlBadgeLabel }}
            </span>
          </div>

          <p class="mt-3 text-[13px] leading-relaxed text-[#C9CFF0]">
            {{ edlHint }}
          </p>

          <div v-if="edlOpen" class="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              class="inline-flex h-10 items-center gap-2 rounded-full bg-[#FFE34A] px-4 text-[13px] font-semibold text-[#020B51] disabled:opacity-50"
              :disabled="busy"
              @click="goEdl"
            >
              {{
                item.statut === 'EN_VISITE' || item.rapport
                  ? 'Reprendre l’état des lieux'
                  : 'Remplir l’état des lieux'
              }}
            </button>
            <button
              type="button"
              class="inline-flex h-10 items-center rounded-full bg-rose-500/20 px-4 text-[13px] font-semibold text-[#FFB4B4] disabled:opacity-50"
              :disabled="busy"
              @click="anomalie"
            >
              Anomalie
            </button>
          </div>
          <div v-else-if="item.statut === 'VALIDEE'" class="mt-4">
            <button
              type="button"
              class="inline-flex h-10 items-center rounded-full bg-[#FFE34A] px-4 text-[13px] font-semibold text-[#020B51]"
              @click="goEdl"
            >
              Voir le rapport
            </button>
          </div>

          <p v-if="actionMsg" class="mt-3 text-sm text-emerald-300">{{ actionMsg }}</p>
          <p v-if="actionErr" class="mt-3 text-sm text-rose-300">{{ actionErr }}</p>
          <p v-if="item.note" class="mt-3 rounded-[14px] bg-white/8 px-3 py-2 text-[13px] text-[#E8EBF5]">
            {{ item.note }}
          </p>
        </section>
      </div>

      <!-- Historique site -->
      <section class="rounded-[28px] border border-[#E8EBF5] bg-white p-[22px]">
        <b class="text-[16px] text-[#020B51]">Historique des interventions sur ce site</b>
        <p class="mt-1 text-[13px] text-[#8B8EA3]">
          {{ controleClient(item) }}
          <span v-if="controleLieu(item)"> · {{ controleLieu(item) }}</span>
        </p>

        <div v-if="historique.length" class="mt-2.5">
          <button
            v-for="h in historique"
            :key="h.id"
            type="button"
            class="flex w-full items-center gap-3 border-b border-[#F1F2F7] py-2.5 text-left last:border-0 hover:bg-[#F8F9FD]"
            @click="navigateTo(`/espace-superviseur/demandes/${h.id}`)"
          >
            <span
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F2F4FA] text-[13px] font-bold text-[#020B51]"
            >
              {{ controleService(h).slice(0, 1).toUpperCase() }}
            </span>
            <span class="min-w-0 flex-1">
              <b class="block text-[14px] text-[#020B51]">{{ controleService(h) }}</b>
              <span class="text-[12px] text-[#8B8EA3]">
                {{ controleRef(h) }} · {{ formatSuperviseurDate(h.createdAt) }}
                <template v-if="controlePrestataire(h)?.nom">
                  · {{ controlePrestataire(h)?.nom }}
                </template>
              </span>
            </span>
            <span
              class="inline-flex rounded-full px-2.5 py-1 text-[12px] font-semibold"
              :class="statutControleClass(h.statut)"
            >
              {{ statutControleLabel(h.statut) }}
            </span>
          </button>
        </div>
        <p v-else class="mt-3 text-[14px] text-[#8B8EA3]">
          Première intervention sur ce site.
        </p>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  useSuperviseurEspace,
  type SuperviseurControle,
} from '~/composables/useSuperviseurEspace'
import { useSuperviseurApi } from '~/composables/useSuperviseurApi'

definePageMeta({ layout: 'espace-superviseur' })

const route = useRoute()
const { fetchSuperviseurApi } = useSuperviseurApi()
const { loadDashboard } = useSuperviseurEspace()

const item = ref<SuperviseurControle | null>(null)
const loading = ref(true)
const errorMsg = ref('')
const busy = ref(false)
const actionMsg = ref('')
const actionErr = ref('')

const id = computed(() => String(route.params.id || ''))

const STEPS = [
  'Demande créée',
  'Acceptée',
  'Planifiée',
  'En cours',
  'Terminée',
  'Clôturée',
] as const

const cancelled = computed(() => {
  const s = sourceStatut.value
  return ['ANNULEE', 'REFUSEE', 'EXPIREE'].includes(s)
})

const sourceStatut = computed(() => {
  if (!item.value) return ''
  return (
    item.value.prestation?.statut ||
    item.value.entrepriseDemande?.statut ||
    ''
  )
})

const sourceStatutLabel = computed(() => {
  switch (sourceStatut.value) {
    case 'EN_ATTENTE':
      return 'En attente'
    case 'ACCEPTEE':
      return 'Acceptée'
    case 'EN_COURS':
      return 'En cours'
    case 'TERMINEE':
      return 'Terminée'
    case 'PAYEE':
      return 'Clôturée'
    case 'ANNULEE':
      return 'Annulée'
    case 'REFUSEE':
      return 'Refusée'
    case 'EXPIREE':
      return 'Expirée'
    default:
      return statutControleLabel(item.value?.statut || '')
  }
})

const sourceStatutClass = computed(() => {
  switch (sourceStatut.value) {
    case 'TERMINEE':
    case 'PAYEE':
      return 'bg-[#E3F6EA] text-[#1E7A4A]'
    case 'EN_COURS':
    case 'ACCEPTEE':
      return 'bg-[#E1E7FF] text-[#2149C4]'
    case 'EN_ATTENTE':
      return 'bg-[#F3E8FF] text-[#6B21A8]'
    case 'ANNULEE':
    case 'REFUSEE':
    case 'EXPIREE':
      return 'bg-[#FDE8E8] text-[#B42318]'
    default:
      return statutControleClass(item.value?.statut || '')
  }
})

const currentStep = computed(() => {
  if (!item.value) return 0
  if (item.value.statut === 'VALIDEE') return 5
  const s = sourceStatut.value
  if (s === 'PAYEE') return 5
  if (s === 'TERMINEE') return 4
  if (s === 'EN_COURS') return 3
  if (s === 'ACCEPTEE') return 1
  if (s === 'EN_ATTENTE') return 0
  // Contrôle créé après fin → Terminée par défaut
  if (item.value.prestation?.completedAt || item.value.typeSource) return 4
  return 0
})

const steps = computed(() => {
  const c = item.value
  if (!c) return STEPS.map((label) => ({ label, date: '' }))
  const p = c.prestation
  const ed = c.entrepriseDemande
  const dates = [
    p?.createdAt || ed?.createdAt || c.createdAt,
    p?.acceptedAt || null,
    null,
    p?.startedAt || (ed?.statut === 'EN_COURS' || ed?.statut === 'TERMINEE' ? ed.updatedAt : null),
    p?.completedAt || (ed?.statut === 'TERMINEE' ? ed.updatedAt : null),
    c.statut === 'VALIDEE' || c.statut === 'ANOMALIE' ? c.clotureAt : null,
  ]
  return STEPS.map((label, i) => ({
    label,
    date: i <= currentStep.value ? formatSuperviseurDateShort(dates[i]) : '',
  }))
})

const edlOpen = computed(
  () => item.value?.statut === 'A_VERIFIER' || item.value?.statut === 'EN_VISITE',
)

const edlBadgeLabel = computed(() => {
  const c = item.value
  if (!c) return ''
  if (c.statut === 'VALIDEE') return 'Validé'
  if (c.statut === 'ANOMALIE') return 'Anomalie'
  if (c.rapport && (c.rapport as { st?: string }).st === 'draft') return 'Brouillon'
  if (c.statut === 'EN_VISITE') return 'En cours'
  return 'À faire'
})

const edlBadgeClass = computed(() => {
  const c = item.value
  if (!c) return 'bg-white/15 text-white'
  if (c.statut === 'VALIDEE') return 'bg-[#E3F6EA] text-[#1E7A4A]'
  if (c.statut === 'ANOMALIE') return 'bg-[#FDE8E8] text-[#B42318]'
  if (c.rapport && (c.rapport as { st?: string }).st === 'draft') {
    return 'bg-[#E1E7FF] text-[#2149C4]'
  }
  if (c.statut === 'EN_VISITE') return 'bg-[#E1E7FF] text-[#2149C4]'
  return 'bg-[#FFF3CC] text-[#8A5A00]'
})

const edlHint = computed(() => {
  const c = item.value
  if (!c) return ''
  if (c.statut === 'VALIDEE') {
    return `Validé le ${formatSuperviseurDate(c.clotureAt)}. Le rapport de contrôle est disponible.`
  }
  if (c.statut === 'ANOMALIE') {
    return `Anomalie signalée le ${formatSuperviseurDate(c.clotureAt)}.`
  }
  if (c.rapport && (c.rapport as { st?: string }).st === 'draft') {
    return 'Brouillon enregistré. Complétez puis validez pour générer le rapport.'
  }
  if (c.statut === 'EN_VISITE') {
    return 'Visite en cours. Remplissez l’état des lieux : constat, observations et photos.'
  }
  return 'Réalisez l’état des lieux avant clôture : constat, observations et photos.'
})

const prestataire = computed(() => (item.value ? controlePrestataire(item.value) : null))

const historique = computed(() => item.value?.historiqueSite || [])

const clientRows = computed(() => {
  const c = item.value
  if (!c) return []
  if (c.entrepriseDemande) {
    const ed = c.entrepriseDemande
    const contact = [ed.contactNom, ed.contactFonction].filter(Boolean).join(' · ')
    return [
      { label: 'Entreprise', value: ed.entrepriseNom },
      { label: 'Contact', value: contact },
      { label: 'Téléphone', value: ed.entrepriseTelephone },
      { label: 'E-mail', value: ed.entrepriseEmail },
    ]
  }
  const p = c.prestation
  return [
    { label: 'Client', value: p?.clientNom },
    { label: 'Contact', value: p?.clientNom },
    { label: 'Téléphone', value: p?.clientTelephone },
    { label: 'E-mail', value: p?.clientEmail },
  ]
})

const lieuRows = computed(() => {
  const c = item.value
  if (!c) return []
  if (c.entrepriseDemande) {
    const ed = c.entrepriseDemande
    return [
      { label: 'Site', value: ed.siteNom },
      {
        label: 'Adresse',
        value: [ed.siteAdresse, ed.siteVille].filter(Boolean).join(', '),
      },
      { label: 'Contact sur place', value: ed.siteContact },
      { label: 'Téléphone', value: ed.siteTelephone },
    ]
  }
  const p = c.prestation
  return [
    { label: 'Site', value: p?.ville || 'Intervention' },
    {
      label: 'Adresse',
      value: [p?.adresse, p?.ville].filter(Boolean).join(', '),
    },
    { label: 'Contact sur place', value: p?.clientNom },
    { label: 'Téléphone', value: p?.clientTelephone },
  ]
})

const prestationRows = computed(() => {
  const c = item.value
  if (!c) return []
  const options =
    c.prestation?.options?.join(', ') ||
    c.entrepriseDemande?.options?.join(', ') ||
    ''
  const instructions =
    c.prestation?.noteParticulier ||
    c.prestation?.description ||
    c.entrepriseDemande?.description ||
    ''
  const created =
    c.prestation?.createdAt || c.entrepriseDemande?.createdAt || c.createdAt
  return [
    { label: 'Nature', value: controleService(c) },
    { label: 'Options', value: options },
    { label: 'Date souhaitée', value: 'Dès que possible' },
    { label: 'Instructions', value: instructions },
    { label: 'Créée le', value: formatSuperviseurDate(created) },
  ]
})

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('')
}

function goEdl() {
  if (item.value?.statut === 'VALIDEE') {
    return navigateTo(`/espace-superviseur/etats-des-lieux/${id.value}/rapport`)
  }
  return navigateTo(`/espace-superviseur/etats-des-lieux/${id.value}`)
}

async function load(opts?: { silent?: boolean }) {
  if (!opts?.silent) loading.value = true
  errorMsg.value = ''
  try {
    item.value = await fetchSuperviseurApi<SuperviseurControle>(
      `/superviseur/controles/${id.value}`,
    )
  } catch (e) {
    errorMsg.value = e instanceof Error ? e.message : 'Contrôle introuvable'
  } finally {
    loading.value = false
  }
}

async function anomalie() {
  const note = window.prompt('Décrivez l’anomalie :')
  if (!note?.trim()) return
  busy.value = true
  actionErr.value = ''
  try {
    await fetchSuperviseurApi(`/superviseur/controles/${id.value}/anomalie`, {
      method: 'PATCH',
      body: { note: note.trim() },
    })
    actionMsg.value = 'Anomalie signalée.'
    await load({ silent: true })
    await loadDashboard(true)
  } catch (e) {
    actionErr.value = e instanceof Error ? e.message : 'Action impossible'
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

useSeoMeta({ title: 'Détail demande — Mille Services' })
</script>
