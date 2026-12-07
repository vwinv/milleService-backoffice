<template>
  <EspaceEntrepriseLoader
    v-if="!espace"
    title="Chargement du compte…"
    subtitle="Récupération des informations"
  />
  <template v-else>
    <div class="mb-6">
      <span class="inline-flex items-center gap-2 rounded-full border border-[#DDE3FF] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#3448C5]">
        <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" />
        Mon entreprise
      </span>
      <h1 class="mt-2.5 text-[clamp(1.6rem,2.5vw,2rem)] font-bold text-[#020B51]">
        Mon <span class="rounded-[14px] bg-[#4A7DF2] px-[0.22em] text-white">compte</span>
      </h1>
    </div>

    <div class="grid gap-3.5 lg:grid-cols-[1.4fr_1fr]">
      <section class="rounded-[28px] border border-[#E8EBF5] bg-white p-6">
        <b class="text-[17px]">Informations de l’entreprise</b>
        <dl class="mt-4 space-y-3 text-sm">
          <div class="flex justify-between gap-3 border-b border-[#F1F2F7] pb-3">
            <dt class="text-[#5B6180]">Nom</dt>
            <dd class="font-semibold">{{ espace?.nom || '—' }}</dd>
          </div>
          <div class="flex justify-between gap-3 border-b border-[#F1F2F7] pb-3">
            <dt class="text-[#5B6180]">Représentant</dt>
            <dd class="font-semibold">{{ espace?.representant || '—' }}</dd>
          </div>
          <div class="flex justify-between gap-3 border-b border-[#F1F2F7] pb-3">
            <dt class="text-[#5B6180]">Fonction</dt>
            <dd class="font-semibold">{{ espace?.fonction || '—' }}</dd>
          </div>
          <div class="flex justify-between gap-3 border-b border-[#F1F2F7] pb-3">
            <dt class="text-[#5B6180]">E-mail</dt>
            <dd class="font-semibold">{{ espace?.emailContact || sessionUser?.email || '—' }}</dd>
          </div>
          <div class="flex justify-between gap-3">
            <dt class="text-[#5B6180]">Téléphone</dt>
            <dd class="font-semibold">{{ espace?.telephone || '—' }}</dd>
          </div>
        </dl>
      </section>

      <section class="rounded-[28px] bg-[#020B51] p-6 text-white">
        <b class="text-xl">{{ espace?.nom }}</b>
        <p class="mt-1 text-sm text-[#C9CFF0]">
          {{ espace?.representant }}
          <template v-if="espace?.fonction"> · {{ espace.fonction }}</template>
        </p>
        <div class="mt-5 rounded-[18px] bg-white/10 p-4">
          <span class="text-xs text-[#C9CFF0]">Votre offre</span>
          <b class="mt-1 block text-lg">{{ espace?.offre?.name || '—' }}</b>
          <p class="mt-1 text-xs text-[#C9CFF0]">
            {{ espace?.offre?.priceLabel }}
            <span v-if="espace?.offre?.price != null"> F HT / mois</span>
          </p>
        </div>
        <button
          type="button"
          class="mt-5 inline-flex h-11 w-full items-center justify-center rounded-full border border-white/25 bg-white/10 text-sm font-semibold"
          @click="logout(slug)"
        >
          Se déconnecter
        </button>
      </section>
    </div>

    <section class="mt-3.5 rounded-[28px] border border-[#E8EBF5] bg-white p-6">
      <b class="text-[17px]">Changer mon mot de passe</b>
      <p class="mt-1 text-sm text-[#5B6180]">
        Pour plus de sécurité, utilisez un mot de passe unique d’au moins 8 caractères.
      </p>
      <form class="mt-5 grid max-w-xl gap-3 sm:grid-cols-2" @submit.prevent="changePassword">
        <label class="block sm:col-span-2">
          <span class="mb-1.5 block text-xs font-semibold text-[#8B8EA3]">Mot de passe actuel</span>
          <input
            v-model="pwd.current"
            type="password"
            autocomplete="current-password"
            class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]"
            required
          >
        </label>
        <label class="block">
          <span class="mb-1.5 block text-xs font-semibold text-[#8B8EA3]">Nouveau mot de passe</span>
          <input
            v-model="pwd.next"
            type="password"
            autocomplete="new-password"
            class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]"
            minlength="8"
            required
          >
        </label>
        <label class="block">
          <span class="mb-1.5 block text-xs font-semibold text-[#8B8EA3]">Confirmer</span>
          <input
            v-model="pwd.confirm"
            type="password"
            autocomplete="new-password"
            class="h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]"
            minlength="8"
            required
          >
        </label>
        <p v-if="pwdError" class="sm:col-span-2 text-sm font-medium text-red-600">{{ pwdError }}</p>
        <p v-if="pwdOk" class="sm:col-span-2 text-sm font-medium text-emerald-700">{{ pwdOk }}</p>
        <button
          type="submit"
          class="inline-flex h-11 items-center justify-center rounded-full bg-[#020B51] px-5 text-sm font-semibold text-white disabled:opacity-50 sm:col-span-2 sm:w-fit"
          :disabled="pwdBusy"
        >
          {{ pwdBusy ? 'Enregistrement…' : 'Mettre à jour le mot de passe' }}
        </button>
      </form>
    </section>
  </template>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'espace-entreprise',
  pageTransition: false,
  layoutTransition: false,
})

const route = useRoute()
const slug = computed(() => String(route.params.slug || ''))
const { espace, sessionUser, logout } = useEntrepriseEspace()
const { fetchEntreprisesApi } = useEntreprisesApi()
const token = computed(() => getEntrepriseAccessToken())

const pwd = reactive({ current: '', next: '', confirm: '' })
const pwdBusy = ref(false)
const pwdError = ref('')
const pwdOk = ref('')

async function changePassword() {
  pwdError.value = ''
  pwdOk.value = ''
  if (pwd.next.length < 8) {
    pwdError.value = 'Le nouveau mot de passe doit contenir au moins 8 caractères.'
    return
  }
  if (pwd.next !== pwd.confirm) {
    pwdError.value = 'La confirmation ne correspond pas.'
    return
  }
  pwdBusy.value = true
  try {
    await fetchEntreprisesApi('/entreprises/me/password', {
      method: 'PATCH',
      token: token.value,
      body: {
        currentPassword: pwd.current,
        newPassword: pwd.next,
      },
    })
    pwd.current = ''
    pwd.next = ''
    pwd.confirm = ''
    pwdOk.value = 'Mot de passe mis à jour.'
    if (import.meta.client && sessionUser.value?.id) {
      localStorage.setItem(`ms_entreprise_pwd_hint_dismissed_${sessionUser.value.id}`, '1')
    }
  } catch (e: unknown) {
    const err = e as { data?: { message?: string | string[] }; message?: string }
    const msg = err?.data?.message
    pwdError.value = Array.isArray(msg)
      ? msg.join(' ')
      : msg || err?.message || 'Impossible de mettre à jour le mot de passe.'
  } finally {
    pwdBusy.value = false
  }
}

useSeoMeta({ title: 'Mon compte — Espace entreprise' })
</script>
