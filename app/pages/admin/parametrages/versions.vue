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

    <section class="admin-table-card p-5 sm:p-6">
      <div class="mb-4">
        <h2 class="text-lg font-bold text-[#020B51]">Versions de l’application</h2>
        <p class="mt-1 text-sm text-[#5B6180]">
          Version minimale = mise à jour obligatoire. Dernière version = mise à jour recommandée.
        </p>
      </div>

      <div
        v-if="errorMsg"
        class="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
      >
        {{ errorMsg }}
      </div>
      <div
        v-if="successMsg"
        class="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
      >
        {{ successMsg }}
      </div>

      <div v-if="loading" class="py-10 text-center text-[#8B8EA3]">Chargement…</div>

      <div v-else class="grid gap-4 lg:grid-cols-2">
        <article
          v-for="row in policies"
          :key="row.platform"
          class="rounded-[22px] border border-[#E8EBF5] bg-[#F8F9FC] p-5"
        >
          <div class="mb-4 flex items-center justify-between gap-3">
            <h3 class="text-base font-bold text-[#020B51]">
              {{ row.platform === 'IOS' ? 'iOS' : 'Android' }}
            </h3>
            <label class="inline-flex items-center gap-2 text-sm font-semibold text-[#5B6180]">
              <input v-model="row.enabled" type="checkbox" class="rounded border-[#D5D9E8]">
              Actif
            </label>
          </div>

          <div class="grid gap-3">
            <label class="block text-[12px] font-semibold text-[#5B6180]">
              Version minimale (force update)
              <input
                v-model="row.minVersion"
                type="text"
                class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] bg-white px-3.5 text-sm font-normal text-[#020B51] outline-none focus:border-[#020B51]"
                placeholder="1.0.0"
              >
            </label>
            <label class="block text-[12px] font-semibold text-[#5B6180]">
              Dernière version (soft update)
              <input
                v-model="row.latestVersion"
                type="text"
                class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] bg-white px-3.5 text-sm font-normal text-[#020B51] outline-none focus:border-[#020B51]"
                placeholder="1.2.0"
              >
            </label>
            <label class="block text-[12px] font-semibold text-[#5B6180]">
              Message force update
              <textarea
                v-model="row.forceMessage"
                rows="2"
                class="mt-1.5 w-full rounded-[14px] border border-[#E2E5EF] bg-white px-3.5 py-2.5 text-sm font-normal text-[#020B51] outline-none focus:border-[#020B51]"
              />
            </label>
            <label class="block text-[12px] font-semibold text-[#5B6180]">
              Message soft update
              <textarea
                v-model="row.softMessage"
                rows="2"
                class="mt-1.5 w-full rounded-[14px] border border-[#E2E5EF] bg-white px-3.5 py-2.5 text-sm font-normal text-[#020B51] outline-none focus:border-[#020B51]"
              />
            </label>
          </div>

          <div class="mt-4 flex justify-end">
            <button
              type="button"
              class="inline-flex h-11 items-center rounded-full bg-[#020B51] px-5 text-sm font-semibold text-white disabled:opacity-50"
              :disabled="savingPlatform === row.platform"
              @click="save(row)"
            >
              {{ savingPlatform === row.platform ? 'Enregistrement…' : 'Enregistrer' }}
            </button>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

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
