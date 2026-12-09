<template>
  <div class="space-y-5">
    <div>
      <span
        class="inline-flex items-center gap-2 rounded-full border border-[#DDE3FF] bg-white px-3.5 py-[7px] text-[12px] font-semibold text-[#3448C5]"
      >
        <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
        Administration
      </span>
      <h1 class="mt-2.5 text-[28px] font-bold leading-tight text-[#020B51] sm:text-[32px]">
        <span class="rounded-[14px] bg-[#FFC000] px-[0.22em]">Paramétrages</span>
      </h1>
      <p class="mt-2 text-sm text-[#5B6180]">
        Versions minimales et messages de mise à jour de l’application mobile.
      </p>
    </div>

    <AdminParametragesTabs />

    <div
      v-if="errorMsg"
      class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
    >
      {{ errorMsg }}
    </div>
    <div
      v-if="successMsg"
      class="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
    >
      {{ successMsg }}
    </div>

    <div v-if="loading" class="py-16 text-center text-[#8B8EA3]">Chargement…</div>

    <div v-else class="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_340px]">
      <div class="space-y-4">
        <section
          v-for="row in policies"
          :key="row.platform"
          class="overflow-hidden rounded-[28px] border border-[#E8EBF5] bg-white"
        >
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF0F6] px-5 py-4">
            <div class="flex items-center gap-3">
              <span
                class="inline-flex h-11 min-w-11 items-center justify-center rounded-[14px] px-2.5 text-[12px] font-bold"
                :class="row.platform === 'IOS'
                  ? 'bg-[#EEF2FF] text-[#2149C4]'
                  : 'bg-[#E7F7EE] text-[#127A45]'"
              >
                {{ row.platform === 'IOS' ? 'iOS' : 'And' }}
              </span>
              <div>
                <b class="block text-base text-[#020B51]">
                  {{ row.platform === 'IOS' ? 'iOS' : 'Android' }}
                </b>
                <span class="text-[12px] text-[#5B6180]">
                  {{ row.enabled ? 'Contrôle des versions actif' : 'Contrôle désactivé' }}
                </span>
              </div>
            </div>

            <button
              type="button"
              class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-semibold transition"
              :class="row.enabled
                ? 'bg-[#E7F7EE] text-[#127A45]'
                : 'bg-[#EEF0F4] text-[#5B6180]'"
              @click="row.enabled = !row.enabled"
            >
              <i
                class="h-2 w-2 rounded-full"
                :class="row.enabled ? 'bg-[#22A35A]' : 'bg-[#8B8EA3]'"
                aria-hidden="true"
              />
              {{ row.enabled ? 'Actif' : 'Inactif' }}
            </button>
          </div>

          <div class="grid gap-3 p-5 sm:grid-cols-2">
            <label class="block text-[12px] font-semibold text-[#8B8EA3]">
              Version minimale (force update)
              <input
                v-model="row.minVersion"
                type="text"
                class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] bg-white px-3.5 text-sm font-medium text-[#020B51] outline-none focus:border-[#020B51]"
                placeholder="1.0.0"
              >
            </label>
            <label class="block text-[12px] font-semibold text-[#8B8EA3]">
              Dernière version (soft update)
              <input
                v-model="row.latestVersion"
                type="text"
                class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] bg-white px-3.5 text-sm font-medium text-[#020B51] outline-none focus:border-[#020B51]"
                placeholder="1.2.0"
              >
            </label>
            <label class="block text-[12px] font-semibold text-[#8B8EA3] sm:col-span-2">
              Message force update
              <textarea
                v-model="row.forceMessage"
                rows="2"
                class="mt-1.5 w-full rounded-[14px] border border-[#E2E5EF] bg-white px-3.5 py-2.5 text-sm font-medium text-[#020B51] outline-none focus:border-[#020B51]"
                placeholder="Une nouvelle version est requise pour continuer."
              />
            </label>
            <label class="block text-[12px] font-semibold text-[#8B8EA3] sm:col-span-2">
              Message soft update
              <textarea
                v-model="row.softMessage"
                rows="2"
                class="mt-1.5 w-full rounded-[14px] border border-[#E2E5EF] bg-white px-3.5 py-2.5 text-sm font-medium text-[#020B51] outline-none focus:border-[#020B51]"
                placeholder="Une nouvelle version est disponible."
              />
            </label>
          </div>

          <div class="flex justify-end border-t border-[#EEF0F6] px-5 py-4">
            <button
              type="button"
              class="inline-flex h-11 items-center rounded-full bg-[#020B51] px-5 text-sm font-semibold text-white transition hover:bg-[#2F6BFF] disabled:opacity-50"
              :disabled="savingPlatform === row.platform"
              @click="save(row)"
            >
              {{ savingPlatform === row.platform ? 'Enregistrement…' : 'Enregistrer' }}
            </button>
          </div>
        </section>
      </div>

      <aside class="self-start rounded-[28px] bg-[#020B51] p-5 text-white">
        <b class="text-base">Comment ça marche</b>
        <p class="mt-1 text-[12px] leading-relaxed text-[#C9CFF0]">
          Ces règles sont lues par l’app mobile au démarrage.
        </p>
        <ul class="mt-4 space-y-3 text-[13px] leading-relaxed">
          <li class="rounded-2xl bg-white/10 px-3.5 py-3">
            <span class="block font-semibold text-[#FFC000]">Version minimale</span>
            <span class="mt-1 block text-[#C9CFF0]">
              Mise à jour obligatoire : l’utilisateur ne peut pas continuer sans mettre à jour.
            </span>
          </li>
          <li class="rounded-2xl bg-white/10 px-3.5 py-3">
            <span class="block font-semibold text-[#FFC000]">Dernière version</span>
            <span class="mt-1 block text-[#C9CFF0]">
              Mise à jour recommandée : un message soft invite à mettre à jour, sans bloquer.
            </span>
          </li>
          <li class="rounded-2xl bg-white/10 px-3.5 py-3">
            <span class="block font-semibold text-[#FFC000]">Inactif</span>
            <span class="mt-1 block text-[#C9CFF0]">
              Désactive le contrôle pour la plateforme concernée.
            </span>
          </li>
        </ul>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Paramétrages — Versions app' })

type Policy = {
  id: string
  platform: 'IOS' | 'ANDROID'
  minVersion: string
  latestVersion: string
  forceMessage: string | null
  softMessage: string | null
  enabled: boolean
}

const { fetchAdminApi } = useAdminFetch()

const loading = ref(true)
const errorMsg = ref('')
const successMsg = ref('')
const savingPlatform = ref<string | null>(null)
const policies = ref<Policy[]>([])

onMounted(load)

function unwrapPolicies(payload: unknown): Policy[] {
  if (Array.isArray(payload)) return payload as Policy[]
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>
    if (Array.isArray(record.data)) return record.data as Policy[]
    if (
      record.data
      && typeof record.data === 'object'
      && !Array.isArray(record.data)
      && Array.isArray((record.data as Record<string, unknown>).items)
    ) {
      return (record.data as { items: Policy[] }).items
    }
  }
  return []
}

async function load() {
  loading.value = true
  errorMsg.value = ''
  try {
    const payload = await fetchAdminApi<unknown>('/admin/app-versions')
    const rows = unwrapPolicies(payload)
    policies.value = rows.map((row) => ({
      id: row.id,
      platform: row.platform,
      minVersion: row.minVersion,
      latestVersion: row.latestVersion,
      forceMessage: row.forceMessage ?? '',
      softMessage: row.softMessage ?? '',
      enabled: Boolean(row.enabled),
    }))
  } catch (error) {
    errorMsg.value = extractApiMessage(error, 'Impossible de charger les versions.')
  } finally {
    loading.value = false
  }
}

async function save(row: Policy) {
  savingPlatform.value = row.platform
  errorMsg.value = ''
  successMsg.value = ''
  try {
    await fetchAdminApi(
      `/admin/app-versions/${row.platform}`,
      {
        body: {
          minVersion: row.minVersion.trim(),
          latestVersion: row.latestVersion.trim(),
          forceMessage: String(row.forceMessage ?? '').trim() || null,
          softMessage: String(row.softMessage ?? '').trim() || null,
          enabled: Boolean(row.enabled),
        },
      },
      'PATCH',
    )
    successMsg.value = `Politique ${row.platform === 'IOS' ? 'iOS' : 'Android'} enregistrée.`
    await load()
  } catch (error) {
    errorMsg.value = extractApiMessage(error, 'Enregistrement impossible.')
  } finally {
    savingPlatform.value = null
  }
}

function extractApiMessage(error: unknown, fallback: string) {
  const value = error as { data?: { message?: string | string[] } }
  const message = value.data?.message
  if (typeof message === 'string' && message.trim()) return message
  if (Array.isArray(message) && message[0]) return String(message[0])
  return fallback
}
</script>
