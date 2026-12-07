<template>
  <div class="space-y-5">
    <NuxtLink
      to="/admin/clients"
      class="inline-flex items-center gap-2 text-sm font-semibold text-[#020B51] hover:underline"
    >
      ← Retour aux particuliers
    </NuxtLink>

    <div
      v-if="loadError"
      class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
    >
      {{ loadError }}
    </div>

    <div v-if="loading" class="rounded-[24px] bg-white p-10 text-center text-sm text-[#8B8EA3]">
      Chargement…
    </div>

    <template v-else-if="detail">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div class="min-w-0">
          <span
            class="inline-flex items-center gap-2 rounded-full border border-[#E4E6F0] bg-white px-3.5 py-[7px] text-[12px] font-semibold text-[#5B6180]"
          >
            <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
            Particulier
          </span>
          <div class="mt-2.5 flex items-center gap-3">
            <div
              class="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8EEFF] text-sm font-bold text-[#020B51]"
            >
              <img
                v-if="detail.avatarUrl && !avatarFailed"
                :src="detail.avatarUrl"
                alt=""
                class="h-full w-full object-cover"
                @error="avatarFailed = true"
              >
              <span v-else>{{ initials }}</span>
            </div>
            <h1 class="text-[28px] font-bold leading-tight text-[#020B51] sm:text-[34px]">
              {{ detail.nomComplet }}
            </h1>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span
            class="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold"
            :class="detail.actif ? 'bg-[#E7F7EE] text-[#127A45]' : 'bg-[#EEF0F4] text-[#5B6180]'"
          >
            <i
              class="h-2 w-2 rounded-full"
              :class="detail.actif ? 'bg-[#22A35A]' : 'bg-[#8B8EA3]'"
              aria-hidden="true"
            />
            {{ detail.statut }}
          </span>
          <button
            type="button"
            class="rounded-full border border-[#020B51] bg-white px-4 py-2.5 text-sm font-semibold text-[#020B51]"
            @click="editOpen = true"
          >
            Modifier
          </button>
          <button
            type="button"
            class="rounded-full bg-[#2149C4] px-4 py-2.5 text-sm font-semibold text-white"
            @click="openNotify"
          >
            Notifier
          </button>
          <button
            v-if="detail.actif"
            type="button"
            class="rounded-full bg-[#5B6B8C] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            :disabled="statutBusy"
            @click="setActif(false)"
          >
            Désactiver
          </button>
          <button
            v-else
            type="button"
            class="rounded-full bg-[#020B51] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            :disabled="statutBusy"
            @click="setActif(true)"
          >
            Activer
          </button>
        </div>
      </div>

      <div class="admin-segment">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          class="admin-segment-item"
          :class="activeTab === tab.key ? 'admin-segment-item-active' : 'admin-segment-item-idle'"
          @click="activeTab = tab.key"
        >
          <span>{{ tab.label }}</span>
          <template v-if="tab.count != null">
            <span aria-hidden="true">·</span>
            <span>{{ tab.count }}</span>
          </template>
        </button>
      </div>

      <!-- Fiche -->
      <div v-if="activeTab === 'fiche'" class="grid gap-4 xl:grid-cols-[1.1fr_1.1fr_0.9fr]">
        <section class="admin-table-card p-5 sm:p-6">
          <h2 class="text-lg font-bold text-[#020B51]">Informations personnelles</h2>
          <dl class="mt-4 divide-y divide-[#EEF0F6] text-sm">
            <div v-for="row in infoRows" :key="row.label" class="flex justify-between gap-4 py-3">
              <dt class="text-[#8B8EA3]">{{ row.label }}</dt>
              <dd class="max-w-[60%] text-right font-semibold text-[#020B51]">{{ row.value }}</dd>
            </div>
          </dl>
        </section>

        <section class="admin-table-card p-5 sm:p-6">
          <h2 class="text-lg font-bold text-[#020B51]">Contact</h2>
          <dl class="mt-4 divide-y divide-[#EEF0F6] text-sm">
            <div v-for="row in contactRows" :key="row.label" class="flex justify-between gap-4 py-3">
              <dt class="text-[#8B8EA3]">{{ row.label }}</dt>
              <dd class="max-w-[60%] break-all text-right font-semibold text-[#020B51]">{{ row.value }}</dd>
            </div>
          </dl>
          <div class="mt-5 flex flex-wrap gap-2">
            <a
              v-if="phoneDigits(detail.telephone)"
              :href="telHref(detail.telephone)"
              class="inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2.5 text-sm font-semibold text-white"
            >
              Appeler
            </a>
            <a
              v-if="phoneDigits(detail.telephone)"
              :href="whatsappHref(detail.telephone)"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white"
            >
              WhatsApp
            </a>
          </div>
        </section>

        <div class="space-y-4">
          <section class="rounded-[24px] bg-[#020B51] p-5 text-white sm:p-6">
            <p class="text-sm font-semibold text-[#C9CFF0]">Activité</p>
            <div class="mt-4">
              <p class="text-xl font-bold">{{ formatInt(detail.points) }} points</p>
              <p class="mt-1 text-sm text-[#C9CFF0]">
                Code parrainage · {{ detail.codeParrainage || '—' }}
              </p>
            </div>
            <div class="mt-5">
              <div class="flex items-center justify-between text-sm">
                <span class="text-[#C9CFF0]">Demandes ce mois</span>
                <span class="font-bold">{{ formatInt(detail.demandesCeMois) }}</span>
              </div>
              <div class="mt-2 h-2 overflow-hidden rounded-full bg-white/15">
                <div
                  class="h-full rounded-full bg-[#FFC000]"
                  :style="{ width: `${Math.min(100, detail.demandesCeMois * 12)}%` }"
                />
              </div>
            </div>
          </section>

          <section class="admin-table-card p-5 sm:p-6">
            <h2 class="text-lg font-bold text-[#020B51]">Synthèse</h2>
            <dl class="mt-4 space-y-3 text-sm">
              <div class="flex justify-between gap-3">
                <dt class="text-[#8B8EA3]">Demandes</dt>
                <dd class="font-semibold text-[#020B51]">{{ formatInt(detail.stats.demandes) }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-[#8B8EA3]">Terminées</dt>
                <dd class="font-semibold text-[#020B51]">{{ formatInt(detail.stats.terminees) }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-[#8B8EA3]">Annulées</dt>
                <dd class="font-semibold text-[#020B51]">{{ formatInt(detail.stats.annulees) }}</dd>
              </div>
              <div class="flex justify-between gap-3 border-t border-[#EEF0F6] pt-3">
                <dt class="text-[#8B8EA3]">Abonnement actif</dt>
                <dd class="font-semibold text-[#020B51]">
                  {{ detail.abonnementActif ? 'Oui' : 'Non' }}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>

      <!-- Demandes -->
      <section v-else-if="activeTab === 'demandes'" class="admin-table-card">
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Demande</th>
                <th>Prestataire</th>
                <th>Budget</th>
                <th>Statut</th>
                <th>Créée le</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!detail.demandes.length" class="admin-table-empty">
                <td colspan="5" class="px-5 py-10 text-center text-[#8B8EA3]">Aucune demande.</td>
              </tr>
              <tr v-for="d in detail.demandes" :key="d.id">
                <td>
                  <p class="font-semibold text-[#020B51]">{{ d.titre }}</p>
                  <p class="text-[12px] text-[#8B8EA3]">{{ d.service }}</p>
                </td>
                <td class="text-[#5B6180]">{{ d.prestataire }}</td>
                <td class="font-semibold text-[#020B51]">
                  {{ d.budget != null ? formatMoney(d.budget) : '—' }}
                </td>
                <td>
                  <span class="inline-flex rounded-full bg-[#F3F5FC] px-3 py-1 text-xs font-semibold text-[#020B51]">
                    {{ d.statut }}
                  </span>
                </td>
                <td class="text-[#5B6180]">{{ formatDate(d.createdAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Historique -->
      <section v-else class="admin-table-card p-5 sm:p-6">
        <h2 class="text-lg font-bold text-[#020B51]">Historique</h2>
        <ul class="mt-4 space-y-3">
          <li
            v-for="(event, index) in detail.historique"
            :key="`${event.type}-${event.at}-${index}`"
            class="flex items-start gap-3 rounded-[16px] bg-[#F7F8FC] px-4 py-3"
          >
            <i class="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#6B8CFF]" aria-hidden="true" />
            <div class="min-w-0">
              <p class="text-sm font-semibold text-[#020B51]">{{ event.label }}</p>
              <p class="mt-0.5 text-xs text-[#8B8EA3]">{{ formatDateTime(event.at) }}</p>
            </div>
          </li>
          <li v-if="!detail.historique.length" class="text-sm text-[#8B8EA3]">Aucun événement.</li>
        </ul>
      </section>
    </template>

    <!-- Edit modal -->
    <div
      v-if="editOpen && detail"
      class="fixed inset-0 z-[70] flex items-center justify-center bg-[#140C44]/45 p-4 backdrop-blur-sm"
      @click.self="editOpen = false"
    >
      <form class="w-full max-w-lg rounded-[24px] bg-white p-6 shadow-xl" @submit.prevent="saveEdit">
        <h3 class="text-lg font-bold text-[#020B51]">Modifier le particulier</h3>
        <div class="mt-4 grid gap-3 sm:grid-cols-2">
          <label class="block text-sm font-semibold text-[#020B51]">
            Prénom
            <input v-model="editForm.prenom" required class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]">
          </label>
          <label class="block text-sm font-semibold text-[#020B51]">
            Nom
            <input v-model="editForm.nom" required class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]">
          </label>
          <label class="block text-sm font-semibold text-[#020B51]">
            Téléphone
            <input v-model="editForm.telephone" class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]">
          </label>
          <label class="block text-sm font-semibold text-[#020B51] sm:col-span-2">
            Adresse
            <input v-model="editForm.adresse" class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]">
          </label>
        </div>
        <p v-if="editError" class="mt-3 text-sm text-rose-600">{{ editError }}</p>
        <div class="mt-5 flex justify-end gap-2">
          <button type="button" class="rounded-full px-4 py-2 text-sm font-semibold text-[#5B6180]" :disabled="editBusy" @click="editOpen = false">
            Annuler
          </button>
          <button type="submit" class="rounded-full bg-[#020B51] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40" :disabled="editBusy">
            {{ editBusy ? 'Enregistrement…' : 'Enregistrer' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Notify modal -->
    <div
      v-if="notifyOpen && detail"
      class="fixed inset-0 z-[70] flex items-center justify-center bg-[#140C44]/45 p-4 backdrop-blur-sm"
      @click.self="notifyOpen = false"
    >
      <form class="w-full max-w-lg rounded-[24px] bg-white p-6 shadow-xl" @submit.prevent="sendNotify">
        <h3 class="text-lg font-bold text-[#020B51]">Notifier {{ detail.nomComplet }}</h3>
        <label class="mt-4 block text-sm font-semibold text-[#020B51]">
          Titre
          <input v-model="notifyForm.title" required class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]">
        </label>
        <label class="mt-3 block text-sm font-semibold text-[#020B51]">
          Message
          <textarea v-model="notifyForm.body" rows="4" class="mt-1.5 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 py-3 text-sm outline-none focus:border-[#020B51]" />
        </label>
        <p v-if="notifyError" class="mt-3 text-sm text-rose-600">{{ notifyError }}</p>
        <div class="mt-5 flex justify-end gap-2">
          <button type="button" class="rounded-full px-4 py-2 text-sm font-semibold text-[#5B6180]" :disabled="notifyBusy" @click="notifyOpen = false">
            Annuler
          </button>
          <button type="submit" class="rounded-full bg-[#020B51] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40" :disabled="notifyBusy">
            {{ notifyBusy ? 'Envoi…' : 'Envoyer' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { fetchAdminApi } = useAdminFetch()

type Detail = {
  id: string
  userId: string
  prenom: string
  nom: string
  nomComplet: string
  email: string
  telephone: string
  adresse: string
  avatarUrl: string | null
  dateAdhesion: string
  points: number
  codeParrainage: string
  demandesCeMois: number
  abonnementActif: boolean
  actif: boolean
  statut: string
  stats: {
    demandes: number
    terminees: number
    annulees: number
    demandesCeMois: number
  }
  demandes: Array<{
    id: string
    titre: string
    prestataire: string
    service: string
    budget: number | null
    statut: string
    createdAt: string
  }>
  historique: Array<{ at: string; label: string; type: string }>
}

type TabKey = 'fiche' | 'demandes' | 'historique'

const detail = ref<Detail | null>(null)
const loading = ref(true)
const loadError = ref('')
const activeTab = ref<TabKey>('fiche')
const avatarFailed = ref(false)
const statutBusy = ref(false)
const editOpen = ref(false)
const editBusy = ref(false)
const editError = ref('')
const editForm = reactive({
  prenom: '',
  nom: '',
  telephone: '',
  adresse: '',
})
const notifyOpen = ref(false)
const notifyBusy = ref(false)
const notifyError = ref('')
const notifyForm = reactive({
  title: '',
  body: '',
})

const tabs = computed(() => [
  { key: 'fiche' as const, label: 'Fiche', count: null as number | null },
  { key: 'demandes' as const, label: 'Demandes', count: detail.value?.stats.demandes ?? 0 },
  { key: 'historique' as const, label: 'Historique', count: null },
])

const initials = computed(() => {
  if (!detail.value) return '?'
  const a = detail.value.prenom?.[0] ?? detail.value.nomComplet?.[0] ?? '?'
  const b = detail.value.nom?.[0] ?? ''
  return `${a}${b}`.toUpperCase()
})

const infoRows = computed(() => {
  if (!detail.value) return []
  return [
    { label: 'Prénom', value: detail.value.prenom || '—' },
    { label: 'Nom', value: detail.value.nom || '—' },
    { label: 'Adresse', value: detail.value.adresse || '—' },
    { label: 'Client depuis', value: formatLongDate(detail.value.dateAdhesion) },
  ]
})

const contactRows = computed(() => {
  if (!detail.value) return []
  return [
    { label: 'E-mail', value: detail.value.email || '—' },
    { label: 'Téléphone', value: detail.value.telephone || '—' },
  ]
})

function unwrap(response: unknown): Detail | null {
  if (!response || typeof response !== 'object') return null
  const record = response as Record<string, unknown>
  const inner =
    record.data && typeof record.data === 'object' && !Array.isArray(record.data)
      ? (record.data as Detail)
      : (record as Detail)
  return inner?.id ? inner : null
}

async function load() {
  loading.value = true
  loadError.value = ''
  avatarFailed.value = false
  try {
    const id = String(route.params.id || '')
    const response = await fetchAdminApi<unknown>(`/admin/clients/${id}`)
    detail.value = unwrap(response)
    if (!detail.value) throw new Error('empty')
    syncEditForm()
  } catch (error) {
    console.error(error)
    detail.value = null
    loadError.value = 'Impossible de charger le détail particulier.'
  } finally {
    loading.value = false
  }
}

function syncEditForm() {
  if (!detail.value) return
  editForm.prenom = detail.value.prenom
  editForm.nom = detail.value.nom
  editForm.telephone = detail.value.telephone
  editForm.adresse = detail.value.adresse
}

async function setActif(actif: boolean) {
  if (!detail.value || statutBusy.value) return
  statutBusy.value = true
  try {
    const response = await fetchAdminApi<unknown>(
      `/admin/clients/${detail.value.id}/statut`,
      { body: { actif } },
      'PATCH',
    )
    detail.value = unwrap(response) ?? detail.value
  } catch (error) {
    console.error(error)
    window.alert('Mise à jour du statut impossible.')
  } finally {
    statutBusy.value = false
  }
}

async function saveEdit() {
  if (!detail.value || editBusy.value) return
  editBusy.value = true
  editError.value = ''
  try {
    const response = await fetchAdminApi<unknown>(
      `/admin/clients/${detail.value.id}`,
      { body: { ...editForm } },
      'PATCH',
    )
    detail.value = unwrap(response) ?? detail.value
    editOpen.value = false
  } catch (error) {
    console.error(error)
    editError.value = 'Enregistrement impossible.'
  } finally {
    editBusy.value = false
  }
}

function openNotify() {
  notifyForm.title = ''
  notifyForm.body = ''
  notifyError.value = ''
  notifyOpen.value = true
}

async function sendNotify() {
  if (!detail.value || notifyBusy.value) return
  notifyBusy.value = true
  notifyError.value = ''
  try {
    await fetchAdminApi(
      '/admin/notifications/targeted',
      {
        body: {
          userId: detail.value.userId,
          title: notifyForm.title.trim(),
          body: notifyForm.body.trim() || undefined,
        },
      },
      'POST',
    )
    notifyOpen.value = false
    window.alert('Notification envoyée.')
  } catch (error) {
    console.error(error)
    notifyError.value = 'Envoi impossible.'
  } finally {
    notifyBusy.value = false
  }
}

function phoneDigits(phone: string | null | undefined) {
  if (!phone) return ''
  return phone.replace(/\D/g, '')
}

function telHref(phone: string) {
  const d = phoneDigits(phone)
  return d ? `tel:${d}` : '#'
}

function whatsappHref(phone: string) {
  const d = phoneDigits(phone)
  return d ? `https://wa.me/${d}` : '#'
}

function formatInt(value: number) {
  return new Intl.NumberFormat('fr-FR').format(value ?? 0)
}

function formatMoney(value: number) {
  return `${new Intl.NumberFormat('fr-FR').format(Math.round(value || 0))} F`
}

function formatDate(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value || '—'
  return d.toLocaleDateString('fr-FR')
}

function formatLongDate(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

function formatDateTime(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value || '—'
  return d.toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

watch(
  () => route.params.id,
  () => {
    void load()
  },
)

onMounted(load)

useHead({
  title: computed(() => (detail.value ? detail.value.nomComplet : 'Détail particulier')),
})
</script>
