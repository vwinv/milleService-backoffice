<template>
  <div class="min-h-screen bg-[#F5F6FA] text-[#020B51]" style="font-family:Poppins,system-ui,sans-serif">
    <!-- Barre haute comme le prototype -->
    <header
      class="sticky top-0 z-30 flex h-[62px] items-center justify-between border-b border-[#E4E6F0] bg-white/92 px-6 backdrop-blur-[12px]"
    >
      <div class="flex items-center gap-3">
        <img
          src="/images/logo/mille-services-logo-bleu.png"
          alt="1000 Services"
          class="h-[30px] w-auto object-contain"
        >
        <span class="text-[13px] font-semibold text-[#5B6180]">Espace entreprise</span>
      </div>
      <NuxtLink
        v-if="canCreateDemandes"
        :to="`${base}/nouvelle`"
        class="inline-flex h-10 items-center gap-2 rounded-full bg-[#020B51] px-4 text-[13px] font-semibold text-white"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path stroke-linecap="round" d="M12 5v14M5 12h14"/></svg>
        Nouvelle demande
      </NuxtLink>
      <NuxtLink
        v-else
        :to="`${base}/facturation`"
        class="inline-flex h-10 items-center gap-2 rounded-full bg-[#B42318] px-4 text-[13px] font-semibold text-white"
      >
        Payer l’abonnement
      </NuxtLink>
    </header>

    <div
      v-if="showBillingBanner && billingBannerMessage"
      class="border-b border-[#F5C2C0] bg-[#FDE8E8] px-5 py-3 text-center text-[13px] font-semibold leading-snug text-[#B42318] sm:px-[26px]"
    >
      <span>{{ billingBannerMessage }}</span>
      <NuxtLink
        :to="`${base}/facturation`"
        class="ml-2 inline-flex text-[#B42318] underline underline-offset-2"
      >
        Voir la facturation →
      </NuxtLink>
    </div>

    <div
      v-if="showPasswordHint"
      class="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 border-b border-[#FFE8A3] bg-[#FFF8E1] px-5 py-3 text-center text-[13px] font-semibold leading-snug text-[#8A5A00] sm:px-[26px]"
    >
      <span>Changer votre mot de passe pour plus de sécurité.</span>
      <NuxtLink
        :to="`${base}/compte`"
        class="underline underline-offset-2"
      >
        Modifier →
      </NuxtLink>
      <button
        type="button"
        class="rounded-full border border-[#E0C46A] bg-white/70 px-3 py-1 text-[11px] font-bold text-[#8A5A00]"
        @click="dismissPasswordHint"
      >
        Fermer
      </button>
    </div>

    <div
      class="relative grid gap-[22px] px-5 pb-10 pt-5 lg:grid-cols-[270px_1fr] lg:px-[26px] lg:pl-5"
      style="min-height:calc(100vh - 62px)"
    >
      <aside
        class="flex flex-col gap-1 overflow-auto rounded-[30px] border border-[#E8EBF5] bg-white px-3.5 pb-3.5 pt-5 lg:sticky lg:top-[82px] lg:h-[calc(100vh-102px)]"
      >
        <img
          src="/images/logo/mille-services-logo-bleu.png"
          alt="1000 Services"
          class="ml-2.5 h-[38px] w-auto self-start object-contain"
        >
        <span
          class="mb-[18px] ml-2 mt-2.5 inline-flex w-fit items-center gap-2 rounded-full border border-[#DDE3FF] bg-white px-3.5 py-[7px] text-[11px] font-semibold text-[#3448C5]"
        >
          <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
          Espace entreprise
        </span>

        <template v-for="item in nav" :key="item.to">
          <div
            v-if="item.disabled"
            class="flex h-12 w-full cursor-not-allowed items-center gap-3 rounded-full bg-[#F0F1F5] px-4 text-left text-sm font-medium text-[#9AA0B5]"
            title="Payez votre abonnement pour créer une demande"
            aria-disabled="true"
          >
            <span
              class="inline-flex h-[19px] w-[19px] shrink-0 items-center justify-center opacity-40"
              v-html="item.icon"
            />
            <span class="flex-1">{{ item.label }}</span>
            <span class="text-[10px] font-bold uppercase tracking-wide text-[#B0B5C9]">
              Verrouillé
            </span>
          </div>
          <NuxtLink
            v-else
            :to="item.to"
            class="flex h-12 w-full items-center gap-3 rounded-full px-4 text-left text-sm transition-colors duration-150"
            :class="item.active
              ? 'bg-[#020B51] font-semibold text-white'
              : 'font-medium text-[#020B51] hover:bg-[#F3F5FC]'"
          >
            <span class="inline-flex h-[19px] w-[19px] shrink-0 items-center justify-center" v-html="item.icon" />
            <span class="flex-1">{{ item.label }}</span>
            <span
              v-if="item.badge"
              class="inline-flex min-h-6 min-w-6 items-center justify-center rounded-full bg-[#FFC000] px-[7px] text-[11px] font-bold text-[#020B51]"
            >
              {{ item.badge }}
            </span>
          </NuxtLink>
        </template>

        <span class="flex-1" />

        <div class="rounded-[22px] bg-[#020B51] p-4 text-white">
          <span class="text-[11px] text-[#C9CFF0]">Votre offre</span>
          <b class="mt-0.5 block text-[15px] leading-snug">{{ offerLabel }}</b>
          <span class="mt-1.5 block text-[11px] text-[#C9CFF0]">
            Prestations ce mois : {{ quotaUsed }} / {{ quotaMax == null ? '∞' : quotaMax }}
          </span>
          <span class="mt-3 block h-[10px] overflow-hidden rounded-[5px] bg-white/15">
            <span
              class="block h-full rounded-[5px] transition-all"
              :class="quotaBarClass"
              :style="{ width: `${quotaPct}%` }"
            />
          </span>
          <NuxtLink
            :to="`${base}/compte`"
            class="mt-1.5 inline-block text-xs font-semibold text-[#FFC000]"
          >
            Gérer mon abonnement →
          </NuxtLink>
        </div>

        <div class="mt-2.5 flex items-center gap-2.5 rounded-[20px] bg-[#F5F6FA] p-2.5">
          <span
            class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-[#020B51]"
            style="background:#FFE08A"
          >
            {{ initials }}
          </span>
          <span class="min-w-0 flex-1">
            <b class="block truncate text-[13px]">{{ entrepriseNom }}</b>
            <span class="block truncate text-[11px] text-[#5B6180]">{{ representant }}</span>
          </span>
          <button
            type="button"
            class="inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-white text-[#5B6180]"
            aria-label="Se déconnecter"
            @click="$emit('logout')"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
            </svg>
          </button>
        </div>
      </aside>

      <main class="min-w-0 pt-1.5">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    slug: string
    active: 'dash' | 'demandes' | 'nouvelle' | 'facturation' | 'sites' | 'compte'
    entrepriseNom?: string
    representant?: string
    offerName?: string
    quotaUsed?: number
    quotaMax?: number | null
    badgeDemandes?: number
    badgeFactures?: number
    showBillingBanner?: boolean
    billingBannerMessage?: string
    billingBannerTone?: 'warning' | 'danger' | null
    servicesSuspended?: boolean
    paymentRequired?: boolean
    canCreateDemandes?: boolean
    userId?: string
  }>(),
  {
    entrepriseNom: 'Entreprise',
    representant: '',
    offerName: '',
    quotaUsed: 0,
    quotaMax: null,
    badgeDemandes: 0,
    badgeFactures: 0,
    showBillingBanner: false,
    billingBannerMessage: '',
    billingBannerTone: 'danger',
    servicesSuspended: false,
    paymentRequired: false,
    canCreateDemandes: true,
    userId: '',
  },
)

defineEmits<{ logout: [] }>()

const showPasswordHint = ref(false)

function passwordHintKey() {
  return `ms_entreprise_pwd_hint_dismissed_${props.userId || props.slug || 'anon'}`
}

function syncPasswordHint() {
  if (!import.meta.client) {
    showPasswordHint.value = false
    return
  }
  showPasswordHint.value = localStorage.getItem(passwordHintKey()) !== '1'
}

function dismissPasswordHint() {
  if (import.meta.client) localStorage.setItem(passwordHintKey(), '1')
  showPasswordHint.value = false
}

watch(
  () => [props.userId, props.slug],
  () => syncPasswordHint(),
  { immediate: true },
)

useHead({
  link: [
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap',
    },
  ],
})

const base = computed(() => `/espace-entreprise/${props.slug}`)

const offerLabel = computed(() =>
  props.offerName
    ? props.offerName.startsWith('Offre')
      ? props.offerName
      : `Offre ${props.offerName}`
    : 'Votre offre',
)

const quotaPct = computed(() => {
  if (props.quotaMax == null) return 100
  if (props.quotaMax <= 0) return 0
  return Math.min(100, Math.round((props.quotaUsed / props.quotaMax) * 100))
})

const quotaBarClass = computed(() => {
  if (props.quotaMax == null) return 'bg-[#1E9E63]'
  if (props.quotaUsed >= props.quotaMax) return 'bg-[#E5484D]'
  if (quotaPct.value >= 75) return 'bg-[#FFC000]'
  return 'bg-[#4A7DF2]'
})

const initials = computed(() => {
  const parts = props.entrepriseNom.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return (parts[0] || 'E').slice(0, 2).toUpperCase()
})

const icons = {
  home: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1v-9.5z"/></svg>`,
  list: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
  wallet: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20M16 14h2"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 21s7-5.2 7-11a7 7 0 10-14 0c0 5.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>`,
  users: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>`,
}

const nav = computed(() => [
  { to: base.value, label: 'Tableau de bord', icon: icons.home, active: props.active === 'dash', badge: 0, disabled: false },
  {
    to: `${base.value}/demandes`,
    label: 'Mes demandes',
    icon: icons.list,
    active: props.active === 'demandes',
    badge: props.badgeDemandes || 0,
    disabled: false,
  },
  {
    to: `${base.value}/nouvelle`,
    label: 'Nouvelle demande',
    icon: icons.plus,
    active: props.active === 'nouvelle',
    badge: 0,
    disabled: !props.canCreateDemandes || props.paymentRequired || props.servicesSuspended,
  },
  {
    to: `${base.value}/facturation`,
    label: 'Facturation',
    icon: icons.wallet,
    active: props.active === 'facturation',
    badge: props.badgeFactures || 0,
    disabled: false,
  },
  { to: `${base.value}/sites`, label: 'Mes sites', icon: icons.pin, active: props.active === 'sites', badge: 0, disabled: false },
  { to: `${base.value}/compte`, label: 'Mon compte', icon: icons.users, active: props.active === 'compte', badge: 0, disabled: false },
])
</script>
