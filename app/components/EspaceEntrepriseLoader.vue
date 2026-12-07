<template>
  <div
    class="flex flex-col items-center justify-center gap-3 py-16 text-center"
    :class="compact ? 'py-10' : 'min-h-[280px]'"
    role="status"
    aria-live="polite"
    aria-busy="true"
  >
    <span
      class="inline-block h-10 w-10 animate-spin rounded-full border-[3px] border-[#E6E9F4] border-t-[#020B51]"
      aria-hidden="true"
    />
    <b class="text-sm text-[#020B51]">{{ title }}</b>
    <span v-if="subtitle" class="text-[13px] text-[#5B6180]">{{ subtitle }}</span>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string
    subtitle?: string
    compact?: boolean
  }>(),
  {
    title: 'Chargement…',
    subtitle: 'Récupération des données en cours',
    compact: false,
  },
)
</script>
