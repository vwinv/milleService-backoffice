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
        Utilisateurs
        <span class="rounded-[14px] bg-[#FFC000] px-[0.22em]">backoffice</span>
      </h1>
      <p class="mt-2 text-sm text-[#5B6180]">
        Comptes ayant accès au dashboard d’administration.
      </p>
    </div>

    <section class="admin-table-card p-5 sm:p-6">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-lg font-semibold text-[#020B51]">Liste des utilisateurs</h2>
        <button
          type="button"
          class="rounded-full bg-[#020B51] px-5 py-2.5 text-sm font-semibold text-white"
          @click="openCreate"
        >
          Ajouter un utilisateur
        </button>
      </div>

      <div
        v-if="errorMsg"
        class="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
      >
        {{ errorMsg }}
      </div>

      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>E-mail</th>
              <th>Rôle</th>
              <th>Créé le</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading" class="admin-table-empty">
              <td colspan="5" class="px-5 py-10 text-center text-[#8B8EA3]">Chargement…</td>
            </tr>
            <tr v-else-if="!items.length" class="admin-table-empty">
              <td colspan="5" class="px-5 py-10 text-center text-[#8B8EA3]">Aucun utilisateur.</td>
            </tr>
            <tr v-for="row in items" :key="row.id">
              <td class="font-semibold text-[#020B51]">
                {{ row.displayName || row.email.split('@')[0] }}
              </td>
              <td class="text-[#5B6180]">{{ row.email }}</td>
              <td>
                <span
                  class="inline-flex rounded-full px-3 py-1 text-xs font-semibold"
                  :class="row.isAdministrateur
                    ? 'bg-[#E8EEFF] text-[#020B51]'
                    : 'bg-[#F3F5FC] text-[#5B6180]'"
                >
                  {{ row.isAdministrateur ? 'Administrateur' : 'Utilisateur' }}
                </span>
              </td>
              <td class="text-[#5B6180]">{{ formatDate(row.createdAt) }}</td>
              <td class="text-right">
                <button
                  v-if="!row.isAdministrateur"
                  type="button"
                  class="rounded-full px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-40"
                  :disabled="deletingId === row.id"
                  @click="removeUser(row)"
                >
                  {{ deletingId === row.id ? '…' : 'Supprimer' }}
                </button>
                <span v-else class="text-xs text-[#8B8EA3]">—</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <div
      v-if="createOpen"
      class="fixed inset-0 z-[80] flex items-center justify-center bg-[#140C44]/45 p-4 backdrop-blur-sm"
      @click.self="closeCreate"
    >
      <form class="w-full max-w-md rounded-[24px] bg-white p-6 shadow-xl" @submit.prevent="submitCreate">
        <h3 class="text-lg font-bold text-[#020B51]">Nouvel utilisateur</h3>
        <p class="mt-1 text-sm text-[#5B6180]">Accès backoffice sans droits administrateur.</p>

        <label class="mt-4 block text-sm font-semibold text-[#020B51]">
          Nom affiché
          <input
            v-model="form.displayName"
            type="text"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]"
            placeholder="Ex. Fatou Kane"
          >
        </label>
        <label class="mt-3 block text-sm font-semibold text-[#020B51]">
          E-mail
          <input
            v-model="form.email"
            type="email"
            required
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]"
            placeholder="prenom@milleservices.sn"
          >
        </label>
        <label class="mt-3 block text-sm font-semibold text-[#020B51]">
          Mot de passe
          <input
            v-model="form.password"
            type="text"
            required
            minlength="8"
            class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]"
            placeholder="Min. 8 caractères"
          >
        </label>

        <p v-if="createError" class="mt-3 text-sm text-rose-600">{{ createError }}</p>

        <div class="mt-5 flex justify-end gap-2">
          <button
            type="button"
            class="rounded-full px-4 py-2 text-sm font-semibold text-[#5B6180]"
            :disabled="creating"
            @click="closeCreate"
          >
            Annuler
          </button>
          <button
            type="submit"
            class="rounded-full bg-[#020B51] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
            :disabled="creating"
          >
            {{ creating ? 'Création…' : 'Créer' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { isAdministrateurSession } from '~/composables/useAdminSession'

const router = useRouter()
const { fetchAdminApi } = useAdminFetch()

type BackofficeUser = {
  id: string
  email: string
  displayName: string | null
  isAdministrateur: boolean
  emailVerified: boolean
  createdAt: string
  updatedAt: string
}

const items = ref<BackofficeUser[]>([])
const loading = ref(true)
const errorMsg = ref('')
const deletingId = ref<string | null>(null)
const createOpen = ref(false)
const creating = ref(false)
const createError = ref('')
const form = reactive({
  displayName: '',
  email: '',
  password: '',
})

function formatDate(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

function unwrapList(response: unknown): BackofficeUser[] {
  if (!response || typeof response !== 'object') return []
  const record = response as Record<string, unknown>
  const inner = record.data
  const payload =
    inner && typeof inner === 'object' && !Array.isArray(inner)
      ? (inner as Record<string, unknown>)
      : record
  return Array.isArray(payload.items) ? (payload.items as BackofficeUser[]) : []
}

async function loadUsers() {
  loading.value = true
  errorMsg.value = ''
  try {
    const response = await fetchAdminApi<unknown>('/admin/utilisateurs')
    items.value = unwrapList(response)
  } catch (error) {
    const status =
      typeof error === 'object' && error && 'statusCode' in error
        ? Number((error as { statusCode?: number }).statusCode)
        : 0
    if (status === 403) {
      errorMsg.value = 'Accès réservé à l’administrateur.'
      await router.replace('/admin')
      return
    }
    errorMsg.value = 'Impossible de charger les utilisateurs.'
    items.value = []
  } finally {
    loading.value = false
  }
}

function openCreate() {
  form.displayName = ''
  form.email = ''
  form.password = ''
  createError.value = ''
  createOpen.value = true
}

function closeCreate() {
  if (creating.value) return
  createOpen.value = false
}

async function submitCreate() {
  if (creating.value) return
  creating.value = true
  createError.value = ''
  try {
    await fetchAdminApi(
      '/admin/utilisateurs',
      {
        body: {
          email: form.email.trim(),
          password: form.password,
          displayName: form.displayName.trim() || undefined,
        },
      },
      'POST',
    )
    createOpen.value = false
    await loadUsers()
  } catch (error) {
    const value = error as { data?: { message?: string | string[] } }
    const message = value.data?.message
    if (typeof message === 'string' && message.trim()) createError.value = message
    else if (Array.isArray(message) && message[0]) createError.value = String(message[0])
    else createError.value = 'Création impossible.'
  } finally {
    creating.value = false
  }
}

async function removeUser(row: BackofficeUser) {
  if (!import.meta.client) return
  if (!window.confirm(`Supprimer l’accès de ${row.email} ?`)) return
  deletingId.value = row.id
  errorMsg.value = ''
  try {
    await fetchAdminApi(`/admin/utilisateurs/${row.id}`, {}, 'DELETE')
    await loadUsers()
  } catch {
    errorMsg.value = 'Suppression impossible.'
  } finally {
    deletingId.value = null
  }
}

useHead({ title: 'Utilisateurs' })

onMounted(async () => {
  if (!isAdministrateurSession()) {
    await router.replace('/admin')
    return
  }
  await loadUsers()
})
</script>
