<template>
  <div class="space-y-5">
    <AdminClientsEntreprisesTabs />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-[28px] font-bold leading-tight text-[#020B51] sm:text-[32px]">
          Particuliers
          <span class="rounded-[14px] bg-[#6B8CFF] px-[0.28em] text-white">clients</span>
        </h1>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-full bg-[#020B51] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#020B51]/90 disabled:opacity-40"
        :disabled="notifSubmitting"
        @click="openGeneralNotificationModal"
      >
        <span class="text-lg leading-none">+</span>
        Notifier les clients
      </button>
    </div>

    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="f in filters"
          :key="f.key"
          type="button"
          class="admin-filter-pill"
          :class="statutFilter === f.key ? 'admin-filter-pill-active' : 'admin-filter-pill-idle'"
          @click="statutFilter = f.key"
        >
          {{ f.label }} · {{ f.count }}
        </button>
      </div>
      <label class="relative block w-full max-w-md">
        <input
          v-model="localSearch"
          type="search"
          placeholder="Rechercher un particulier..."
          class="h-11 w-full rounded-full border border-[#E4E6F0] bg-white pl-11 pr-4 text-sm text-[#020B51] outline-none placeholder:text-[#8B8EA3] focus:border-[#020B51]/30"
        >
        <span class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8B8EA3]">
          <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path stroke-linecap="round" d="m20 20-3.5-3.5" />
          </svg>
        </span>
      </label>
    </div>

    <div
      v-if="loadError"
      class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
    >
      {{ loadError }}
    </div>

    <section class="admin-table-card">
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Client</th>
              <th>Téléphone</th>
              <th>Points</th>
              <th>Demandes ce mois</th>
              <th>Abonnement actif</th>
              <th>Client depuis</th>
              <th>Statut</th>
              <th class="admin-table-action">Voir</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading" class="admin-table-empty">
              <td colspan="8" class="px-5 py-10 text-center text-[#8B8EA3]">Chargement…</td>
            </tr>
            <tr v-else-if="!filteredClients.length" class="admin-table-empty">
              <td colspan="8" class="px-5 py-10 text-center text-[#8B8EA3]">Aucun particulier.</td>
            </tr>
            <tr v-for="(c, index) in filteredClients" :key="c.id">
              <td>
                <div class="flex items-center gap-3">
                  <div
                    class="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full text-[12px] font-bold text-[#020B51]"
                    :style="{ background: avatarColor(index) }"
                  >
                    <img
                      v-if="c.avatarUrl && !avatarLoadFailed.has(c.id)"
                      :src="c.avatarUrl"
                      alt=""
                      class="h-full w-full object-cover"
                      @error="markAvatarFailed(c.id)"
                    >
                    <span v-else>{{ initials(c) }}</span>
                  </div>
                  <div class="min-w-0">
                    <p class="truncate font-semibold text-[#020B51]">{{ c.nomComplet }}</p>
                    <p class="truncate text-[12px] text-[#8B8EA3]">{{ c.email }}</p>
                  </div>
                </div>
              </td>
              <td class="text-[#5B6180]">{{ c.telephone?.trim() || '—' }}</td>
              <td class="font-semibold text-[#020B51]">{{ formatInt(c.points ?? 0) }}</td>
              <td class="font-semibold text-[#020B51]">{{ formatInt(c.demandesCeMois ?? 0) }}</td>
              <td>
                <span
                  class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
                  :class="c.abonnementActif
                    ? 'bg-[#E7F7EE] text-[#127A45]'
                    : 'bg-[#EEF0F4] text-[#5B6180]'"
                >
                  <i
                    class="h-2 w-2 rounded-full"
                    :class="c.abonnementActif ? 'bg-[#22A35A]' : 'bg-[#8B8EA3]'"
                    aria-hidden="true"
                  />
                  {{ c.abonnementActif ? 'Oui' : 'Non' }}
                </span>
              </td>
              <td class="whitespace-nowrap text-[#5B6180]">{{ formatDate(c.dateAdhesion) }}</td>
              <td>
                <span
                  class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
                  :class="c.actif ? 'bg-[#E7F7EE] text-[#127A45]' : 'bg-[#EEF0F4] text-[#5B6180]'"
                >
                  <i
                    class="h-2 w-2 rounded-full"
                    :class="c.actif ? 'bg-[#22A35A]' : 'bg-[#8B8EA3]'"
                    aria-hidden="true"
                  />
                  {{ clientStatutLabel(c) }}
                </span>
              </td>
              <td class="admin-table-action">
                <AdminViewButton
                  :to="`/admin/clients/${c.id}`"
                  title="Voir le détail"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>

  <Teleport to="body">
    <div
      v-if="notificationModalOpen"
      class="fixed inset-0 z-[70] flex items-center justify-center bg-[#140C44]/50 p-3 backdrop-blur-md sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notification-modal-title"
      @click.self="closeNotificationModal"
    >
      <div class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <div class="flex items-start justify-between gap-3">
          <h3
            id="notification-modal-title"
            class="text-lg font-semibold text-slate-800"
          >
            {{
              notificationTargetMode === 'general'
                ? 'Notification générale'
                : 'Notification ciblée'
            }}
          </h3>
          <button
            type="button"
            class="rounded-full p-1 text-rose-500 transition hover:bg-rose-50"
            aria-label="Fermer"
            @click="closeNotificationModal"
          >
            <svg
              class="h-6 w-6"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="mt-5 space-y-4">
          <div>
            <label class="text-sm font-medium text-slate-700">Titre</label>
            <input
              v-model="notificationTitle"
              type="text"
              placeholder="Ex: Nouvelle notification"
              class="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none focus:border-[#020B51]/40"
            />
          </div>

          <div v-if="notificationTargetMode === 'general'">
            <label class="text-sm font-medium text-slate-700">Audience</label>
            <select
              v-model="notificationGeneralAudience"
              class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none focus:border-[#020B51]/40"
            >
              <option value="TOUT">Tout le monde</option>
              <option value="PARTICULIER">Tous les particuliers</option>
              <option value="PRESTATAIRE">Tous les prestataires</option>
            </select>
          </div>

          <div>
            <label class="text-sm font-medium text-slate-700">Message</label>
            <textarea
              v-model="notificationBody"
              rows="4"
              placeholder="Votre message…"
              class="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none focus:border-[#020B51]/40"
            />
          </div>

          <div>
            <label class="text-sm font-medium text-slate-700">Type (optionnel)</label>
            <input
              v-model="notificationType"
              type="text"
              placeholder="Ex: general_message"
              class="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none focus:border-[#020B51]/40"
            />
          </div>

          <div
            v-if="
              notificationTargetMode === 'targeted' &&
              notificationTargetLabel
            "
            class="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700"
          >
            Cible : {{ notificationTargetLabel }}
          </div>

          <div
            v-if="notificationError"
            class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
          >
            {{ notificationError }}
          </div>

          <div class="mt-6 flex justify-center">
            <AdminActionButton
              class="w-full max-w-xs px-6 py-3 sm:w-auto"
              :loading="notificationSubmitting"
              @click="submitNotification"
            >
              {{ notificationSubmitting ? 'Envoi…' : 'Envoyer' }}
            </AdminActionButton>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
const { fetchAdminApi } = useAdminFetch()

const notificationModalOpen = ref(false)
const notificationTargetMode = ref<'general' | 'targeted'>('general')
const notificationGeneralAudience = ref<'TOUT' | 'PARTICULIER' | 'PRESTATAIRE'>('TOUT')
const notificationTargetUserId = ref<string | null>(null)
const notificationTargetLabel = ref('')

const notificationTitle = ref('')
const notificationBody = ref('')
const notificationType = ref('')
const notificationError = ref('')
const notificationSubmitting = ref(false)

const notifSubmitting = notificationSubmitting

type ClientRow = {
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
  points?: number
  codeParrainage?: string
  demandesCeMois?: number
  abonnementActif?: boolean
  actif: boolean
  statut: string
}

function clientStatutLabel(c: Pick<ClientRow, 'actif' | 'statut'>) {
  const s = c.statut?.trim()
  if (s) return s
  return c.actif ? 'Actif' : 'Inactif'
}

const stats = reactive({
  total: 0,
  actifs: 0,
  inactifs: 0,
})
const clients = ref<ClientRow[]>([])
const loading = ref(false)
const loadError = ref('')
const avatarLoadFailed = ref<Set<string>>(new Set())
const statutFilter = ref<'all' | 'actifs' | 'inactifs'>('all')
const localSearch = ref('')

const AVATAR_COLORS = ['#D8F3E7', '#DDE7FF', '#FFE8C7', '#F3E0FF', '#FFE0E8', '#E4F0FF']

function markAvatarFailed(id: string) {
  const next = new Set(avatarLoadFailed.value)
  next.add(id)
  avatarLoadFailed.value = next
}

const filters = computed(() => [
  { key: 'all' as const, label: 'Tous', count: stats.total },
  { key: 'actifs' as const, label: 'Actifs', count: stats.actifs },
  { key: 'inactifs' as const, label: 'Inactifs', count: stats.inactifs },
])

const filteredClients = computed(() => {
  const q = localSearch.value.trim().toLowerCase()
  return clients.value.filter((c) => {
    if (statutFilter.value === 'actifs' && !c.actif) return false
    if (statutFilter.value === 'inactifs' && c.actif) return false
    if (!q) return true
    return [c.nomComplet, c.email, c.telephone, c.adresse]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q))
  })
})

function avatarColor(index: number) {
  return AVATAR_COLORS[index % AVATAR_COLORS.length]
}

type ClientsListPayload = {
  stats?: { total: number; actifs: number; inactifs: number }
  total?: number
  items?: Array<
    ClientRow & {
      emailVerified?: boolean
    }
  >
}

function unwrapClientsListResponse(response: unknown): ClientsListPayload {
  if (!response || typeof response !== 'object') return {}
  const r = response as Record<string, unknown>
  const inner = r.data
  if (
    inner &&
    typeof inner === 'object' &&
    !Array.isArray(inner) &&
    ('items' in inner || 'total' in inner || 'stats' in inner)
  ) {
    return inner as ClientsListPayload
  }
  if ('items' in r || 'total' in r || 'stats' in r) {
    return r as ClientsListPayload
  }
  return {}
}

async function loadClients() {
  loading.value = true
  loadError.value = ''
  try {
    const response = await fetchAdminApi<unknown>('/admin/clients', {
      query: {
        limit: 1000,
        offset: 0,
      },
    })
    const payload = unwrapClientsListResponse(response)
    const s = payload?.stats
    if (s) {
      stats.total = s.total ?? 0
      stats.actifs = s.actifs ?? 0
      stats.inactifs = s.inactifs ?? 0
    }
    avatarLoadFailed.value = new Set()
    clients.value = (payload?.items ?? []).map((row) => {
      const actif = Boolean(row.actif)
      const statut = row.statut?.trim() ? row.statut.trim() : actif ? 'Actif' : 'Inactif'
      return {
        ...row,
        avatarUrl: row.avatarUrl ?? null,
        demandesCeMois: Number(row.demandesCeMois ?? 0),
        abonnementActif: Boolean(row.abonnementActif),
        actif,
        statut,
      }
    })
  } catch (e) {
    console.error(e)
    loadError.value = 'Impossible de charger les clients.'
    clients.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadClients()
})

function openGeneralNotificationModal() {
  notificationTargetMode.value = 'general'
  notificationTargetUserId.value = null
  notificationTargetLabel.value = ''
  notificationGeneralAudience.value = 'PARTICULIER'
  notificationTitle.value = ''
  notificationBody.value = ''
  notificationType.value = ''
  notificationError.value = ''
  notificationModalOpen.value = true
}

function closeNotificationModal() {
  if (notificationSubmitting.value) return
  notificationModalOpen.value = false
}

async function submitNotification() {
  if (notificationSubmitting.value) return
  notificationError.value = ''

  const title = notificationTitle.value.trim()
  const body = notificationBody.value.trim()
  const type = notificationType.value.trim()

  if (!title) {
    notificationError.value = 'Veuillez saisir un titre.'
    return
  }

  notificationSubmitting.value = true
  try {
    await fetchAdminApi(
      '/admin/notifications/general',
      {
        body: {
          title,
          body: body || undefined,
          type: type || undefined,
          audience: notificationGeneralAudience.value,
        },
      },
      'POST',
    )
    notificationModalOpen.value = false
    window.alert('Notification envoyée.')
  } catch (e) {
    console.error(e)
    notificationError.value = extractApiMessage(e, 'Impossible d\'envoyer la notification.')
  } finally {
    notificationSubmitting.value = false
  }
}

function initials(c: ClientRow) {
  const a = (c.prenom?.[0] ?? c.nomComplet?.[0] ?? '?').toUpperCase()
  const b = (c.nom?.[0] ?? '').toUpperCase()
  return (a + b).slice(0, 2)
}

function formatInt(value: number) {
  return new Intl.NumberFormat('fr-FR').format(value ?? 0)
}

function formatDate(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString('fr-FR')
}

function extractApiMessage(err: unknown, fallback: string): string {
  const e = err as { data?: { message?: string | string[] }; message?: string }
  const m = e?.data?.message
  if (typeof m === 'string' && m.trim()) return m
  if (Array.isArray(m) && m[0]) return String(m[0])
  if (e?.message && typeof e.message === 'string') return e.message
  return fallback
}

useHead({
  title: 'Particuliers clients',
})
</script>
