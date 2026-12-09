<template>
  <div
    class="min-h-screen bg-[#F5F6FA] text-[#020B51]"
    style="font-family: Poppins, system-ui, sans-serif"
  >
    <header
      class="sticky top-0 z-30 flex h-[62px] items-center justify-between border-b border-[#E4E6F0] bg-white/92 px-5 backdrop-blur-[12px] sm:px-6"
    >
      <div class="flex items-center gap-3">
        <img
          src="/images/logo/mille-services-logo-bleu.png"
          alt="1000 Services"
          class="h-[30px] w-auto object-contain"
        >
        <span class="text-[13px] font-semibold text-[#5B6180]">Espace superviseur</span>
      </div>
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 text-left transition disabled:opacity-60"
          :class="
            disponible
              ? 'border border-[#C8E6D4] bg-[#F4FBF7]'
              : 'border border-[#E2E5EF] bg-[#F3F5FC]'
          "
          :disabled="disponibiliteBusy"
          :aria-pressed="disponible"
          :title="disponible ? 'Mettre en pause' : 'Reprendre l’activité'"
          @click="$emit('toggleDisponibilite')"
        >
          <span class="relative inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center">
            <span
              v-if="disponible"
              class="absolute inset-0 rounded-full bg-[#22C55E]/35 animate-superviseur-pulse"
              aria-hidden="true"
            />
            <span
              class="relative h-2.5 w-2.5 rounded-full"
              :class="disponible ? 'bg-[#22C55E] ring-2 ring-[#22C55E]/35' : 'bg-[#9AA3B8]'"
              aria-hidden="true"
            />
          </span>
          <span class="leading-tight">
            <span
              class="block text-[12px] font-bold"
              :class="disponible ? 'text-[#127A45]' : 'text-[#020B51]'"
            >
              {{ disponible ? 'Activité en direct' : 'Activité en pause' }}
            </span>
            <span class="block text-[11px] font-medium text-[#5B6180]">
              {{
                disponibiliteBusy
                  ? 'Mise à jour…'
                  : disponible
                    ? 'Cliquer pour mettre en pause'
                    : 'Cliquer pour reprendre'
              }}
            </span>
          </span>
        </button>
        <NuxtLink
          to="/espace-superviseur/notifications"
          class="relative inline-flex h-10 items-center gap-2 rounded-full border border-[#E2E5EF] bg-white px-4 text-[13px] font-semibold text-[#020B51]"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0a3 3 0 1 1-6 0" />
          </svg>
          Notifications
          <span
            v-if="badgeNotifications"
            class="inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[#FFC000] px-1.5 text-[11px] font-bold text-[#020B51]"
          >
            {{ badgeNotifications }}
          </span>
        </NuxtLink>
      </div>
    </header>

    <div
      class="relative grid gap-[22px] px-4 pb-10 pt-5 sm:px-5 lg:grid-cols-[270px_1fr] lg:px-[26px] lg:pl-5"
      style="min-height: calc(100vh - 62px)"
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
          class="mb-2.5 ml-2 mt-2.5 inline-flex w-fit items-center gap-2 rounded-full border border-[#DDE3FF] bg-white px-3.5 py-[7px] text-[11px] font-semibold text-[#3448C5]"
        >
          <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
          Espace superviseur
        </span>

        <button
          type="button"
          class="mb-3.5 flex w-full items-center gap-2.5 rounded-2xl px-3 py-2.5 text-left transition disabled:opacity-60"
          :class="
            disponible
              ? 'bg-[#E3F6EA]'
              : 'bg-[#F1F2F8]'
          "
          :disabled="disponibiliteBusy"
          :aria-pressed="disponible"
          @click="$emit('toggleDisponibilite')"
        >
          <span class="relative inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center">
            <span
              v-if="disponible"
              class="absolute inset-0 rounded-full bg-[#22C55E]/35 animate-superviseur-pulse"
              aria-hidden="true"
            />
            <span
              class="relative h-2.5 w-2.5 rounded-full"
              :class="disponible ? 'bg-[#22C55E] ring-2 ring-[#22C55E]/35' : 'bg-[#9AA3B8]'"
              aria-hidden="true"
            />
          </span>
          <span class="min-w-0 flex-1 leading-tight">
            <span
              class="block text-[12px] font-bold"
              :class="disponible ? 'text-[#1E7A4A]' : 'text-[#020B51]'"
            >
              {{ disponible ? 'Activité en direct' : 'Activité en pause' }}
            </span>
            <span class="block text-[11px] font-medium text-[#5B6180]">
              {{
                disponibiliteBusy
                  ? 'Mise à jour…'
                  : disponible
                    ? 'Cliquer pour mettre en pause'
                    : 'Cliquer pour reprendre'
              }}
            </span>
          </span>
        </button>

        <NuxtLink
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          class="flex h-12 w-full items-center gap-3 rounded-full px-4 text-left text-sm transition-colors duration-150"
          :class="
            item.active
              ? 'bg-[#020B51] font-semibold text-white'
              : 'font-medium text-[#020B51] hover:bg-[#F3F5FC]'
          "
        >
          <span
            class="inline-flex h-[19px] w-[19px] shrink-0 items-center justify-center"
            v-html="item.icon"
          />
          <span class="flex-1">{{ item.label }}</span>
          <span
            v-if="item.badge"
            class="inline-flex min-h-6 min-w-6 items-center justify-center rounded-full bg-[#FFC000] px-[7px] text-[11px] font-bold text-[#020B51]"
          >
            {{ item.badge }}
          </span>
        </NuxtLink>

        <span class="flex-1" />

        <div class="mt-2.5 flex items-center gap-2.5 rounded-[20px] bg-[#F5F6FA] p-2.5">
          <span
            class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-[#020B51]"
            style="background: #ffe08a"
          >
            {{ initials }}
          </span>
          <span class="min-w-0 flex-1">
            <b class="block truncate text-[13px]">{{ displayName }}</b>
            <span class="block truncate text-[11px] text-[#5B6180]">{{ roleLabel }}</span>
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
    active: 'dash' | 'notifications' | 'etats' | 'compte'
    displayName?: string
    zoneLabel?: string
    badgeNotifications?: number
    badgeEtats?: number
    disponible?: boolean
    disponibiliteBusy?: boolean
  }>(),
  {
    displayName: 'Superviseur',
    zoneLabel: '',
    badgeNotifications: 0,
    badgeEtats: 0,
    disponible: true,
    disponibiliteBusy: false,
  },
)

defineEmits<{ logout: []; toggleDisponibilite: [] }>()

const initials = computed(() => {
  const parts = props.displayName.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'S'
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('')
})

const roleLabel = computed(() =>
  props.zoneLabel ? `Superviseur · ${props.zoneLabel}` : 'Superviseur',
)

const icons = {
  home: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z"/></svg>`,
  bell: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0a3 3 0 1 1-6 0"/></svg>`,
  clip: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2m-6 9 2 2 4-4"/></svg>`,
  user: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M20 21a8 8 0 1 0-16 0M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/></svg>`,
}

const nav = computed(() => [
  {
    to: '/espace-superviseur',
    label: 'Tableau de bord',
    icon: icons.home,
    active: props.active === 'dash',
  },
  {
    to: '/espace-superviseur/notifications',
    label: 'Notifications',
    icon: icons.bell,
    active: props.active === 'notifications',
    badge: props.badgeNotifications || undefined,
  },
  {
    to: '/espace-superviseur/etats-des-lieux',
    label: 'États des lieux',
    icon: icons.clip,
    active: props.active === 'etats',
    badge: props.badgeEtats || undefined,
  },
  {
    to: '/espace-superviseur/compte',
    label: 'Mon compte',
    icon: icons.user,
    active: props.active === 'compte',
  },
])
</script>

<style scoped>
@keyframes superviseur-pulse {
  0% {
    transform: scale(1);
    opacity: 0.75;
  }
  70% {
    transform: scale(2.2);
    opacity: 0;
  }
  100% {
    transform: scale(2.2);
    opacity: 0;
  }
}
.animate-superviseur-pulse {
  animation: superviseur-pulse 1.6s ease-out infinite;
}
</style>
