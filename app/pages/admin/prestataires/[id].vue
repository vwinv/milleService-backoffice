<template>
  <div class="space-y-5">
    <NuxtLink
      to="/admin/prestataires"
      class="inline-flex items-center gap-2 text-sm font-semibold text-[#020B51] hover:underline"
    >
      ← Retour aux prestataires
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

    <template v-else-if="p">
      <!-- En-tête -->
      <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div class="min-w-0">
          <span
            class="inline-flex items-center gap-2 rounded-full border border-[#E4E6F0] bg-white px-3.5 py-[7px] text-[12px] font-semibold text-[#5B6180]"
          >
            <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
            Prestataire
          </span>
          <div class="mt-2.5 flex items-center gap-3">
            <div
              class="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8EEFF] text-sm font-bold text-[#020B51]"
            >
              <img
                v-if="p.avatarUrl && !headerAvatarFailed"
                :src="p.avatarUrl"
                alt=""
                class="h-full w-full object-cover"
                @error="headerAvatarFailed = true"
              >
              <span v-else>{{ initials }}</span>
            </div>
            <div class="min-w-0">
              <h1 class="text-[28px] font-bold leading-tight text-[#020B51] sm:text-[34px]">
                {{ p.nom }}
              </h1>
              <p class="mt-0.5 text-sm text-[#FFC000]">
                {{ renderStars(p.noteMoyenne) }}
                <span class="text-[#8B8EA3]">({{ p.nbAvis }})</span>
              </p>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span
            class="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold"
            :class="p.actif ? 'bg-[#E7F7EE] text-[#127A45]' : 'bg-[#EEF0F4] text-[#5B6180]'"
          >
            <i
              class="h-2 w-2 rounded-full"
              :class="p.actif ? 'bg-[#22A35A]' : 'bg-[#8B8EA3]'"
              aria-hidden="true"
            />
            {{ p.actif ? 'Actif' : 'Inactif' }}
          </span>
          <button
            type="button"
            class="rounded-full border border-[#020B51] bg-white px-4 py-2.5 text-sm font-semibold text-[#020B51] disabled:opacity-40"
            :disabled="(p.points ?? 0) < 1 || giftSaving"
            @click="openGiftModal"
          >
            Distribuer un cadeau
          </button>
          <button
            v-if="p.actif"
            type="button"
            class="rounded-full bg-[#5B6B8C] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            :disabled="prestataireToggleLoading"
            @click="togglePrestataireActif"
          >
            Désactiver
          </button>
          <button
            v-else
            type="button"
            class="rounded-full bg-[#020B51] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            :disabled="prestataireToggleLoading"
            @click="togglePrestataireActif"
          >
            Activer
          </button>
          <button
            type="button"
            class="rounded-full border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
            :disabled="deletingPrestataire"
            @click="confirmDeletePrestataire"
          >
            {{ deletingPrestataire ? 'Suppression…' : 'Supprimer' }}
          </button>
        </div>
      </div>

      <p v-if="actifToggleError" class="text-sm text-amber-800">{{ actifToggleError }}</p>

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
          <h2 class="text-lg font-bold text-[#020B51]">Informations</h2>
          <dl class="mt-4 divide-y divide-[#EEF0F6] text-sm">
            <div v-for="row in infoRows" :key="row.label" class="flex justify-between gap-4 py-3">
              <dt class="text-[#8B8EA3]">{{ row.label }}</dt>
              <dd class="max-w-[60%] whitespace-pre-wrap break-words text-right font-semibold text-[#020B51]">{{ row.value }}</dd>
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
              v-if="phoneDigits(p.telephone)"
              :href="telHref(p.telephone!)"
              class="inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2.5 text-sm font-semibold text-white"
            >
              Appeler
            </a>
            <a
              v-if="phoneDigits(p.telephone)"
              :href="whatsappHref(p.telephone!)"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white"
            >
              WhatsApp
            </a>
            <a
              v-if="phoneDigits(p.telephone)"
              :href="smsHref(p.telephone!)"
              class="inline-flex items-center gap-2 rounded-full border border-[#020B51] bg-white px-4 py-2.5 text-sm font-semibold text-[#020B51]"
            >
              SMS
            </a>
          </div>
        </section>

        <div class="space-y-4">
          <section class="rounded-[24px] bg-[#020B51] p-5 text-white sm:p-6">
            <p class="text-sm font-semibold text-[#C9CFF0]">Activité</p>
            <div class="mt-4">
              <p class="text-xl font-bold">{{ formatInt(p.points ?? 0) }} points</p>
              <p class="mt-1 text-sm text-[#C9CFF0]">
                Code parrainage · {{ p.codeParrainage || '—' }}
              </p>
            </div>
            <div class="mt-5 flex items-center justify-between text-sm">
              <span class="text-[#C9CFF0]">Note moyenne</span>
              <span class="font-bold">{{ (p.noteMoyenne ?? 0).toFixed(1) }} / 5 ({{ p.nbAvis }})</span>
            </div>
          </section>

          <section v-if="p.services?.length" class="admin-table-card p-5 sm:p-6">
            <h2 class="text-lg font-bold text-[#020B51]">Services</h2>
            <div class="mt-4 flex flex-wrap gap-2">
              <span
                v-for="s in p.services"
                :key="s.id"
                class="inline-flex rounded-full bg-[#F3F5FC] px-3 py-1 text-xs font-semibold text-[#020B51]"
              >
                {{ s.libelle }}
              </span>
            </div>
          </section>
        </div>
      </div>

      <!-- Abonnement -->
      <section v-else-if="activeTab === 'abonnement'" class="admin-table-card p-5 sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-lg font-bold text-[#020B51]">Abonnement</h2>
          <button
            type="button"
            class="rounded-full bg-[#020B51] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            :disabled="abonnementPaymentSaving"
            @click="openAbonnementModal"
          >
            {{ abonnementActionLabel }}
          </button>
        </div>
        <dl v-if="p.abonnementCourant" class="mt-4 divide-y divide-[#EEF0F6] text-sm">
          <div class="flex justify-between gap-4 py-3">
            <dt class="text-[#8B8EA3]">Offre</dt>
            <dd class="text-right font-semibold text-[#020B51]">{{ p.abonnementCourant.offreLibelle }}</dd>
          </div>
          <div class="flex justify-between gap-4 py-3">
            <dt class="text-[#8B8EA3]">Tarif</dt>
            <dd class="text-right font-semibold text-[#020B51]">
              {{ formatMoney(p.abonnementCourant.offrePrix) }} · {{ p.abonnementCourant.dureeMois }} mois
            </dd>
          </div>
          <div class="flex justify-between gap-4 py-3">
            <dt class="text-[#8B8EA3]">Début</dt>
            <dd class="text-right font-semibold text-[#020B51]">{{ formatDate(p.abonnementCourant.dateDebut) }}</dd>
          </div>
          <div class="flex justify-between gap-4 py-3">
            <dt class="text-[#8B8EA3]">Fin prévue</dt>
            <dd class="text-right font-semibold text-[#020B51]">{{ formatDate(p.abonnementCourant.dateFin) }}</dd>
          </div>
          <div class="flex items-center justify-between gap-4 py-3">
            <dt class="text-[#8B8EA3]">Statut</dt>
            <dd>
              <span
                class="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold"
                :class="abonnementStatutBadgeClass(p.abonnementCourant.statutAffichage)"
              >
                <i
                  class="h-2 w-2 rounded-full"
                  :class="abonnementStatutDotClass(p.abonnementCourant.statutAffichage)"
                  aria-hidden="true"
                />
                {{ abonnementStatutLabel(p.abonnementCourant.statutAffichage) }}
              </span>
            </dd>
          </div>
        </dl>
        <p v-else class="mt-4 text-sm text-[#8B8EA3]">Aucun abonnement enregistré pour ce prestataire.</p>
      </section>

      <!-- Wallet -->
      <div v-else-if="activeTab === 'wallet'" class="space-y-4">
        <section class="admin-table-card p-5 sm:p-6">
          <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-lg font-bold text-[#020B51]">Wallet</h2>
            <button
              type="button"
              class="rounded-full p-2 text-[#8B8EA3] hover:bg-[#F3F5FC]"
              :title="walletBalanceVisible ? 'Masquer le solde' : 'Afficher le solde'"
              @click="walletBalanceVisible = !walletBalanceVisible"
            >
              <svg
                v-if="walletBalanceVisible"
                class="h-5 w-5"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <svg v-else class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.289m-2.06 2.06l5.303 5.304M12 12h.01M18 12h.01M21 12c-1.274 4.057-5.064 7-9.542 7-1.259 0-2.47-.23-3.59-.646m-4.888-1.438A9.953 9.953 0 013 12c0-1.37.276-2.68.775-3.87" />
              </svg>
            </button>
          </div>
          <div class="flex min-h-[120px] flex-col items-center justify-center rounded-[20px] bg-[#020B51] px-4 py-8 text-center text-white">
            <p class="text-2xl font-bold tracking-tight sm:text-3xl">
              <template v-if="walletBalanceVisible">{{ formatMoney(p.walletBalance) }}</template>
              <template v-else>••••••</template>
            </p>
            <p class="mt-1 text-xs text-[#C9CFF0]">Solde prestataire</p>
            <p
              class="mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold"
              :class="
                p.walletStatutPrestataire === 'BLOQUE'
                  ? 'bg-[#FFF4D6] text-[#8A5A00]'
                  : 'bg-[#E7F7EE] text-[#127A45]'
              "
            >
              <i
                class="h-2 w-2 rounded-full"
                :class="p.walletStatutPrestataire === 'BLOQUE' ? 'bg-[#FFC000]' : 'bg-[#22A35A]'"
                aria-hidden="true"
              />
              Wallet : {{ walletStatutLabel(p.walletStatutPrestataire) }}
            </p>
            <p v-if="p.walletBalancePlafond != null" class="mt-2 max-w-[320px] text-xs text-[#C9CFF0]">
              Solde maximal : {{ formatMoney(p.walletBalancePlafond) }} (le solde ne peut pas le dépasser)
            </p>
          </div>
          <div class="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              class="rounded-full bg-[#020B51] px-4 py-2.5 text-sm font-semibold text-white"
              @click="openPlafondModal"
            >
              Plafonner
            </button>
            <button
              type="button"
              class="rounded-full bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-50"
              :disabled="walletStatutSaving"
              @click="toggleWalletGel"
            >
              {{ p.walletStatutPrestataire === 'BLOQUE' ? 'Dégeler' : 'Geler' }}
            </button>
          </div>
        </section>

        <section class="admin-table-card p-5 sm:p-6">
          <h2 class="text-lg font-bold text-[#020B51]">Transactions (paiements particuliers)</h2>
          <div v-if="walletTxLoading" class="py-8 text-center text-sm text-[#8B8EA3]">
            Chargement…
          </div>
          <div
            v-else-if="walletTxError"
            class="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
          >
            {{ walletTxError }}
          </div>
          <div v-else-if="!walletTxRows.length" class="py-6 text-center text-sm text-[#8B8EA3]">
            Aucune transaction pour ce prestataire.
          </div>
          <div v-else class="admin-table-wrap mt-4 max-h-[min(480px,60vh)] overflow-auto">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Client</th>
                  <th>Prestation</th>
                  <th class="text-right">Montant</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in walletTxRows" :key="row.id">
                  <td class="whitespace-nowrap text-[#5B6180]">{{ formatDateTime(row.date) }}</td>
                  <td class="max-w-[10rem] truncate font-semibold text-[#020B51]" :title="row.clientNom">{{ row.clientNom }}</td>
                  <td class="max-w-[14rem] truncate text-[#5B6180]" :title="row.serviceLibelle">{{ row.serviceLibelle }}</td>
                  <td class="whitespace-nowrap text-right font-semibold tabular-nums text-[#020B51]">{{ formatMoney(row.montant) }}</td>
                  <td>
                    <span class="inline-flex items-center gap-2 rounded-full bg-[#E7F7EE] px-3 py-1 text-xs font-semibold text-[#127A45]">
                      <i class="h-2 w-2 rounded-full bg-[#22A35A]" aria-hidden="true" />
                      {{ row.statut }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-if="walletTxTotal > walletTxRows.length" class="mt-2 text-xs text-[#8B8EA3]">
            Affichage de {{ walletTxRows.length }} sur {{ walletTxTotal }} écriture(s).
          </p>
        </section>
      </div>

      <!-- Documents -->
      <section v-else class="admin-table-card p-5 sm:p-6">
        <h2 class="text-lg font-bold text-[#020B51]">Documents</h2>
        <p class="mt-1 text-sm text-[#8B8EA3]">
          Pour valider le profil, seuls le CNI / Passeport (recto) et le CNI / Passeport (verso) sont obligatoires.
          Le certificat de résidence et le diplôme sont optionnels.
        </p>
        <div v-if="!p.documents.length" class="mt-4 text-sm text-[#8B8EA3]">Aucun document enregistré.</div>
        <div v-else class="mt-4 space-y-2">
          <article
            v-for="doc in p.documents"
            :key="doc.id"
            class="flex flex-wrap items-center justify-between gap-3 rounded-[16px] bg-[#F7F8FC] px-4 py-3"
          >
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <p class="truncate text-sm font-semibold text-[#020B51]">{{ doc.typeLibelle }}</p>
                <span
                  class="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                  :class="doc.obligatoire ? 'bg-[#020B51]/10 text-[#020B51]' : 'bg-[#EEF0F4] text-[#5B6180]'"
                >
                  {{ doc.obligatoire ? 'Obligatoire' : 'Optionnel' }}
                </span>
              </div>
              <p class="truncate text-xs text-[#8B8EA3]">{{ doc.nomFichier || doc.fichierUrl }}</p>
              <button
                type="button"
                class="mt-1 text-left text-xs font-semibold text-[#020B51] underline-offset-2 hover:underline"
                @click="openDocumentPreview(doc)"
              >
                Voir le document
              </button>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <span
                class="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold"
                :class="statusChipClass(doc.statut)"
              >
                <i class="h-2 w-2 rounded-full" :class="statusDotClass(doc.statut)" aria-hidden="true" />
                {{ doc.statut }}
              </span>
              <AdminActionButton
                variant="success"
                class="border border-emerald-600 bg-transparent px-3 py-1 text-xs text-emerald-700 hover:bg-emerald-600 hover:text-white"
                :loading="validatingDocumentId === doc.id"
                :disabled="doc.statut === 'VALIDE' || docActionLoadingId === doc.id"
                @click="validateDocument(doc.id)"
              >
                {{ validatingDocumentId === doc.id ? '…' : 'Valider' }}
              </AdminActionButton>
              <AdminActionButton
                variant="danger"
                class="border border-rose-600 bg-transparent px-3 py-1 text-xs text-rose-700 hover:bg-rose-600 hover:text-white"
                :disabled="doc.statut === 'VALIDE' || docActionLoadingId === doc.id"
                @click="openRejectDocumentModal(doc)"
              >
                Rejeter
              </AdminActionButton>
              <AdminActionButton
                variant="ghost"
                class="p-2 text-rose-600 hover:bg-rose-50"
                title="Supprimer ce document"
                :loading="deletingDocumentId === doc.id"
                @click="deleteDocument(doc)"
              >
                <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </AdminActionButton>
            </div>
          </article>
        </div>
      </section>
    </template>

    <!-- Refus document -->
    <div
      v-if="rejectDocumentModalOpen"
      class="fixed inset-0 z-[75] flex items-center justify-center bg-[#140C44]/50 px-4 py-6 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      @click.self="closeRejectDocumentModal"
    >
      <div class="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
        <h4 class="text-base font-semibold text-slate-900">Rejeter le document</h4>
        <p class="mt-1 text-sm text-slate-500">Motif de refus (min. 3 caractères).</p>
        <textarea
          v-model="rejectDocumentMotif"
          rows="4"
          class="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-[#020B51]/40"
        ></textarea>
        <p v-if="rejectDocumentError" class="mt-2 text-sm text-rose-600">{{ rejectDocumentError }}</p>
        <div class="mt-4 flex justify-end gap-2">
          <button
            type="button"
            class="rounded-full border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
            :disabled="rejectDocumentSubmitting"
            @click="closeRejectDocumentModal"
          >
            Annuler
          </button>
          <AdminActionButton
            variant="danger"
            :loading="rejectDocumentSubmitting"
            @click="confirmRejectDocument"
          >
            {{ rejectDocumentSubmitting ? 'Envoi…' : 'Confirmer' }}
          </AdminActionButton>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="isDocumentPreviewOpen"
        class="fixed inset-0 z-[10050] flex items-center justify-center bg-[#140C44]/50 px-2 py-6 backdrop-blur-md sm:px-4"
        @click.self="closeDocumentPreview"
      >
        <div class="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
            <h4 class="min-w-0 flex-1 truncate text-sm font-semibold text-slate-900">{{ documentPreviewTitle }}</h4>
            <button
              type="button"
              class="rounded-full border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
              @click="closeDocumentPreview"
            >
              Fermer
            </button>
          </div>
          <div class="min-h-[50vh] flex-1 overflow-auto bg-slate-100">
            <div v-if="documentPreviewLoading" class="flex min-h-[50vh] items-center justify-center text-sm text-slate-600">
              Chargement…
            </div>
            <p v-else-if="documentPreviewError" class="px-4 py-10 text-center text-sm text-rose-600">{{ documentPreviewError }}</p>
            <template v-else>
              <img
                v-if="documentPreviewKind === 'image'"
                :src="documentPreviewUrl"
                :alt="documentPreviewTitle"
                class="mx-auto block max-h-[85vh] w-auto object-contain"
              />
              <iframe
                v-else-if="documentPreviewKind === 'pdf'"
                :src="documentPreviewSrc"
                class="min-h-[min(85vh,800px)] h-[min(85vh,800px)] w-full border-0 bg-white"
                title="Aperçu PDF"
              />
              <iframe
                v-else
                :src="documentPreviewSrc"
                class="h-[min(85vh,800px)] min-h-[40vh] w-full border-0 bg-white"
                title="Aperçu"
              ></iframe>
            </template>
          </div>
          <div v-if="documentPreviewOpenTabUrl && !documentPreviewLoading" class="border-t border-slate-200 bg-white px-4 py-3 text-center">
            <a
              :href="documentPreviewOpenTabUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="text-sm font-medium text-[#020B51] underline"
            >
              Ouvrir dans un nouvel onglet
            </a>
          </div>
        </div>
      </div>
    </Teleport>

    <Teleport to="body">
      <div
        v-if="plafondModalOpen"
        class="fixed inset-0 z-[10040] flex items-center justify-center bg-[#140C44]/50 px-4 py-8 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="plafond-modal-title"
        @click.self="closePlafondModal"
      >
        <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
          <div class="flex items-start justify-between gap-3">
            <h2 id="plafond-modal-title" class="text-lg font-semibold text-slate-900">Plafonner</h2>
            <button
              type="button"
              class="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              aria-label="Fermer"
              @click="closePlafondModal"
            >
              <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <label class="mt-5 block">
            <span class="text-sm font-medium text-slate-700">Solde maximal du wallet (FCFA)</span>
            <input
              v-model="plafondInput"
              type="text"
              inputmode="decimal"
              autocomplete="off"
              placeholder="500 000"
              class="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-[#020B51]/40"
              @keydown.enter.prevent="submitPlafond"
            />
            <span class="mt-1 block text-xs text-slate-500">
              Après un crédit (prestation, etc.), le solde ne pourra jamais dépasser ce montant.
            </span>
          </label>
          <p v-if="plafondModalError" class="mt-3 text-sm text-rose-600">{{ plafondModalError }}</p>
          <AdminActionButton
            class="mt-6 w-full py-3"
            block
            :loading="plafondSaving"
            @click="submitPlafond"
          >
            {{ plafondSaving ? 'Envoi…' : 'Appliquer' }}
          </AdminActionButton>
          <button
            v-if="p?.walletBalancePlafond != null"
            type="button"
            class="mt-3 w-full text-center text-sm font-medium text-slate-600 underline-offset-2 hover:text-rose-600 hover:underline disabled:opacity-50"
            :disabled="plafondSaving"
            @click="removePlafond"
          >
            Retirer le plafond
          </button>
        </div>
      </div>
    </Teleport>

    <Teleport to="body">
      <div
        v-if="abonnementModalOpen"
        class="fixed inset-0 z-[10050] flex items-center justify-center bg-[#140C44]/50 p-4 backdrop-blur-md"
        @click.self="closeAbonnementModal"
      >
        <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
          <h3 class="text-lg font-semibold text-slate-800">
            {{ p?.abonnementCourant ? "Renouveler l'abonnement" : 'Créer un abonnement' }}
          </h3>
          <p v-if="p" class="mt-1 text-sm text-slate-500">{{ p.nom }}</p>

          <div class="mt-4">
            <label class="mb-2 block text-sm font-medium text-slate-600">Offre</label>
            <select
              v-model="abonnementOffreId"
              class="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#020B51]"
            >
              <option value="" disabled>Choisir une offre</option>
              <option v-for="o in abonnementOffres" :key="o.id" :value="o.id">
                {{ o.libelle }} — {{ formatMoney(o.prix) }} ({{ o.dureeMois }} mois)
              </option>
            </select>
          </div>

          <div class="mt-4">
            <p class="mb-2 text-sm font-medium text-slate-600">Moyen de paiement</p>
            <div class="grid grid-cols-3 gap-2">
              <button
                v-for="opt in abonnementPaymentMethods"
                :key="opt.value"
                type="button"
                class="rounded-xl border px-3 py-2.5 text-sm font-semibold transition"
                :class="
                  abonnementPaymentMethod === opt.value
                    ? 'border-rose-600 bg-rose-50 text-rose-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                "
                @click="abonnementPaymentMethod = opt.value"
              >
                {{ opt.label }}
              </button>
            </div>
          </div>

          <div v-if="abonnementPaymentMethod !== 'cash'" class="mt-4">
            <label class="mb-2 block text-sm font-medium text-slate-600">
              Téléphone {{ abonnementPaymentMethod === 'wave_sn' ? 'Wave' : 'Orange Money' }}
            </label>
            <input
              v-model="abonnementPaymentPhone"
              type="tel"
              class="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#020B51]"
              :placeholder="p?.telephone?.trim() || 'Ex. 771234567'"
            />
          </div>

          <p
            v-if="abonnementPaymentWaiting"
            class="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"
          >
            En attente de confirmation du paiement sur le téléphone du prestataire…
          </p>
          <p v-if="abonnementPaymentInfo" class="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {{ abonnementPaymentInfo }}
          </p>
          <p v-if="abonnementPaymentError" class="mt-3 text-sm text-rose-600">{{ abonnementPaymentError }}</p>

          <div class="mt-6 flex justify-end gap-2">
            <button
              type="button"
              class="rounded-full px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              :disabled="abonnementPaymentSaving || abonnementPaymentWaiting"
              @click="closeAbonnementModal"
            >
              {{ abonnementPaymentInfo || abonnementPaymentWaiting ? 'Fermer' : 'Annuler' }}
            </button>
            <AdminActionButton
              v-if="!abonnementPaymentInfo && !abonnementPaymentWaiting"
              variant="danger"
              :loading="abonnementPaymentSaving"
              :disabled="!canSubmitAbonnement"
              @click="submitAbonnement"
            >
              {{ abonnementPaymentSaving ? 'Traitement…' : abonnementConfirmLabel }}
            </AdminActionButton>
          </div>
        </div>
      </div>
    </Teleport>

    <div
      v-if="giftModalOpen && p"
      class="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4"
      @click.self="giftModalOpen = false"
    >
      <form class="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl" @submit.prevent="submitGift">
        <h3 class="text-lg font-semibold text-slate-800">
          Cadeau pour {{ p.nom }}
        </h3>
        <p class="mt-1 text-sm text-slate-500">{{ p.points ?? 0 }} points disponibles</p>
        <label class="mt-4 block text-sm font-medium text-slate-700">
          Cadeau
          <input
            v-model="giftLabel"
            type="text"
            required
            minlength="2"
            class="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
            placeholder="Bon d'achat, lot..."
          />
        </label>
        <label class="mt-3 block text-sm font-medium text-slate-700">
          Points à retirer
          <input
            v-model.number="giftPoints"
            type="number"
            min="1"
            :max="p.points ?? 1"
            required
            class="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
          />
        </label>
        <p v-if="giftError" class="mt-3 text-sm text-rose-600">{{ giftError }}</p>
        <div class="mt-5 flex justify-end gap-2">
          <button
            type="button"
            class="rounded-full px-4 py-2 text-sm font-semibold text-slate-600"
            @click="giftModalOpen = false"
          >
            Annuler
          </button>
          <button
            type="submit"
            class="rounded-full bg-[#020B51] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
            :disabled="giftSaving"
          >
            Enregistrer
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { fetchAdminApi } = useAdminFetch()

type PrestataireDocument = {
  id: string
  typeCode: string
  typeLibelle: string
  obligatoire: boolean
  statut: 'EN_ATTENTE' | 'VALIDE' | 'REFUSE'
  motifRefus?: string | null
  fichierUrl: string
  nomFichier?: string | null
  updatedAt: string
}

type PrestataireDetails = {
  id: string
  nom: string
  email: string
  telephone: string
  adresse: string
  bio: string
  avatarUrl: string | null
  actif: boolean
  statutVerification: string
  dateAdhesion: string
  points?: number
  codeParrainage?: string
  metier: string
  noteMoyenne: number
  nbAvis: number
  walletBalance: number
  walletStatutPrestataire?: 'ACTIF' | 'BLOQUE'
  walletBalancePlafond?: number | null
  services: Array<{ id: string; libelle: string }>
  documents: PrestataireDocument[]
  abonnementCourant?: AbonnementCourant | null
}

type AbonnementCourant = {
  id: string
  offreId: string
  offreLibelle: string
  offrePrix: number
  dureeMois: number
  dateDebut: string
  dateFin: string
  statutAffichage: 'ACTIF' | 'EXPIRE' | 'ANNULE'
}

type AbonnementOffreOption = {
  id: string
  libelle: string
  prix: number
  dureeMois: number
  actif: boolean
}

type AbonnementPaymentMethod = 'cash' | 'wave_sn' | 'orange_money_sn'

const id = computed(() => String(route.params.id || ''))

const loading = ref(true)
const loadError = ref('')
const deletingPrestataire = ref(false)
const p = ref<PrestataireDetails | null>(null)
const headerAvatarFailed = ref(false)
const walletBalanceVisible = ref(true)
const walletManageOpen = ref(false)
type WalletPrestationTxRow = {
  id: string
  date: string
  montant: number
  clientNom: string
  serviceLibelle: string
  statut: string
}
const walletTxRows = ref<WalletPrestationTxRow[]>([])
const walletTxTotal = ref(0)
const walletTxLoading = ref(false)
const walletTxError = ref('')
const walletStatutSaving = ref(false)
const plafondModalOpen = ref(false)
const plafondInput = ref('')
const plafondSaving = ref(false)
const plafondModalError = ref('')
const documentsPanelOpen = ref(false)
const deleteHint = ref(false)

type TabKey = 'fiche' | 'abonnement' | 'wallet' | 'documents'
const activeTab = ref<TabKey>('fiche')

const tabs = computed(() => [
  { key: 'fiche' as const, label: 'Fiche', count: null as number | null },
  { key: 'abonnement' as const, label: 'Abonnement', count: null as number | null },
  { key: 'wallet' as const, label: 'Wallet', count: null as number | null },
  { key: 'documents' as const, label: 'Documents', count: p.value?.documents?.length ?? 0 },
])

const initials = computed(() => {
  const parts = (p.value?.nom ?? '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  return `${parts[0]![0] ?? ''}${parts.length > 1 ? parts[parts.length - 1]![0] ?? '' : ''}`.toUpperCase()
})

const infoRows = computed(() => {
  if (!p.value) return []
  return [
    { label: 'Nom', value: p.value.nom || '—' },
    { label: 'Métier', value: p.value.metier || '—' },
    { label: 'Adresse', value: formatAdresse(p.value.adresse) },
    { label: 'Date d\'adhésion', value: formatDate(p.value.dateAdhesion) },
    { label: 'Vérification', value: p.value.statutVerification || '—' },
  ]
})

const contactRows = computed(() => {
  if (!p.value) return []
  return [
    { label: 'E-mail', value: p.value.email || '—' },
    { label: 'Téléphone', value: p.value.telephone?.trim() || '—' },
  ]
})

const actifToggleError = ref('')
const prestataireToggleLoading = ref(false)

const giftModalOpen = ref(false)
const giftLabel = ref('')
const giftPoints = ref(1)
const giftError = ref('')
const giftSaving = ref(false)

function openGiftModal() {
  giftLabel.value = ''
  giftPoints.value = 1
  giftError.value = ''
  giftModalOpen.value = true
}

async function submitGift() {
  if (!p.value || giftSaving.value) return
  giftSaving.value = true
  giftError.value = ''
  try {
    await fetchAdminApi(
      `/admin/prestataires/${p.value.id}/cadeaux`,
      { body: { libelle: giftLabel.value.trim(), points: giftPoints.value } },
      'POST',
    )
    giftModalOpen.value = false
    await loadDetail()
  } catch (error) {
    giftError.value = extractApiMessage(error) || 'Le cadeau n’a pas pu être enregistré.'
  } finally {
    giftSaving.value = false
  }
}

const validatingDocumentId = ref<string | null>(null)
const deletingDocumentId = ref<string | null>(null)
const rejectDocumentModalOpen = ref(false)
const rejectDocumentTargetId = ref<string | null>(null)
const rejectDocumentMotif = ref('')
const rejectDocumentError = ref('')
const rejectDocumentSubmitting = ref(false)

const abonnementOffres = ref<AbonnementOffreOption[]>([])
const abonnementModalOpen = ref(false)
const abonnementOffreId = ref('')
const abonnementPaymentMethod = ref<AbonnementPaymentMethod>('cash')
const abonnementPaymentPhone = ref('')
const abonnementPaymentSaving = ref(false)
const abonnementPaymentWaiting = ref(false)
const abonnementPaymentError = ref('')
const abonnementPaymentInfo = ref('')
let abonnementPollAborted = false

const abonnementPaymentMethods: Array<{ value: AbonnementPaymentMethod; label: string }> = [
  { value: 'cash', label: 'Cash' },
  { value: 'wave_sn', label: 'Wave' },
  { value: 'orange_money_sn', label: 'Orange Money' },
]

const abonnementActionLabel = computed(() =>
  p.value?.abonnementCourant ? "Renouveler l'abonnement" : 'Créer un abonnement',
)

const canSubmitAbonnement = computed(() => {
  if (!abonnementOffreId.value) return false
  if (abonnementPaymentMethod.value === 'cash') return true
  const phone = abonnementPaymentPhone.value.replace(/\s+/g, '')
  return phone.length >= 8
})

const abonnementConfirmLabel = computed(() =>
  abonnementPaymentMethod.value === 'cash' ? 'Enregistrer le paiement' : 'Lancer le paiement',
)

const docActionLoadingId = computed(() => {
  if (validatingDocumentId.value) return validatingDocumentId.value
  if (rejectDocumentSubmitting.value && rejectDocumentTargetId.value) return rejectDocumentTargetId.value
  if (deletingDocumentId.value) return deletingDocumentId.value
  return null
})

async function loadDetail() {
  if (!id.value) return
  loading.value = true
  loadError.value = ''
  try {
    const response = await fetchAdminApi<{ data?: PrestataireDetails } | PrestataireDetails>(
      `/admin/prestataires/${id.value}`,
    )
    const raw = (response as { data?: PrestataireDetails })?.data ?? (response as PrestataireDetails)
    const statut = raw.walletStatutPrestataire === 'BLOQUE' ? 'BLOQUE' : 'ACTIF'
    const plafondRaw = raw.walletBalancePlafond
    let walletBalancePlafond: number | null = null
    if (plafondRaw != null && plafondRaw !== '') {
      const x = Number(plafondRaw)
      walletBalancePlafond = Number.isFinite(x) ? x : null
    }
    p.value = {
      ...raw,
      avatarUrl: raw.avatarUrl ?? null,
      walletBalance: Number(raw.walletBalance ?? 0),
      walletStatutPrestataire: statut,
      walletBalancePlafond,
      points: Number(raw.points ?? 0),
      codeParrainage: raw.codeParrainage ?? '',
      noteMoyenne: Number(raw.noteMoyenne ?? 0),
      nbAvis: Number(raw.nbAvis ?? 0),
      metier: raw.metier ?? '—',
      documents: raw.documents ?? [],
      abonnementCourant: raw.abonnementCourant ?? null,
    }
  } catch (e) {
    console.error(e)
    p.value = null
    loadError.value =
      extractApiMessage(e) || 'Prestataire introuvable ou erreur de chargement.'
  } finally {
    loading.value = false
  }
}

function unwrapPrestataireTransactionsPayload(response: unknown): {
  total?: number
  items?: WalletPrestationTxRow[]
} {
  if (!response || typeof response !== 'object') return {}
  const r = response as Record<string, unknown>
  const inner = r.data
  if (inner && typeof inner === 'object' && !Array.isArray(inner) && ('items' in inner || 'total' in inner)) {
    return inner as { total?: number; items?: WalletPrestationTxRow[] }
  }
  if ('items' in r || 'total' in r) {
    return r as { total?: number; items?: WalletPrestationTxRow[] }
  }
  return {}
}

async function loadWalletTransactions() {
  if (!p.value?.id) return
  walletTxLoading.value = true
  walletTxError.value = ''
  try {
    const response = await fetchAdminApi<unknown>(`/admin/prestataires/${p.value.id}/transactions`, {
      query: { limit: 100 },
    })
    const payload = unwrapPrestataireTransactionsPayload(response)
    const items = payload.items ?? []
    walletTxRows.value = items.map((row) => ({
      ...row,
      clientNom: row.clientNom?.trim() || '—',
      serviceLibelle: row.serviceLibelle?.trim() || '—',
      statut: row.statut || 'Payé',
    }))
    walletTxTotal.value = payload.total ?? items.length
  } catch (e) {
    console.error(e)
    walletTxError.value = 'Impossible de charger les transactions.'
    walletTxRows.value = []
    walletTxTotal.value = 0
  } finally {
    walletTxLoading.value = false
  }
}

function toggleWalletManage() {
  walletManageOpen.value = !walletManageOpen.value
}

watch(activeTab, (tab) => {
  walletManageOpen.value = tab === 'wallet'
})

watch(walletManageOpen, (open) => {
  if (open && p.value) {
    loadWalletTransactions()
  }
})

watch(id, () => {
  headerAvatarFailed.value = false
  walletManageOpen.value = false
  walletTxRows.value = []
  walletTxTotal.value = 0
  walletTxError.value = ''
  documentsPanelOpen.value = false
  deleteHint.value = false
  loadDetail()
}, { immediate: true })

function canActivate(): boolean {
  return p.value?.statutVerification === 'VERIFIE'
}

async function loadAbonnementOffres() {
  try {
    const response = await fetchAdminApi<unknown>('/admin/offres')
    const payload = unwrapAbonnementList<AbonnementOffreOption>(response)
    abonnementOffres.value = (payload.items ?? []).filter((o) => o.actif)
  } catch {
    abonnementOffres.value = []
  }
}

function unwrapAbonnementList<T>(response: unknown): { items?: T[] } {
  if (!response || typeof response !== 'object') return {}
  const r = response as Record<string, unknown>
  const inner = r.data
  if (inner && typeof inner === 'object' && !Array.isArray(inner)) {
    return inner as { items?: T[] }
  }
  return r as { items?: T[] }
}

function unwrapAbonnementPayload(response: unknown): Record<string, unknown> {
  if (!response || typeof response !== 'object') return {}
  const r = response as Record<string, unknown>
  const inner = r.data
  if (inner && typeof inner === 'object' && !Array.isArray(inner)) {
    return inner as Record<string, unknown>
  }
  return r
}

function abonnementSleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function abonnementStatutLabel(s: AbonnementCourant['statutAffichage']) {
  if (s === 'ACTIF') return 'Actif'
  if (s === 'ANNULE') return 'Annulé'
  return 'Expiré'
}

function abonnementStatutBadgeClass(s: AbonnementCourant['statutAffichage']) {
  if (s === 'ACTIF') return 'bg-[#E7F7EE] text-[#127A45]'
  if (s === 'ANNULE') return 'bg-[#EEF0F4] text-[#5B6180]'
  return 'bg-[#FFF4D6] text-[#8A5A00]'
}

function abonnementStatutDotClass(s: AbonnementCourant['statutAffichage']) {
  if (s === 'ACTIF') return 'bg-[#22A35A]'
  if (s === 'ANNULE') return 'bg-[#8B8EA3]'
  return 'bg-[#FFC000]'
}

async function openAbonnementModal() {
  if (!p.value) return
  abonnementPaymentError.value = ''
  abonnementPaymentInfo.value = ''
  abonnementPaymentWaiting.value = false
  abonnementPaymentMethod.value = 'cash'
  abonnementPaymentPhone.value = p.value.telephone?.trim() ?? ''
  abonnementOffreId.value = p.value.abonnementCourant?.offreId ?? ''
  if (!abonnementOffres.value.length) {
    await loadAbonnementOffres()
  }
  if (!abonnementOffreId.value && abonnementOffres.value[0]) {
    abonnementOffreId.value = abonnementOffres.value[0].id
  }
  abonnementModalOpen.value = true
}

function closeAbonnementModal() {
  if (abonnementPaymentSaving.value) return
  abonnementPollAborted = true
  abonnementPaymentWaiting.value = false
  abonnementModalOpen.value = false
  abonnementPaymentInfo.value = ''
}

async function pollAbonnementPaydunya(prestataireId: string, invoiceToken: string) {
  abonnementPollAborted = false
  abonnementPaymentWaiting.value = true
  abonnementPaymentError.value = ''
  try {
    for (let i = 0; i < 40; i++) {
      if (abonnementPollAborted) return
      const response = await fetchAdminApi<unknown>('/admin/abonnements/paydunya-invoice-paid', {
        query: { prestataireId, invoiceToken },
      })
      const payload = unwrapAbonnementPayload(response)
      if (payload.paid === true) {
        abonnementPaymentInfo.value =
          'Paiement confirmé. L’abonnement a été activé pour ce prestataire.'
        await loadDetail()
        return
      }
      await abonnementSleep(3000)
    }
    abonnementPaymentError.value =
      'Paiement non confirmé. Le prestataire doit valider sur son téléphone, ou réessayez plus tard.'
  } finally {
    abonnementPaymentWaiting.value = false
  }
}

async function submitAbonnement() {
  if (!p.value || !canSubmitAbonnement.value || abonnementPaymentSaving.value) return
  abonnementPaymentSaving.value = true
  abonnementPaymentError.value = ''
  abonnementPaymentInfo.value = ''
  const prestataireId = p.value.id
  try {
    const response = await fetchAdminApi<unknown>(
      `/admin/abonnements/${prestataireId}/enregistrer-paiement`,
      {
        body: {
          offreId: abonnementOffreId.value,
          method: abonnementPaymentMethod.value,
          ...(abonnementPaymentMethod.value !== 'cash'
            ? { telephone: abonnementPaymentPhone.value.replace(/\s+/g, '') }
            : {}),
        },
      },
      'POST',
    )
    const payload = unwrapAbonnementPayload(response)
    const paymentStatus = String(payload.paymentStatus ?? '')

    if (paymentStatus === 'pending_payment') {
      const invoiceToken = String(payload.invoiceToken ?? '').trim()
      if (!invoiceToken) {
        abonnementPaymentError.value = 'Réponse SamirPay incomplète (token manquant).'
        return
      }
      abonnementPaymentSaving.value = false
      await pollAbonnementPaydunya(prestataireId, invoiceToken)
      return
    }

    if (paymentStatus === 'completed') {
      abonnementPaymentInfo.value = 'Paiement cash enregistré. Abonnement activé.'
      await loadDetail()
      return
    }

    abonnementPaymentError.value = 'Réponse serveur inattendue.'
  } catch (e) {
    abonnementPaymentError.value = extractApiMessage(e) || 'Enregistrement impossible.'
  } finally {
    abonnementPaymentSaving.value = false
  }
}

async function confirmDeletePrestataire() {
  if (!p.value || deletingPrestataire.value) return
  const ok = window.confirm(
    `Supprimer définitivement le prestataire « ${p.value.nom} » et son compte ? Cette action est irréversible.`,
  )
  if (!ok) return
  deletingPrestataire.value = true
  try {
    await fetchAdminApi(`/admin/prestataires/${p.value.id}`, {}, 'DELETE')
    await navigateTo('/admin/prestataires')
  } catch (e) {
    console.error(e)
    window.alert(
      'Suppression impossible. Réessayez ou vérifiez les dépendances (prestations, abonnements, etc.).',
    )
  } finally {
    deletingPrestataire.value = false
  }
}

async function togglePrestataireActif() {
  if (!p.value || prestataireToggleLoading.value) return
  const next = !p.value.actif
  if (next && !canActivate()) {
    actifToggleError.value = 'Activation possible uniquement si le statut de vérification est « VERIFIE ».'
    return
  }
  actifToggleError.value = ''
  prestataireToggleLoading.value = true
  try {
    await fetchAdminApi(`/admin/prestataires/${p.value.id}/actif`, { body: { actif: next } }, 'PATCH')
    p.value.actif = next
  } catch (e) {
    actifToggleError.value = extractApiMessage(e) || 'Impossible de modifier le statut.'
  } finally {
    prestataireToggleLoading.value = false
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
function smsHref(phone: string) {
  const d = phoneDigits(phone)
  return d ? `sms:${d}` : '#'
}

function formatInt(value: number) {
  return new Intl.NumberFormat('fr-FR').format(value || 0)
}

function formatDate(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString('fr-FR')
}

function formatAdresse(value: string | null | undefined) {
  const t = value?.trim()
  return t && t.length > 0 ? t : '—'
}

function formatDateTime(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })
}

function formatMoney(value: number) {
  return `${new Intl.NumberFormat('fr-FR').format(value ?? 0)} FCFA`
}

function renderStars(note: number) {
  const rounded = Math.max(0, Math.min(5, Math.round(note || 0)))
  return `${'★'.repeat(rounded)}${'☆'.repeat(5 - rounded)}`
}

function walletStatutLabel(s: 'ACTIF' | 'BLOQUE' | undefined) {
  return s === 'BLOQUE' ? 'Bloqué' : 'Actif'
}

function formatMontantHintForInput(n: number): string {
  return new Intl.NumberFormat('fr-FR').format(n).replace(/\u202f/g, ' ')
}

function parseFcfaInput(s: string): number {
  const t = s
    .replace(/\s/g, '')
    .replace(/\u00a0/g, '')
    .replace(/\u202f/g, '')
    .replace(',', '.')
    .trim()
  return Number(t)
}

function openPlafondModal() {
  plafondModalError.value = ''
  plafondModalOpen.value = true
  if (p.value?.walletBalancePlafond != null && !Number.isNaN(p.value.walletBalancePlafond)) {
    plafondInput.value = formatMontantHintForInput(p.value.walletBalancePlafond)
  } else {
    plafondInput.value = ''
  }
}

function closePlafondModal() {
  plafondModalOpen.value = false
  plafondModalError.value = ''
}

async function submitPlafond() {
  if (!p.value) return
  const n = parseFcfaInput(plafondInput.value)
  if (!Number.isFinite(n) || n < 0) {
    plafondModalError.value = 'Saisissez un montant valide (≥ 0).'
    return
  }
  const bal = Math.round((p.value.walletBalance ?? 0) * 100) / 100
  if (n < bal) {
    plafondModalError.value = `Le solde actuel est ${formatMoney(bal)}. Le plafond doit être au moins égal au solde pour rester cohérent.`
    return
  }
  plafondSaving.value = true
  plafondModalError.value = ''
  try {
    await fetchAdminApi(
      `/admin/prestataires/${p.value.id}/wallet/plafond`,
      { body: { montantMax: n } },
      'PATCH',
    )
    p.value.walletBalancePlafond = n
    closePlafondModal()
  } catch (e) {
    plafondModalError.value = extractApiMessage(e) || 'Impossible d’enregistrer le plafond.'
  } finally {
    plafondSaving.value = false
  }
}

async function removePlafond() {
  if (!p.value) return
  plafondSaving.value = true
  plafondModalError.value = ''
  try {
    await fetchAdminApi(
      `/admin/prestataires/${p.value.id}/wallet/plafond`,
      { body: { montantMax: null } },
      'PATCH',
    )
    p.value.walletBalancePlafond = null
    closePlafondModal()
  } catch (e) {
    plafondModalError.value = extractApiMessage(e) || 'Impossible de retirer le plafond.'
  } finally {
    plafondSaving.value = false
  }
}

async function toggleWalletGel() {
  if (!p.value || walletStatutSaving.value) return
  const next = p.value.walletStatutPrestataire === 'BLOQUE' ? 'ACTIF' : 'BLOQUE'
  walletStatutSaving.value = true
  try {
    await fetchAdminApi(
      `/admin/prestataires/${p.value.id}/wallet/statut`,
      { body: { statut: next } },
      'PATCH',
    )
    p.value.walletStatutPrestataire = next
  } catch (e) {
    window.alert(extractApiMessage(e) || 'Impossible de modifier le gel du wallet.')
  } finally {
    walletStatutSaving.value = false
  }
}

function showDocumentsForDelete() {
  documentsPanelOpen.value = true
  deleteHint.value = true
}

function statusChipClass(statut: PrestataireDocument['statut']) {
  if (statut === 'VALIDE') return 'bg-[#E7F7EE] text-[#127A45]'
  if (statut === 'REFUSE') return 'bg-rose-100 text-rose-700'
  return 'bg-[#FFF4D6] text-[#8A5A00]'
}

function statusDotClass(statut: PrestataireDocument['statut']) {
  if (statut === 'VALIDE') return 'bg-[#22A35A]'
  if (statut === 'REFUSE') return 'bg-rose-500'
  return 'bg-[#FFC000]'
}

function extractApiMessage(e: unknown): string {
  if (typeof e !== 'object' || e === null) return ''
  const any = e as Record<string, unknown>
  const payload = any.data
  if (payload && typeof payload === 'object' && 'message' in payload) {
    const m = (payload as { message?: string | string[] }).message
    if (Array.isArray(m)) return m.filter(Boolean).join(' ')
    if (typeof m === 'string' && m.trim()) return m
  }
  if (typeof any.message === 'string' && any.message.trim()) {
    const msg = any.message.trim()
    if (!msg.startsWith('[')) return msg
  }
  return ''
}

function inferDocumentKind(fichierUrl: string, nomFichier?: string | null): 'image' | 'pdf' | 'other' {
  const name = (nomFichier || '').toLowerCase()
  const url = fichierUrl.toLowerCase()
  const candidates = name ? [name, url] : [url]
  const test = (re: RegExp) => candidates.some((s) => s && re.test(s))
  if (test(/\.pdf(\?|#|$|\/)/)) return 'pdf'
  if (test(/\.(png|jpe?g|gif|webp|bmp|svg)(\?|#|$|\/)/)) return 'image'
  if (url.includes('/raw/upload/')) return 'pdf'
  return 'other'
}

function toInlineDeliveryUrl(url: string, kind: 'image' | 'pdf' | 'other') {
  if (kind === 'image') return url
  try {
    const u = new URL(url)
    if (!u.hostname.includes('cloudinary.com')) return url
    if (u.pathname.includes('/raw/upload/') && !u.pathname.includes('/fl_inline/')) {
      u.pathname = u.pathname.replace('/raw/upload/', '/raw/upload/fl_inline/')
      return u.toString()
    }
    if (kind === 'pdf' && u.pathname.includes('/image/upload/') && !u.pathname.includes('/fl_inline/')) {
      u.pathname = u.pathname.replace('/image/upload/', '/image/upload/fl_inline/')
      return u.toString()
    }
  } catch {
    /* ignore */
  }
  return url
}

const isDocumentPreviewOpen = ref(false)
const documentPreviewLoading = ref(false)
const documentPreviewError = ref('')
const documentPreviewUrl = ref('')
const documentPreviewOpenTabUrl = ref('')
const documentPreviewObjectUrl = ref<string | null>(null)
const documentPreviewTitle = ref('')
const documentPreviewKind = ref<'image' | 'pdf' | 'other'>('pdf')

const documentPreviewSrc = computed(() => {
  const base = documentPreviewUrl.value
  if (!base) return ''
  const isBlob = base.startsWith('blob:')
  // Pas de hash sur l’URL du proxy (/api/document-preview?url=...) : casse la requête.
  const hash =
    documentPreviewKind.value === 'pdf' && !isBlob && !base.includes('/api/document-preview')
      ? '#toolbar=0'
      : ''
  return `${base}${hash}`
})

async function openDocumentPreview(doc: PrestataireDocument) {
  documentPreviewError.value = ''
  documentPreviewLoading.value = true
  isDocumentPreviewOpen.value = true
  if (documentPreviewObjectUrl.value) {
    URL.revokeObjectURL(documentPreviewObjectUrl.value)
    documentPreviewObjectUrl.value = null
  }
  const rawUrl = (doc.fichierUrl || '').trim()
  documentPreviewTitle.value = doc.typeLibelle || doc.nomFichier || 'Document'
  if (!rawUrl) {
    documentPreviewKind.value = 'other'
    documentPreviewUrl.value = ''
    documentPreviewOpenTabUrl.value = ''
    documentPreviewError.value = 'URL du document manquante.'
    documentPreviewLoading.value = false
    return
  }
  const kind = inferDocumentKind(rawUrl, doc.nomFichier)
  const deliveryUrl = kind === 'image' ? rawUrl : toInlineDeliveryUrl(rawUrl, kind)
  documentPreviewKind.value = kind
  documentPreviewOpenTabUrl.value = rawUrl
  try {
    if (kind === 'image') {
      documentPreviewUrl.value = rawUrl
    } else if (kind === 'pdf' && import.meta.client) {
      // Proxy même origine, puis Blob typé application/pdf : le lecteur PDF intégré
      // à Chrome rejette souvent une iframe directe sur /api ou un blob sans MIME.
      const proxyUrl = `/api/document-preview?url=${encodeURIComponent(rawUrl)}`
      const res = await fetch(proxyUrl, { credentials: 'same-origin' })
      if (!res.ok) {
        throw new Error(`Proxy document ${res.status}`)
      }
      const ab = await res.arrayBuffer()
      if (ab.byteLength === 0) throw new Error('Fichier vide')
      const blob = new Blob([ab], { type: 'application/pdf' })
      const objectUrl = URL.createObjectURL(blob)
      documentPreviewObjectUrl.value = objectUrl
      documentPreviewUrl.value = objectUrl
    } else if (import.meta.client) {
      const res = await fetch(deliveryUrl, { mode: 'cors', credentials: 'omit' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const blob = await res.blob()
      const objectUrl = URL.createObjectURL(blob)
      documentPreviewObjectUrl.value = objectUrl
      documentPreviewUrl.value = objectUrl
    } else {
      documentPreviewUrl.value = deliveryUrl
    }
  } catch (e) {
    console.warn('Aperçu document indisponible:', e)
    documentPreviewUrl.value = ''
    if (documentPreviewKind.value === 'pdf') {
      documentPreviewError.value =
        'Impossible de charger l’aperçu du PDF. Utilisez « Ouvrir dans un nouvel onglet » ci-dessous (le fichier est valide si le téléchargement fonctionne).'
    } else {
      documentPreviewUrl.value = deliveryUrl
    }
  } finally {
    documentPreviewLoading.value = false
  }
}

function closeDocumentPreview() {
  isDocumentPreviewOpen.value = false
  documentPreviewLoading.value = false
  documentPreviewError.value = ''
  if (documentPreviewObjectUrl.value) {
    URL.revokeObjectURL(documentPreviewObjectUrl.value)
    documentPreviewObjectUrl.value = null
  }
  documentPreviewUrl.value = ''
  documentPreviewOpenTabUrl.value = ''
  documentPreviewTitle.value = ''
}

function openRejectDocumentModal(doc: PrestataireDocument) {
  if (doc.statut === 'VALIDE') return
  rejectDocumentTargetId.value = doc.id
  rejectDocumentMotif.value = doc.motifRefus?.trim() ? String(doc.motifRefus) : ''
  rejectDocumentError.value = ''
  rejectDocumentModalOpen.value = true
}

function closeRejectDocumentModal() {
  rejectDocumentModalOpen.value = false
  rejectDocumentTargetId.value = null
  rejectDocumentMotif.value = ''
  rejectDocumentError.value = ''
  rejectDocumentSubmitting.value = false
}

async function confirmRejectDocument() {
  if (!p.value || !rejectDocumentTargetId.value) return
  const motif = rejectDocumentMotif.value.trim()
  if (motif.length < 3) {
    rejectDocumentError.value = 'Le motif doit contenir au moins 3 caractères.'
    return
  }
  rejectDocumentError.value = ''
  rejectDocumentSubmitting.value = true
  try {
    await fetchAdminApi(
      `/admin/prestataires/${p.value.id}/documents/${rejectDocumentTargetId.value}/reject`,
      { body: { motif } },
      'PATCH',
    )
    closeRejectDocumentModal()
    await loadDetail()
  } catch (e) {
    rejectDocumentError.value = extractApiMessage(e) || 'Impossible de rejeter ce document.'
  } finally {
    rejectDocumentSubmitting.value = false
  }
}

async function validateDocument(documentId: string) {
  if (!p.value) return
  validatingDocumentId.value = documentId
  try {
    await fetchAdminApi(`/admin/prestataires/${p.value.id}/documents/${documentId}/validate`, {}, 'PATCH')
    await loadDetail()
  } catch (error) {
    console.error('Erreur validation document:', error)
  } finally {
    validatingDocumentId.value = null
  }
}

async function deleteDocument(doc: PrestataireDocument) {
  if (!p.value) return
  const ok = window.confirm(`Supprimer définitivement le document « ${doc.typeLibelle} » ?`)
  if (!ok) return
  deletingDocumentId.value = doc.id
  try {
    await fetchAdminApi(`/admin/prestataires/${p.value.id}/documents/${doc.id}`, {}, 'DELETE')
    await loadDetail()
  } catch (e) {
    console.error(e)
    window.alert('Suppression impossible.')
  } finally {
    deletingDocumentId.value = null
  }
}

onUnmounted(() => {
  if (documentPreviewObjectUrl.value) {
    URL.revokeObjectURL(documentPreviewObjectUrl.value)
  }
})

const pageTitle = computed(() => (p.value?.nom ? p.value.nom : 'Prestataire'))
useHead({
  title: pageTitle,
})
</script>