<template>
  <Teleport to="body">
    <Transition name="sv-toast">
      <div
        v-if="notification"
        class="pointer-events-none fixed bottom-6 right-6 z-[95] w-[min(380px,calc(100vw-32px))]"
        role="status"
        aria-live="polite"
      >
        <div
          class="pointer-events-auto relative flex gap-3.5 rounded-[24px] bg-white p-4 shadow-[0_24px_60px_rgba(2,11,81,0.28)]"
        >
          <span
            class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EEF1FF] text-[#4A3F9A]"
            aria-hidden="true"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.364-6.364-1.414 1.414M7.05 16.95l-1.414 1.414m12.728 0-1.414-1.414M7.05 7.05 5.636 5.636M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z"
              />
            </svg>
          </span>

          <div class="min-w-0 flex-1 pr-6">
            <p class="flex items-center gap-1.5 text-[11px] font-semibold text-[#1E7A4A]">
              <span class="h-[7px] w-[7px] rounded-full bg-[#1E9E63]" aria-hidden="true" />
              En direct · {{ timeLabel }}
            </p>
            <p class="mt-1 text-[14px] font-bold leading-snug text-[#020B51]">
              {{ notification.title }}
            </p>
            <p
              v-if="notification.body"
              class="mt-0.5 truncate text-[13px] text-[#5B6180]"
            >
              {{ notification.body }}
            </p>

            <div class="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                class="inline-flex h-9 items-center rounded-full bg-[#020B51] px-4 text-[12px] font-semibold text-white"
                @click="$emit('voir')"
              >
                Voir la demande
              </button>
              <button
                type="button"
                class="inline-flex h-9 items-center rounded-full border border-[#E2E5EF] bg-white px-4 text-[12px] font-semibold text-[#020B51]"
                @click="$emit('plusTard')"
              >
                Plus tard
              </button>
            </div>
          </div>

          <button
            type="button"
            class="absolute right-3 top-3 inline-flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#F1F2F8] text-[#5B6180]"
            aria-label="Fermer"
            @click="$emit('fermer')"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
              <path stroke-linecap="round" d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import type { SuperviseurNotification } from '~/composables/useSuperviseurEspace'

const props = defineProps<{
  notification: SuperviseurNotification | null
}>()

defineEmits<{
  voir: []
  plusTard: []
  fermer: []
}>()

const timeLabel = computed(() => {
  const iso = props.notification?.createdAt
  const d = iso ? new Date(iso) : new Date()
  if (Number.isNaN(d.getTime())) {
    return new Date().toTimeString().slice(0, 5)
  }
  return d.toTimeString().slice(0, 5)
})
</script>

<style scoped>
.sv-toast-enter-active {
  animation: sv-toast-in 0.35s ease;
}
.sv-toast-leave-active {
  animation: sv-toast-out 0.22s ease forwards;
}
@keyframes sv-toast-in {
  from {
    opacity: 0;
    transform: translateY(16px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
@keyframes sv-toast-out {
  to {
    opacity: 0;
    transform: translateY(10px) scale(0.98);
  }
}
</style>
