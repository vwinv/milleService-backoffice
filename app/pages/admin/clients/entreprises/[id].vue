<template>
  <div class="space-y-5">
    <NuxtLink
      to="/admin/clients/entreprises"
      class="inline-flex items-center gap-2 text-sm font-semibold text-[#020B51] hover:underline"
    >
      ← Retour aux entreprises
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
            v-if="detail.secteur"
            class="inline-flex items-center gap-2 rounded-full border border-[#E4E6F0] bg-white px-3.5 py-[7px] text-[12px] font-semibold text-[#5B6180]"
          >
            <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
            {{ detail.secteur }}
          </span>
          <h1 class="mt-2.5 text-[28px] font-bold leading-tight text-[#020B51] sm:text-[34px]">
            {{ detail.nom }}
          </h1>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span
            class="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold"
            :class="statutClass(detail.statut)"
          >
            <i class="h-2 w-2 rounded-full" :class="statutDot(detail.statut)" aria-hidden="true" />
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
            v-if="detail.statut !== 'Suspendu' && detail.statut !== 'Désactivé'"
            type="button"
            class="rounded-full bg-[#C9A227] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            :disabled="statutBusy"
            @click="setStatut({ servicesSuspended: true })"
          >
            Suspendre
          </button>
          <button
            v-if="detail.statut === 'Suspendu'"
            type="button"
            class="rounded-full bg-[#22A35A] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            :disabled="statutBusy"
            @click="setStatut({ servicesSuspended: false })"
          >
            Réactiver
          </button>
          <button
            v-if="detail.statut !== 'Désactivé'"
            type="button"
            class="rounded-full bg-[#5B6B8C] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            :disabled="statutBusy"
            @click="setStatut({ actif: false, servicesSuspended: false })"
          >
            Désactiver
          </button>
          <button
            v-else
            type="button"
            class="rounded-full bg-[#020B51] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            :disabled="statutBusy"
            @click="setStatut({ actif: true, servicesSuspended: false })"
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
          <h2 class="text-lg font-bold text-[#020B51]">Informations administratives</h2>
          <dl class="mt-4 divide-y divide-[#EEF0F6] text-sm">
            <div v-for="row in adminRows" :key="row.label" class="flex justify-between gap-4 py-3">
              <dt class="text-[#8B8EA3]">{{ row.label }}</dt>
              <dd class="max-w-[60%] text-right font-semibold text-[#020B51]">{{ row.value }}</dd>
            </div>
          </dl>
        </section>

        <section class="admin-table-card p-5 sm:p-6">
          <h2 class="text-lg font-bold text-[#020B51]">Contact &amp; Sites</h2>
          <dl class="mt-4 divide-y divide-[#EEF0F6] text-sm">
            <div v-for="row in contactRows" :key="row.label" class="flex justify-between gap-4 py-3">
              <dt class="text-[#8B8EA3]">{{ row.label }}</dt>
              <dd class="max-w-[60%] text-right font-semibold text-[#020B51]">{{ row.value }}</dd>
            </div>
          </dl>
          <div class="mt-5">
            <p class="text-sm font-bold text-[#020B51]">Sites ({{ detail.sites.length }})</p>
            <ul class="mt-3 space-y-2.5">
              <li
                v-for="site in detail.sites"
                :key="site.id"
                class="flex items-start gap-2 text-sm text-[#020B51]"
              >
                <svg class="mt-0.5 h-4 w-4 shrink-0 text-[#8B8EA3]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                </svg>
                <span>
                  <span class="font-semibold">{{ site.nom }}</span>
                  <span v-if="site.ville" class="text-[#8B8EA3]"> · {{ site.ville }}</span>
                </span>
              </li>
              <li v-if="!detail.sites.length" class="text-sm text-[#8B8EA3]">Aucun site.</li>
            </ul>
          </div>
        </section>

        <div class="space-y-4">
          <section class="rounded-[24px] bg-[#020B51] p-5 text-white sm:p-6">
            <p class="text-sm font-semibold text-[#C9CFF0]">Offre souscrite</p>
            <div class="mt-4 flex items-start gap-3">
              <span class="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
                <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 21h16.5M4.5 3h15l.75 18H3.75L4.5 3Zm4.5 4.5v3m3-3v3m3-3v3M9 21v-4.5h6V21" />
                </svg>
              </span>
              <div>
                <p class="text-xl font-bold">{{ detail.offre?.name || 'Aucune offre' }}</p>
                <p class="mt-1 text-sm text-[#C9CFF0]">
                  <template v-if="detail.offre?.price != null">
                    {{ formatMoney(detail.offre.price) }} HT / mois
                  </template>
                  <template v-else>—</template>
                </p>
              </div>
            </div>
            <div class="mt-5">
              <div class="flex items-center justify-between text-sm">
                <span class="text-[#C9CFF0]">Demandes ce mois</span>
                <span class="font-bold">
                  {{ detail.quota.used }}
                  <template v-if="detail.quota.max != null"> / {{ detail.quota.max }}</template>
                </span>
              </div>
              <div class="mt-2 h-2 overflow-hidden rounded-full bg-white/15">
                <div
                  class="h-full rounded-full bg-[#FFC000]"
                  :style="{ width: `${quotaPercent}%` }"
                />
              </div>
            </div>
          </section>

          <section class="admin-table-card p-5 sm:p-6">
            <h2 class="text-lg font-bold text-[#020B51]">Synthèse</h2>
            <dl class="mt-4 space-y-3 text-sm">
              <div class="flex justify-between gap-3">
                <dt class="text-[#8B8EA3]">Demandes</dt>
                <dd class="font-semibold text-[#020B51]">{{ detail.stats.demandes }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-[#8B8EA3]">Terminées</dt>
                <dd class="font-semibold text-[#020B51]">{{ detail.stats.terminees }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-[#8B8EA3]">Total facturé</dt>
                <dd class="font-semibold text-[#020B51]">{{ formatMoney(detail.finances.totalFacture) }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-[#8B8EA3]">Total payé</dt>
                <dd class="font-semibold text-[#020B51]">{{ formatMoney(detail.finances.montantPaye) }}</dd>
              </div>
              <div class="flex justify-between gap-3 border-t border-[#EEF0F6] pt-3">
                <dt class="text-[#8B8EA3]">Reste à payer</dt>
                <dd
                  class="font-bold"
                  :class="detail.finances.resteAPayer > 0 ? 'text-[#E11D48]' : 'text-[#020B51]'"
                >
                  {{ formatMoney(detail.finances.resteAPayer) }}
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
                <th>Titre</th>
                <th>Site</th>
                <th>Statut</th>
                <th>Créée le</th>
                <th class="admin-table-action">Voir</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!detail.demandes.length" class="admin-table-empty">
                <td colspan="5" class="px-5 py-10 text-center text-[#8B8EA3]">Aucune demande.</td>
              </tr>
              <tr v-for="d in detail.demandes" :key="d.id">
                <td class="font-semibold text-[#020B51]">{{ d.titre }}</td>
                <td class="text-[#5B6180]">{{ d.siteNom || '—' }}</td>
                <td>
                  <span class="inline-flex rounded-full bg-[#F3F5FC] px-3 py-1 text-xs font-semibold text-[#020B51]">
                    {{ d.statut }}
                  </span>
                </td>
                <td class="text-[#5B6180]">{{ formatDate(d.createdAt) }}</td>
                <td class="admin-table-action">
                  <AdminViewButton
                    :to="`/admin/prestations/entreprises/${d.id}`"
                    title="Voir la prestation"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Factures -->
      <section v-else-if="activeTab === 'factures'" class="space-y-4">
        <div class="admin-table-card">
          <div class="border-b border-[#EEF0F6] px-5 py-4">
            <h2 class="text-lg font-bold text-[#020B51]">Factures</h2>
          </div>
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Période</th>
                  <th>Montant TTC</th>
                  <th>Reste</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="!detail.factures.length" class="admin-table-empty">
                  <td colspan="5" class="px-5 py-10 text-center text-[#8B8EA3]">Aucune facture.</td>
                </tr>
                <tr v-for="f in detail.factures" :key="f.id">
                  <td class="font-semibold text-[#020B51]">{{ f.reference }}</td>
                  <td class="text-[#5B6180]">{{ f.periodLabel }}</td>
                  <td class="font-semibold">{{ formatMoney(f.amountTtc) }}</td>
                  <td :class="f.resteAPayer > 0 ? 'font-bold text-[#E11D48]' : 'font-semibold text-[#020B51]'">
                    {{ formatMoney(f.resteAPayer) }}
                  </td>
                  <td class="text-[#5B6180]">{{ f.statut }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="admin-table-card">
          <div class="border-b border-[#EEF0F6] px-5 py-4">
            <h2 class="text-lg font-bold text-[#020B51]">Paiements</h2>
          </div>
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Facture</th>
                  <th>Méthode</th>
                  <th>Montant</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="!detail.payments.length" class="admin-table-empty">
                  <td colspan="4" class="px-5 py-10 text-center text-[#8B8EA3]">Aucun paiement.</td>
                </tr>
                <tr v-for="p in detail.payments" :key="p.id">
                  <td class="text-[#5B6180]">{{ formatDate(p.date) }}</td>
                  <td class="font-semibold text-[#020B51]">{{ p.inv }}</td>
                  <td class="text-[#5B6180]">{{ p.method }}</td>
                  <td class="font-semibold">{{ formatMoney(p.amt) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- Contrat -->
      <section v-else-if="activeTab === 'contrat'" class="space-y-4">
        <div
          v-if="!detail.contrat?.contratUrl"
          class="admin-table-card px-5 py-10 text-center text-sm text-[#8B8EA3]"
        >
          Aucun contrat disponible pour cette entreprise.
        </div>
        <template v-else>
          <section class="admin-table-card p-5 sm:p-6">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 class="text-lg font-bold text-[#020B51]">Contrat de souscription</h2>
                <p class="mt-1 text-sm text-[#5B6180]">
                  Dossier
                  <span class="font-semibold text-[#020B51]">{{ detail.contrat.reference }}</span>
                  · {{ contratStatutLabel(detail.contrat.statut) }}
                </p>
              </div>
              <div class="flex flex-wrap gap-2">
                <button
                  type="button"
                  class="rounded-full border border-[#020B51] bg-white px-4 py-2.5 text-sm font-semibold text-[#020B51]"
                  @click="openContratPreview"
                >
                  Ouvrir le contrat
                </button>
                <NuxtLink
                  v-if="detail.contrat.souscriptionId"
                  :to="`/admin/souscriptions-entreprises/${detail.contrat.souscriptionId}`"
                  class="rounded-full bg-[#020B51] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Voir la souscription
                </NuxtLink>
              </div>
            </div>

            <dl class="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              <div class="rounded-[16px] bg-[#F7F8FC] px-4 py-3">
                <dt class="text-[#8B8EA3]">Envoyé le</dt>
                <dd class="mt-1 font-semibold text-[#020B51]">
                  {{ detail.contrat.contratEnvoyeAt ? formatLongDate(detail.contrat.contratEnvoyeAt) : '—' }}
                </dd>
              </div>
              <div class="rounded-[16px] bg-[#F7F8FC] px-4 py-3">
                <dt class="text-[#8B8EA3]">Signé le</dt>
                <dd class="mt-1 font-semibold text-[#020B51]">
                  {{ detail.contrat.contratSigneAt ? formatLongDate(detail.contrat.contratSigneAt) : '—' }}
                </dd>
              </div>
              <div class="rounded-[16px] bg-[#F7F8FC] px-4 py-3 sm:col-span-2">
                <dt class="text-[#8B8EA3]">Signataire</dt>
                <dd class="mt-1 font-semibold text-[#020B51]">
                  {{ detail.contrat.signatureNom || detail.representant || '—' }}
                </dd>
              </div>
            </dl>

            <div
              v-if="detail.contrat.signatureUrl"
              class="mt-5 rounded-[16px] border border-[#E8EBF5] bg-white p-4"
            >
              <p class="text-xs font-semibold uppercase tracking-wide text-[#8B8EA3]">Signature</p>
              <img
                :src="detail.contrat.signatureUrl"
                alt="Signature"
                class="mt-2 max-h-28 object-contain"
              >
            </div>
          </section>
        </template>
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

    <Teleport to="body">
      <div
        v-if="isContratPreviewOpen"
        class="fixed inset-0 z-[10050] flex items-center justify-center bg-[#140C44]/50 px-2 py-6 backdrop-blur-md sm:px-4"
        @click.self="closeContratPreview"
      >
        <div class="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF0F6] px-4 py-3">
            <h4 class="min-w-0 flex-1 truncate text-sm font-semibold text-[#020B51]">
              Contrat — {{ detail?.contrat?.reference || detail?.nom || 'PDF' }}
            </h4>
            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                class="rounded-full border border-[#020B51] px-3 py-1.5 text-sm font-semibold text-[#020B51] transition hover:bg-[#F7F8FC] disabled:opacity-50"
                :disabled="!contratPreviewUrl || contratPreviewLoading"
                @click="downloadContrat"
              >
                Télécharger
              </button>
              <button
                type="button"
                class="rounded-full border border-[#E2E5EF] px-3 py-1.5 text-sm font-semibold text-[#5B6180] transition hover:bg-[#F7F8FC]"
                @click="closeContratPreview"
              >
                Fermer
              </button>
            </div>
          </div>
          <div class="min-h-[50vh] flex-1 overflow-auto bg-[#F7F8FC]">
            <div
              v-if="contratPreviewLoading"
              class="flex min-h-[50vh] items-center justify-center text-sm text-[#5B6180]"
            >
              Chargement du contrat…
            </div>
            <p
              v-else-if="contratPreviewError"
              class="px-4 py-10 text-center text-sm text-[#C81E1E]"
            >
              {{ contratPreviewError }}
            </p>
            <iframe
              v-else-if="contratPreviewUrl"
              :src="contratPreviewUrl"
              class="h-[min(85vh,800px)] min-h-[min(85vh,800px)] w-full border-0 bg-white"
              title="Aperçu du contrat"
            />
          </div>
        </div>
      </div>
    </Teleport>

    <div
      v-if="editOpen && detail"
      class="fixed inset-0 z-[70] flex items-center justify-center bg-[#140C44]/45 p-4 backdrop-blur-sm"
      @click.self="editOpen = false"
    >
      <form class="w-full max-w-lg rounded-[24px] bg-white p-6 shadow-xl" @submit.prevent="saveEdit">
        <h3 class="text-lg font-bold text-[#020B51]">Modifier l’entreprise</h3>
        <div class="mt-4 grid gap-3 sm:grid-cols-2">
          <label class="block text-sm font-semibold text-[#020B51] sm:col-span-2">
            Raison sociale
            <input v-model="editForm.nom" required class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]">
          </label>
          <label class="block text-sm font-semibold text-[#020B51]">
            Secteur
            <input v-model="editForm.secteur" class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]">
          </label>
          <label class="block text-sm font-semibold text-[#020B51]">
            Téléphone
            <input v-model="editForm.telephone" class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]">
          </label>
          <label class="block text-sm font-semibold text-[#020B51] sm:col-span-2">
            Adresse
            <input v-model="editForm.adresse" class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]">
          </label>
          <label class="block text-sm font-semibold text-[#020B51]">
            Responsable
            <input v-model="editForm.representant" class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]">
          </label>
          <label class="block text-sm font-semibold text-[#020B51]">
            Fonction
            <input v-model="editForm.fonction" class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]">
          </label>
          <label class="block text-sm font-semibold text-[#020B51] sm:col-span-2">
            E-mail contact
            <input v-model="editForm.emailContact" type="email" class="mt-1.5 h-11 w-full rounded-[14px] border border-[#E2E5EF] px-3.5 text-sm outline-none focus:border-[#020B51]">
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
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { fetchAdminApi } = useAdminFetch()

type Detail = {
  id: string
  nom: string
  slug: string
  secteur: string
  adresse: string
  telephone: string
  emailContact: string
  email: string
  representant: string
  fonction: string
  ninea: string
  actif: boolean
  servicesSuspended: boolean
  statut: 'Actif' | 'Suspendu' | 'Désactivé'
  createdAt: string
  offre: { name?: string; price?: number | null } | null
  quota: { used: number; max: number | null }
  sites: Array<{ id: string; nom: string; ville: string }>
  demandes: Array<{
    id: string
    titre: string
    siteNom: string | null
    statut: string
    createdAt: string
  }>
  factures: Array<{
    id: string
    reference: string
    periodLabel: string
    amountTtc: number
    resteAPayer: number
    statut: string
  }>
  payments: Array<{ id: string; date: string; inv: string; method: string; amt: number }>
  stats: { demandes: number; terminees: number; sites: number; factures: number }
  finances: { totalFacture: number; montantPaye: number; resteAPayer: number }
  historique: Array<{ at: string; label: string; type: string }>
  contrat?: {
    souscriptionId: string
    reference: string
    statut: string
    contratUrl: string | null
    contratEnvoyeAt: string | null
    contratSigneAt: string | null
    signatureNom: string | null
    signatureUrl: string | null
  } | null
}

type TabKey = 'fiche' | 'demandes' | 'factures' | 'contrat' | 'historique'

const detail = ref<Detail | null>(null)
const loading = ref(true)
const loadError = ref('')
const activeTab = ref<TabKey>('fiche')
const statutBusy = ref(false)
const editOpen = ref(false)
const editBusy = ref(false)
const editError = ref('')
const editForm = reactive({
  nom: '',
  secteur: '',
  adresse: '',
  telephone: '',
  emailContact: '',
  representant: '',
  fonction: '',
})

const isContratPreviewOpen = ref(false)
const contratPreviewLoading = ref(false)
const contratPreviewError = ref('')
const contratPreviewUrl = ref('')
const contratPreviewObjectUrl = ref<string | null>(null)
const contratPreviewBytes = ref<ArrayBuffer | null>(null)

const tabs = computed(() => [
  { key: 'fiche' as const, label: 'Fiche', count: null as number | null },
  { key: 'demandes' as const, label: 'Demandes', count: detail.value?.stats.demandes ?? 0 },
  {
    key: 'factures' as const,
    label: 'Factures et paiements',
    count: detail.value?.stats.factures ?? 0,
  },
  { key: 'contrat' as const, label: 'Contrat', count: null },
  { key: 'historique' as const, label: 'Historique', count: null },
])

const adminRows = computed(() => {
  if (!detail.value) return []
  return [
    { label: 'Raison sociale', value: detail.value.nom || '—' },
    { label: 'NINEA', value: detail.value.ninea || '—' },
    { label: 'Secteur', value: detail.value.secteur || '—' },
    { label: 'Adresse', value: detail.value.adresse || '—' },
    { label: 'Client depuis', value: formatLongDate(detail.value.createdAt) },
  ]
})

const contactRows = computed(() => {
  if (!detail.value) return []
  return [
    { label: 'Responsable', value: detail.value.representant || '—' },
    { label: 'Fonction', value: detail.value.fonction || '—' },
    { label: 'E-mail', value: detail.value.emailContact || detail.value.email || '—' },
    { label: 'Téléphone', value: detail.value.telephone || '—' },
  ]
})

const quotaPercent = computed(() => {
  const max = detail.value?.quota.max
  const used = detail.value?.quota.used ?? 0
  if (max == null || max <= 0) return used > 0 ? 35 : 0
  return Math.min(100, Math.round((used / max) * 100))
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
  try {
    const id = String(route.params.id || '')
    const response = await fetchAdminApi<unknown>(`/admin/entreprises-comptes/${id}`)
    detail.value = unwrap(response)
    if (!detail.value) throw new Error('empty')
    syncEditForm()
  } catch (error) {
    console.error(error)
    detail.value = null
    loadError.value = 'Impossible de charger le détail entreprise.'
  } finally {
    loading.value = false
  }
}

function syncEditForm() {
  if (!detail.value) return
  editForm.nom = detail.value.nom
  editForm.secteur = detail.value.secteur
  editForm.adresse = detail.value.adresse
  editForm.telephone = detail.value.telephone
  editForm.emailContact = detail.value.emailContact || detail.value.email
  editForm.representant = detail.value.representant
  editForm.fonction = detail.value.fonction
}

async function setStatut(body: { actif?: boolean; servicesSuspended?: boolean }) {
  if (!detail.value || statutBusy.value) return
  statutBusy.value = true
  try {
    const response = await fetchAdminApi<unknown>(
      `/admin/entreprises-comptes/${detail.value.id}/statut`,
      { body },
      'PATCH',
    )
    detail.value = unwrap(response) ?? detail.value
    syncEditForm()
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
      `/admin/entreprises-comptes/${detail.value.id}`,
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

function statutClass(statut: string) {
  if (statut === 'Actif') return 'bg-[#E7F7EE] text-[#127A45]'
  if (statut === 'Suspendu') return 'bg-[#FFF1E0] text-[#C45C12]'
  return 'bg-[#EEF0F4] text-[#5B6180]'
}

function statutDot(statut: string) {
  if (statut === 'Actif') return 'bg-[#22A35A]'
  if (statut === 'Suspendu') return 'bg-[#E67E22]'
  return 'bg-[#8B8EA3]'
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

function contratStatutLabel(statut: string) {
  switch (statut) {
    case 'CONTRAT_ENVOYE':
      return 'Contrat à signer'
    case 'CONTRAT_SIGNE':
      return 'Contrat signé'
    case 'ACTIVE':
      return 'Espace actif'
    case 'ACCEPTEE':
      return 'Accepté'
    default:
      return statut || '—'
  }
}

async function openContratPreview() {
  const rawUrl = (detail.value?.contrat?.contratUrl || '').trim()
  contratPreviewError.value = ''
  contratPreviewLoading.value = true
  isContratPreviewOpen.value = true
  if (contratPreviewObjectUrl.value) {
    URL.revokeObjectURL(contratPreviewObjectUrl.value)
    contratPreviewObjectUrl.value = null
  }
  contratPreviewBytes.value = null
  contratPreviewUrl.value = ''
  if (!rawUrl) {
    contratPreviewError.value = 'Contrat introuvable.'
    contratPreviewLoading.value = false
    return
  }
  try {
    if (!import.meta.client) return
    const proxyUrl = `/api/document-preview?url=${encodeURIComponent(rawUrl)}`
    const res = await fetch(proxyUrl, { credentials: 'same-origin' })
    if (!res.ok) throw new Error(`Proxy ${res.status}`)
    const ab = await res.arrayBuffer()
    if (ab.byteLength === 0) throw new Error('Fichier vide')
    contratPreviewBytes.value = ab
    const blob = new Blob([ab], { type: 'application/pdf' })
    const objectUrl = URL.createObjectURL(blob)
    contratPreviewObjectUrl.value = objectUrl
    contratPreviewUrl.value = objectUrl
  } catch {
    contratPreviewError.value = 'Impossible d’afficher le contrat.'
  } finally {
    contratPreviewLoading.value = false
  }
}

function closeContratPreview() {
  isContratPreviewOpen.value = false
  contratPreviewLoading.value = false
  contratPreviewError.value = ''
  if (contratPreviewObjectUrl.value) {
    URL.revokeObjectURL(contratPreviewObjectUrl.value)
    contratPreviewObjectUrl.value = null
  }
  contratPreviewUrl.value = ''
  contratPreviewBytes.value = null
}

function downloadContrat() {
  if (!import.meta.client || !contratPreviewBytes.value) return
  const name = `contrat-${detail.value?.contrat?.reference || detail.value?.slug || 'entreprise'}.pdf`
  const blob = new Blob([contratPreviewBytes.value], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

watch(
  () => route.params.id,
  () => {
    closeContratPreview()
    void load()
  },
)

onMounted(load)

onBeforeUnmount(() => {
  closeContratPreview()
})

useHead({
  title: computed(() => (detail.value ? detail.value.nom : 'Détail entreprise')),
})
</script>
