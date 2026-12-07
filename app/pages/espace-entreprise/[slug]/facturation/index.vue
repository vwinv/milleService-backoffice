<template>
  <div>
    <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <span
          class="inline-flex items-center gap-2 rounded-full border border-[#DDE3FF] bg-white px-3.5 py-[7px] text-[13px] font-semibold text-[#3448C5] shadow-[0_4px_14px_rgba(2,11,81,.06)]"
        >
          <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
          Facturation et paiement
        </span>
        <h1 class="mt-2.5 text-[32px] font-bold leading-[1.15] text-[#020B51]">
          Mes <span class="rounded-[14px] bg-[#FFC000] px-[0.22em]">factures</span>
        </h1>
      </div>
      <button
        v-if="kpis.dueAmt > 0"
        type="button"
        class="inline-flex h-12 items-center gap-2 rounded-full bg-[#FFC000] px-[22px] text-sm font-semibold text-[#020B51]"
        @click="openPay(payTargetId)"
      >
        Payer une facture
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </button>
    </div>

    <!-- KPIs -->
    <div class="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr_1fr]">
      <div class="rounded-[28px] bg-[#020B51] p-[22px] text-white">
        <span class="text-[13px] text-[#C9CFF0]">Montant à payer</span>
        <b class="mt-1.5 block text-[32px] leading-none">{{ formatFcfa(kpis.dueAmt) }} F</b>
        <span class="mt-2 block text-[12px] text-[#C9CFF0]">
          {{ kpis.dueN }} facture{{ kpis.dueN > 1 ? 's' : '' }} ouverte{{ kpis.dueN > 1 ? 's' : '' }}
        </span>
      </div>
      <div class="rounded-[28px] border border-[#E8EBF5] bg-white p-5">
        <span class="text-[13px] text-[#5B6180]">En retard</span>
        <b
          class="mt-1.5 block text-[26px] leading-none"
          :class="kpis.lateN ? 'text-[#B42318]' : 'text-[#020B51]'"
        >{{ formatFcfa(kpis.lateAmt) }} F</b>
        <span class="mt-2 block text-[12px] text-[#5B6180]">
          {{ kpis.lateN ? `${kpis.lateN} facture${kpis.lateN > 1 ? 's' : ''}` : 'Aucune facture en retard' }}
        </span>
      </div>
      <div class="rounded-[28px] border border-[#E8EBF5] bg-white p-5">
        <span class="text-[13px] text-[#5B6180]">Prochaine échéance</span>
        <b class="mt-1.5 block text-[26px] leading-none text-[#020B51]">
          {{ kpis.next ? formatInvDateShort(kpis.next.due) : '—' }}
        </b>
        <span class="mt-2 block text-[12px] text-[#5B6180]">
          {{ kpis.next ? `${kpis.next.id} · ${formatFcfa(restAmount(kpis.next))} F` : 'Aucune' }}
        </span>
      </div>
      <div class="rounded-[28px] border border-[#E8EBF5] bg-white p-5">
        <span class="text-[13px] text-[#5B6180]">Total payé</span>
        <b class="mt-1.5 block text-[26px] leading-none text-[#020B51]">{{ formatFcfa(kpis.paidAmt) }} F</b>
        <span class="mt-2 block text-[12px] text-[#5B6180]">{{ kpis.payN }} paiements</span>
      </div>
    </div>

    <!-- Tabs -->
    <div class="mt-[22px] mb-3.5 inline-flex rounded-full bg-[#E6E9F4] p-1">
      <button
        v-for="t in tabs"
        :key="t.key"
        type="button"
        class="h-[42px] rounded-full px-5 text-sm font-semibold transition"
        :class="finTab === t.key
          ? 'bg-white text-[#020B51] shadow-[0_2px_8px_rgba(2,11,81,.1)]'
          : 'bg-transparent text-[#020B51]'"
        @click="finTab = t.key"
      >
        {{ t.label }}
      </button>
    </div>

    <!-- Factures -->
    <div
      v-if="finTab === 'inv'"
      class="overflow-hidden rounded-[28px] border border-[#E8EBF5] bg-white"
    >
      <div class="flex flex-wrap gap-2 px-[18px] py-3.5">
        <button
          v-for="f in filters"
          :key="f.key"
          type="button"
          class="h-9 rounded-full px-3.5 text-[13px] font-semibold transition"
          :class="filtre === f.key
            ? 'bg-[#020B51] text-white'
            : 'bg-white text-[#020B51] shadow-[inset_0_0_0_1px_#E6E9F4] hover:bg-[#F7F8FC]'"
          @click="filtre = f.key"
        >
          {{ f.label }} · {{ countFor(f.key) }}
        </button>
      </div>

      <div class="overflow-x-auto border-t border-[#EEF0F6]">
        <table v-if="filteredInvoices.length" class="w-full min-w-[760px] border-collapse text-left text-[13px]">
          <thead>
            <tr class="text-[#5B6180]">
              <th class="px-5 py-3 font-semibold">Facture</th>
              <th class="px-3 py-3 font-semibold">Période</th>
              <th class="px-3 py-3 font-semibold">Échéance</th>
              <th class="px-3 py-3 font-semibold">Montant TTC</th>
              <th class="px-3 py-3 font-semibold">Reste à payer</th>
              <th class="px-3 py-3 font-semibold">Statut</th>
              <th class="px-5 py-3 text-right font-semibold" />
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="inv in filteredInvoices"
              :key="inv.id"
              class="border-t border-[#EEF0F6]"
            >
              <td class="px-5 py-3.5">
                <button
                  type="button"
                  class="inline-flex items-center gap-2.5 font-semibold text-[#020B51]"
                  @click="voirFacture(inv.id)"
                >
                  <span class="inline-flex h-9 w-9 items-center justify-center rounded-[11px] bg-[#F3F5FC] text-[#020B51]">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" />
                      <path stroke-linecap="round" d="M14 3v5h5" />
                    </svg>
                  </span>
                  {{ inv.id }}
                </button>
              </td>
              <td class="px-3 py-3.5 text-[#020B51]">{{ inv.label }}</td>
              <td
                class="px-3 py-3.5"
                :class="invStatus(inv) === 'late' ? 'font-semibold text-[#B42318]' : 'text-[#020B51]'"
              >
                {{ formatInvDate(inv.due) }}
              </td>
              <td class="px-3 py-3.5">
                <b class="text-[#020B51]">{{ formatFcfa(invoiceTtc(inv)) }} F</b>
              </td>
              <td class="px-3 py-3.5">
                <b class="text-[#020B51]">
                  {{ invStatus(inv) === 'annul' ? '—' : `${formatFcfa(restAmount(inv))} F` }}
                </b>
              </td>
              <td class="px-3 py-3.5">
                <span
                  class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold"
                  :style="{ background: statusMeta(inv).bg, color: statusMeta(inv).color }"
                >
                  <i class="h-1.5 w-1.5 rounded-full bg-current" />
                  {{ statusMeta(inv).label }}
                </span>
              </td>
              <td class="whitespace-nowrap px-5 py-3.5 text-right">
                <button
                  type="button"
                  class="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E2E5EF] bg-white px-3 text-[12px] font-semibold text-[#020B51] hover:bg-[#F7F8FC]"
                  @click="voirFacture(inv.id)"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" />
                    <path stroke-linecap="round" d="M14 3v5h5" />
                  </svg>
                  Voir
                </button>
                <button
                  v-if="['due', 'part', 'late'].includes(invStatus(inv))"
                  type="button"
                  class="ml-1.5 inline-flex h-9 items-center rounded-full bg-[#FFC000] px-3 text-[12px] font-semibold text-[#020B51]"
                  @click="openPay(inv.id)"
                >
                  Payer
                </button>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-else class="px-5 py-14 text-center">
          <b class="text-[#020B51]">Aucune facture pour ce filtre</b>
          <p class="mt-1.5 text-sm text-[#5B6180]">Modifiez le filtre pour afficher d’autres factures.</p>
        </div>
      </div>
    </div>

    <!-- Paiements -->
    <div
      v-else
      class="overflow-hidden rounded-[28px] border border-[#E8EBF5] bg-white"
    >
      <div class="overflow-x-auto">
        <table v-if="payments.length" class="w-full min-w-[720px] border-collapse text-left text-[13px]">
          <thead>
            <tr class="text-[#5B6180]">
              <th class="px-5 py-3 font-semibold">Date</th>
              <th class="px-3 py-3 font-semibold">Référence</th>
              <th class="px-3 py-3 font-semibold">Facture</th>
              <th class="px-3 py-3 font-semibold">Moyen de paiement</th>
              <th class="px-3 py-3 font-semibold">Montant</th>
              <th class="px-5 py-3 text-right font-semibold" />
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="p in payments"
              :key="p.ref"
              class="border-t border-[#EEF0F6]"
            >
              <td class="px-5 py-3.5 text-[#020B51]">{{ formatInvDate(p.date) }}</td>
              <td class="px-3 py-3.5 text-[#5B6180]">{{ p.ref }}</td>
              <td class="px-3 py-3.5">
                <button
                  type="button"
                  class="font-semibold text-[#2149C4]"
                  @click="voirFacture(p.inv)"
                >
                  {{ p.inv }}
                </button>
              </td>
              <td class="px-3 py-3.5">
                <span class="inline-flex items-center gap-2 text-[#020B51]">
                  <span
                    class="inline-flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold"
                    :style="methodStyle(p.method)"
                  >{{ methodBadge(p.method) }}</span>
                  {{ p.method }}
                </span>
              </td>
              <td class="px-3 py-3.5">
                <b class="text-[#020B51]">{{ formatFcfa(p.amt) }} F</b>
              </td>
              <td class="px-5 py-3.5 text-right">
                <button
                  type="button"
                  class="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E2E5EF] bg-white px-3 text-[12px] font-semibold text-[#020B51]"
                  @click="voirRecu(p.ref)"
                >
                  Voir
                </button>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-else class="px-5 py-14 text-center">
          <b class="text-[#020B51]">Aucun paiement enregistré</b>
        </div>
      </div>
    </div>

    <p
      v-if="toast"
      class="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-full bg-[#020B51] px-5 py-3 text-sm font-semibold text-white shadow-lg"
    >
      {{ toast }}
    </p>

    <!-- Modal paiement (prototype) -->
    <Teleport to="body">
      <div
        v-if="payInv"
        class="fixed inset-0 z-[90] flex items-center justify-center bg-[#020B51]/45 p-5 backdrop-blur-[4px]"
        @click.self="closePay"
      >
        <div class="relative max-h-[92vh] w-full max-w-[480px] overflow-auto rounded-[28px] bg-white p-6 shadow-[0_40px_80px_rgba(2,11,81,.3)] sm:p-7">
          <button
            type="button"
            class="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F1F2F8] text-[#020B51]"
            aria-label="Fermer"
            @click="closePay"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
              <path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>

          <!-- Succès -->
          <div v-if="payDone" class="pt-2 text-center">
            <span class="mx-auto inline-flex h-[76px] w-[76px] items-center justify-center rounded-full bg-[#E3F6EA] text-[#1E7A4A]">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </span>
            <h3 class="mt-4 text-2xl font-bold text-[#020B51]">Paiement effectué</h3>
            <p class="mt-1.5 text-sm text-[#5B6180]">
              {{ formatFcfa(payDone.amt) }} F réglés sur {{ payDone.inv }} par {{ payDone.method }}.
              <br>
              Référence {{ payDone.ref }}
            </p>
            <div class="mt-[22px] flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                class="inline-flex h-11 items-center gap-2 rounded-full border border-[#E2E5EF] bg-white px-4 text-[13px] font-semibold text-[#020B51]"
                @click="voirRecu(payDone.ref); closePay()"
              >
                Voir le reçu
              </button>
              <button
                type="button"
                class="inline-flex h-11 items-center rounded-full bg-[#020B51] px-4 text-[13px] font-semibold text-white"
                @click="closePay"
              >
                Terminer
              </button>
            </div>
          </div>

          <!-- Formulaire -->
          <template v-else>
            <h3 class="pr-10 text-2xl font-bold text-[#020B51]">Payer la facture</h3>
            <p class="mt-1 text-sm text-[#5B6180]">
              {{ payInv.id }} · {{ payInv.label }} · {{ offerLabel }}
            </p>

            <div class="mt-[18px] flex items-center justify-between gap-3 rounded-[20px] bg-[#F5F7FE] px-[18px] py-4">
              <span>
                <span class="block text-[12px] text-[#5B6180]">Montant à payer</span>
                <b class="text-[26px] leading-none text-[#020B51]">{{ formatFcfa(payAmt) }} F</b>
              </span>
              <span class="text-right text-[12px] text-[#5B6180]">
                {{ payInv.label }}<br>TTC
              </span>
            </div>

            <b class="mt-5 block text-sm text-[#020B51]">Moyen de paiement</b>
            <div class="mt-2.5 grid grid-cols-2 gap-2">
              <button
                v-for="m in payMethods"
                :key="m.name"
                type="button"
                class="flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 text-left text-[13px] font-semibold transition"
                :class="payMethod === m.name
                  ? 'border-[#020B51] bg-[#EEF2FF] text-[#020B51]'
                  : 'border-[#EEF0F6] bg-white text-[#020B51]'"
                @click="payMethod = m.name"
              >
                <span
                  class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                  :style="{ background: m.bg, color: m.fg }"
                >{{ m.badge }}</span>
                {{ m.name }}
              </button>
            </div>

            <div
              v-if="isStripeMethod(payMethod)"
              class="mt-3 rounded-[14px] bg-[#F5F7FE] px-3.5 py-3 text-[12px] leading-relaxed text-[#020B51]"
            >
              Paiement par <b>carte bancaire sécurisé via Stripe</b>.<br>
              Vous serez redirigé vers Stripe Checkout · facture <b>{{ payInv.id }}</b>.
            </div>
            <div
              v-else
              class="mt-3 rounded-[14px] bg-[#F5F7FE] px-3.5 py-3 text-[12px] leading-relaxed text-[#020B51]"
            >
              Paiement mobile via <b>SamirPay</b> ({{ payMethod }}).<br>
              Vous serez redirigé pour valider le paiement · facture <b>{{ payInv.id }}</b>.
            </div>

            <p
              v-if="payError"
              class="mt-3 rounded-[14px] bg-[#FDE8E8] px-3.5 py-2.5 text-[12px] font-semibold text-[#B42318]"
            >
              {{ payError }}
            </p>
            <p
              v-if="samirHint"
              class="mt-3 rounded-[14px] bg-[#FFF8E1] px-3.5 py-2.5 text-[12px] font-semibold text-[#8A5A00]"
            >
              {{ samirHint }}
            </p>

            <button
              type="button"
              class="mt-[22px] inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#FFC000] text-sm font-semibold text-[#020B51] disabled:opacity-50"
              :disabled="!canConfirmPay || payLoading"
              @click="confirmPay"
            >
              <span
                v-if="payLoading"
                class="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[#020B51]/25 border-t-[#020B51]"
              />
              <template v-else>
                {{
                  payMethod === 'Carte bancaire'
                    ? 'Payer par carte Stripe'
                    : `Payer avec ${payMethod}`
                }}
                {{ formatFcfa(payAmt) }} F
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </template>
            </button>
            <p class="mt-2.5 text-center text-[11px] text-[#5B6180]">
              {{
                isStripeMethod(payMethod)
                  ? 'Paiement sécurisé via Stripe'
                  : 'Paiement sécurisé via SamirPay'
              }}
            </p>
          </template>
        </div>
      </div>
    </Teleport>

    <!-- Modal aperçu PDF facture / reçu -->
    <Teleport to="body">
      <div
        v-if="showDocModal"
        class="fixed inset-0 z-[95] flex items-center justify-center bg-[#020B51]/55 p-4 backdrop-blur-[4px] sm:p-6"
        @click.self="closeDocModal"
      >
        <div
          class="flex max-h-[94vh] w-full max-w-[720px] flex-col overflow-hidden rounded-[32px] bg-[#F5F6FA] shadow-[0_40px_80px_rgba(2,11,81,.35)]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="facture-pdf-title"
        >
          <div class="flex items-center gap-3 border-b border-[#EEF0F6] bg-white px-4 py-4 sm:px-6">
            <span class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] bg-[#EEF1FF] text-[#020B51]">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" />
                <path stroke-linecap="round" d="M14 3v5h5" />
              </svg>
            </span>
            <span class="min-w-0 flex-1">
              <b id="facture-pdf-title" class="block truncate text-base text-[#020B51]">
                {{ docPreview?.title || 'Document' }}
              </b>
              <span class="text-[12px] text-[#5B6180]">Aperçu du document PDF</span>
            </span>
            <button
              type="button"
              class="inline-flex h-[42px] shrink-0 items-center gap-2 rounded-full bg-[#020B51] px-4 text-[13px] font-semibold text-white disabled:opacity-50"
              :disabled="!docPreview"
              @click="telechargerDoc"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                <path stroke-linecap="round" d="M12 3v12M7 10l5 5 5-5M5 21h14" />
              </svg>
              Télécharger le PDF
            </button>
            <button
              type="button"
              class="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-[#F1F2F8] text-[#020B51]"
              aria-label="Fermer"
              @click="closeDocModal"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                <path stroke-linecap="round" d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div class="flex-1 overflow-auto p-5 sm:p-6">
            <div
              v-if="docLoading"
              class="mx-auto flex min-h-[420px] w-full max-w-[595px] items-center justify-center rounded-[6px] bg-white shadow-[0_12px_40px_rgba(2,11,81,.16)]"
            >
              <span class="inline-block h-8 w-8 animate-spin rounded-full border-2 border-[#020B51]/20 border-t-[#020B51]" />
            </div>
            <img
              v-else-if="docPreview?.img"
              :src="docPreview.img"
              :alt="docPreview.title"
              class="mx-auto block w-full max-w-[595px] rounded-[6px] bg-white shadow-[0_12px_40px_rgba(2,11,81,.16)]"
            >
            <p v-else class="py-16 text-center text-sm font-semibold text-[#B42318]">
              Impossible de préparer le document.
            </p>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'espace-entreprise',
  pageTransition: false,
  layoutTransition: false,
})

useSeoMeta({ title: 'Mes factures — Espace entreprise' })

const route = useRoute()
const router = useRouter()
const { espace, loadEspace } = useEntrepriseEspace()
const { fetchEntreprisesApi } = useEntreprisesApi()
const {
  invoices,
  payments,
  kpis,
  loadFactures,
  paidAmount,
  restAmount,
  invStatus,
  isOpen,
  addPayment,
  statusMeta,
  formatInvDate,
  formatInvDateShort,
  invoiceTtc,
} = useEntrepriseFactures()

type FiltreKey = 'all' | 'open' | 'due' | 'part' | 'late' | 'paid' | 'annul'
type FinTab = 'inv' | 'pay'

const finTab = ref<FinTab>('inv')
const filtre = ref<FiltreKey>('all')
const toast = ref('')
const payInvId = ref<string | null>(null)
const payAmt = ref(0)
const payMethod = ref('Wave')
const payLoading = ref(false)
const payError = ref('')
const samirHint = ref('')
const samirToken = ref('')
const payDone = ref<{ inv: string, amt: number, method: string, ref: string } | null>(null)
const slug = computed(() => String(route.params.slug || ''))

const offerLabel = computed(() => {
  const n = espace.value?.offre?.name
  return n ? (n.startsWith('Offre') ? n : `Offre ${n}`) : 'Offre Pro'
})

const payMethods = [
  { name: 'Wave', bg: '#1DC8F2', fg: '#fff', badge: 'W' },
  { name: 'Orange Money', bg: '#000', fg: '#FF7900', badge: 'OM' },
  { name: 'Free Money', bg: '#E3122E', fg: '#fff', badge: 'F' },
  { name: 'Carte bancaire', bg: '#020B51', fg: '#fff', badge: 'CB' },
] as const

const tabs = [
  { key: 'inv' as const, label: 'Factures' },
  { key: 'pay' as const, label: 'Historique des paiements' },
]

const filters: Array<{ key: FiltreKey, label: string }> = [
  { key: 'all', label: 'Toutes' },
  { key: 'open', label: 'À payer' },
  { key: 'due', label: 'En attente' },
  { key: 'part', label: 'Partiellement payées' },
  { key: 'late', label: 'En retard' },
  { key: 'paid', label: 'Payées' },
  { key: 'annul', label: 'Annulées' },
]

const payInv = computed(() => invoices.value.find((i) => i.id === payInvId.value) || null)

const payTargetId = computed(() => {
  const late = invoices.value.find((i) => invStatus(i) === 'late')
  if (late) return late.id
  return kpis.value.next?.id || invoices.value.find(isOpen)?.id || ''
})

const filteredInvoices = computed(() => {
  const list = invoices.value.slice().reverse()
  const f = filtre.value
  if (f === 'all') return list
  if (f === 'open') return list.filter(isOpen)
  return list.filter((i) => invStatus(i) === f)
})

const canConfirmPay = computed(() => {
  if (!payInv.value) return false
  const max = restAmount(payInv.value)
  return payAmt.value > 0 && payAmt.value <= max && !!payMethod.value
})

function countFor(key: FiltreKey) {
  if (key === 'all') return invoices.value.length
  if (key === 'open') return invoices.value.filter(isOpen).length
  return invoices.value.filter((i) => invStatus(i) === key).length
}

function methodBadge(method: string) {
  const hit = payMethods.find((m) => method.startsWith(m.name.split(' ')[0]!))
  return hit?.badge || 'VB'
}

function methodStyle(method: string) {
  const hit = payMethods.find((m) => method.startsWith(m.name.split(' ')[0]!))
  if (hit) return { background: hit.bg, color: hit.fg }
  return { background: '#EEF1FF', color: '#020B51' }
}

function openPay(id: string) {
  if (!id) return
  const inv = invoices.value.find((i) => i.id === id)
  if (!inv || !isOpen(inv)) return
  payDone.value = null
  payError.value = ''
  samirHint.value = ''
  samirToken.value = ''
  payInvId.value = id
  payAmt.value = restAmount(inv)
  payMethod.value = 'Wave'
}

function closePay() {
  payInvId.value = null
  payDone.value = null
  payError.value = ''
  samirHint.value = ''
  samirToken.value = ''
  payLoading.value = false
}

function isSamirMethod(method: string) {
  return ['Wave', 'Orange Money', 'Free Money'].includes(method)
}

function isStripeMethod(method: string) {
  return method === 'Carte bancaire'
}

function stripeMethodCode(): 'card' {
  return 'card'
}

function stripeReturnUrls(factureId: string) {
  const origin = window.location.origin
  const path = route.path
  const base = `${origin}${path}`
  const successUrl = `${base}?stripe_pay=1&facture=${encodeURIComponent(factureId)}&stripe_session={CHECKOUT_SESSION_ID}`
  const cancelUrl = `${base}?stripe_cancel=1&facture=${encodeURIComponent(factureId)}`
  return { successUrl, cancelUrl }
}

async function startStripeCheckout() {
  if (!payInv.value || !canConfirmPay.value || !isStripeMethod(payMethod.value)) return
  const token = getEntrepriseAccessToken()
  if (!token) {
    payError.value = 'Session expirée — reconnectez-vous'
    return
  }

  payLoading.value = true
  payError.value = ''
  const id = payInv.value.id
  const amt = payAmt.value
  const { successUrl, cancelUrl } = stripeReturnUrls(id)

  try {
    const res = await fetchEntreprisesApi<{
      checkoutUrl: string
      sessionId: string
    }>('/entreprises/factures/paiement/stripe/init', {
      method: 'POST',
      token,
      body: {
        factureId: id,
        amountFcfa: amt,
        label: payInv.value.label,
        method: stripeMethodCode(),
        successUrl,
        cancelUrl,
      },
    })
    if (!res?.checkoutUrl) {
      payError.value = 'Stripe n’a pas renvoyé d’URL de paiement'
      return
    }
    window.location.assign(res.checkoutUrl)
  } catch (err: unknown) {
    const msg =
      (err as { data?: { message?: string | string[] } })?.data?.message
    payError.value = Array.isArray(msg)
      ? msg.join(', ')
      : (typeof msg === 'string' && msg) || 'Impossible d’ouvrir le paiement Stripe'
  } finally {
    payLoading.value = false
  }
}

async function startSamirPay() {
  if (!payInv.value || !canConfirmPay.value) return
  const token = getEntrepriseAccessToken()
  if (!token) {
    payError.value = 'Session expirée — reconnectez-vous'
    return
  }

  payLoading.value = true
  payError.value = ''
  samirHint.value = ''
  const id = payInv.value.id
  const amt = payAmt.value
  const method = payMethod.value

  try {
    const res = await fetchEntreprisesApi<{
      invoiceToken: string
      orderId: string
      checkoutUrl?: string
      amountFcfa: number
      message?: string
    }>('/entreprises/factures/paiement/samirpay/init', {
      method: 'POST',
      token,
      body: {
        factureId: id,
        amountFcfa: amt,
        label: payInv.value.label,
        method,
      },
    })

    const payToken = res?.invoiceToken || res?.orderId
    if (!payToken) {
      payError.value = 'SamirPay n’a pas renvoyé de référence de paiement'
      return
    }
    samirToken.value = payToken
    samirHint.value =
      res.message ||
      'Finalisez le paiement dans la fenêtre SamirPay, puis cette page confirmera automatiquement.'

    if (res.checkoutUrl) {
      window.open(res.checkoutUrl, '_blank', 'noopener,noreferrer')
    }

    await pollSamirStatus(payToken, id, amt, method)
  } catch (err: unknown) {
    const msg =
      (err as { data?: { message?: string | string[] } })?.data?.message
    payError.value = Array.isArray(msg)
      ? msg.join(', ')
      : (typeof msg === 'string' && msg) || 'Impossible d’initier le paiement SamirPay'
  } finally {
    payLoading.value = false
  }
}

async function pollSamirStatus(
  token: string,
  factureId: string,
  amount: number,
  method: string,
) {
  const access = getEntrepriseAccessToken()
  if (!access) return

  const maxAttempts = 24
  for (let i = 0; i < maxAttempts; i += 1) {
    if (i > 0) {
      await new Promise((r) => window.setTimeout(r, 2500))
    }
    try {
      const status = await fetchEntreprisesApi<{
        paid: boolean
        state: string
        factureId: string
        amountFcfa: number
        orderId: string
        method: string
        message?: string | null
      }>(
        `/entreprises/factures/paiement/samirpay/status?token=${encodeURIComponent(token)}`,
        { token: access },
      )

      if (status.paid) {
        await loadFactures({ force: true })
        if (slug.value) await loadEspace(slug.value, { force: true })
        const fac = status.factureId || factureId
        const ref = status.orderId || token
        payDone.value = {
          inv: fac,
          amt: status.amountFcfa || amount,
          method: status.method || `${method} (SamirPay)`,
          ref,
        }
        samirHint.value = ''
        return
      }

      if (status.state === 'failed') {
        payError.value =
          status.message || 'Paiement SamirPay refusé ou expiré. Réessayez.'
        samirHint.value = ''
        return
      }

      samirHint.value =
        status.message ||
        `Paiement en cours (${status.state})… tentative ${i + 1}/${maxAttempts}`
    } catch {
      // continue polling
    }
  }
  payError.value =
    'Délai dépassé. Si vous avez payé, rechargez la page Facturation dans un instant.'
  samirHint.value = ''
}

function confirmPay() {
  if (!payInv.value || !canConfirmPay.value || payLoading.value) return
  if (isStripeMethod(payMethod.value)) {
    void startStripeCheckout()
    return
  }
  if (isSamirMethod(payMethod.value)) {
    void startSamirPay()
    return
  }
  payError.value = 'Choisissez un moyen de paiement supporté.'
}

const showDocModal = ref(false)
const docLoading = ref(false)
const docPreview = ref<{
  title: string
  fileName: string
  img: string
  bytes: Uint8Array
} | null>(null)

const clientInfo = computed(() => ({
  name: espace.value?.nom || 'Entreprise',
  adresse: espace.value?.adresse || null,
  offerName: espace.value?.offre?.name || null,
}))

function closeDocModal() {
  showDocModal.value = false
  docLoading.value = false
  docPreview.value = null
}

function telechargerDoc() {
  if (!docPreview.value) return
  pdfSave(docPreview.value.bytes, docPreview.value.fileName)
}

async function voirFacture(id: string) {
  const inv = invoices.value.find((i) => i.id === id)
  if (!inv) return
  showDocModal.value = true
  docLoading.value = true
  docPreview.value = null
  try {
    docPreview.value = await buildFacturePdf({
      inv,
      status: invStatus(inv),
      paid: paidAmount(inv),
      rest: restAmount(inv),
      client: clientInfo.value,
    })
  } catch {
    toast.value = 'Le document n’a pas pu être préparé'
    window.setTimeout(() => {
      if (toast.value.includes('préparé')) toast.value = ''
    }, 2800)
    closeDocModal()
  } finally {
    docLoading.value = false
  }
}

async function voirRecu(ref: string) {
  const payment = payments.value.find((p) => p.ref === ref)
  if (!payment) return
  const inv = invoices.value.find((i) => i.id === payment.inv) || null
  showDocModal.value = true
  docLoading.value = true
  docPreview.value = null
  try {
    docPreview.value = await buildRecuPdf({
      payment,
      inv,
      paidOnInv: inv ? paidAmount(inv) : payment.amt,
      restOnInv: inv ? restAmount(inv) : 0,
      client: clientInfo.value,
    })
  } catch {
    toast.value = 'Le document n’a pas pu être préparé'
    window.setTimeout(() => {
      if (toast.value.includes('préparé')) toast.value = ''
    }, 2800)
    closeDocModal()
  } finally {
    docLoading.value = false
  }
}

async function handleStripeReturn() {
  const q = route.query
  if (q.stripe_cancel === '1') {
    const fac = typeof q.facture === 'string' ? q.facture : ''
    toast.value = fac
      ? `Paiement Stripe annulé pour ${fac}`
      : 'Paiement Stripe annulé'
    await router.replace({ path: route.path, query: {} })
    return
  }
  if (q.stripe_pay !== '1') return

  const sessionId = typeof q.stripe_session === 'string' ? q.stripe_session : ''
  const factureId = typeof q.facture === 'string' ? q.facture : ''
  if (!sessionId) {
    toast.value = 'Retour Stripe invalide (session manquante)'
    await router.replace({ path: route.path, query: {} })
    return
  }

  const token = getEntrepriseAccessToken()
  if (!token) {
    toast.value = 'Session expirée — reconnectez-vous pour confirmer le paiement'
    return
  }

  payLoading.value = true
  try {
    const status = await fetchEntreprisesApi<{
      paid: boolean
      paymentStatus: string
      method?: 'card' | 'bank_transfer'
      methodLabel?: string
      factureId: string
      amountFcfa: number
      orderId: string
      sessionId: string
    }>(
      `/entreprises/factures/paiement/stripe/status?sessionId=${encodeURIComponent(sessionId)}`,
      { token },
    )

    const fac = status.factureId || factureId
    const ref = status.orderId || status.sessionId
    const methodLabel =
      status.methodLabel
      || (status.method === 'card'
        ? 'Carte bancaire (Stripe)'
        : 'Virement bancaire (Stripe)')
    const already = payments.value.some((p) => p.ref === ref || p.ref === status.sessionId)

    if (status.paid && fac && !already) {
      addPayment(fac, methodLabel, status.amountFcfa, ref)
      payInvId.value = fac
      payDone.value = {
        inv: fac,
        amt: status.amountFcfa,
        method: methodLabel,
        ref,
      }
    } else if (status.paid && fac) {
      payInvId.value = fac
      payDone.value = {
        inv: fac,
        amt: status.amountFcfa,
        method: methodLabel,
        ref,
      }
    } else {
      toast.value =
        status.paymentStatus === 'unpaid' && status.method !== 'card'
          ? 'Virement Stripe en attente de réception des fonds — simulez le paiement dans le Dashboard Stripe (mode test)'
          : `Paiement Stripe : ${status.paymentStatus}`
      if (fac && invoices.value.some((i) => i.id === fac && isOpen(i))) {
        openPay(fac)
        payMethod.value = 'Carte bancaire'
      }
    }
  } catch {
    toast.value = 'Impossible de vérifier le paiement Stripe'
  } finally {
    payLoading.value = false
    await router.replace({ path: route.path, query: {} })
  }
}

onMounted(() => {
  void loadFactures({ force: true }).then(() => handleStripeReturn())
})

watch(toast, (v) => {
  if (!v) return
  window.setTimeout(() => {
    if (toast.value === v) toast.value = ''
  }, 3500)
})
</script>
