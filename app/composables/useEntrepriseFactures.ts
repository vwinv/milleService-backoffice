/** Facturation espace entreprise — factures + historique paiements API. */

export type InvStatus = 'due' | 'part' | 'paid' | 'late' | 'annul'

export type EntrepriseInvoice = {
  id: string
  label: string
  issued: string
  due: string
  lines: Array<[string, string, number]>
  cancel?: boolean
  note?: string
  amountPaid?: number
  statutApi?: string
}

export type EntreprisePayment = {
  date: string
  inv: string
  method: string
  amt: number
  ref: string
}

export const INV_STATUS: Record<InvStatus, { label: string, bg: string, color: string }> = {
  due: { label: 'En attente', bg: '#FFF3CC', color: '#8A5A00' },
  part: { label: 'Partiellement payée', bg: '#DDF0FF', color: '#0B6BA8' },
  paid: { label: 'Payée', bg: '#E3F6EA', color: '#1E7A4A' },
  late: { label: 'En retard', bg: '#FDE8E8', color: '#B42318' },
  annul: { label: 'Annulée', bg: '#EEF0F6', color: '#5B6180' },
}

const MO_SHORT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']

export const ENT_TODAY = new Date().toISOString().slice(0, 10)

type ApiFacture = {
  id: string
  reference: string
  periodKey: string
  periodLabel: string
  issuedAt: string
  dueAt: string
  amountHt: number
  amountTva: number
  amountTtc: number
  amountPaid: number
  resteAPayer: number
  statut: string
}

type ApiPayment = {
  id?: string
  date: string
  inv: string
  method: string
  amt: number
  ref: string
}

function mapApiFacture(f: ApiFacture): EntrepriseInvoice {
  return {
    id: f.reference,
    label: f.periodLabel,
    issued: f.issuedAt.slice(0, 10),
    due: f.dueAt.slice(0, 10),
    lines: [[`Abonnement · ${f.periodLabel}`, 'Mensuel', f.amountHt]],
    amountPaid: f.amountPaid,
    cancel: f.statut === 'ANNULEE',
    statutApi: f.statut,
    note: f.id,
  }
}

export function invoiceHt(inv: EntrepriseInvoice) {
  return inv.lines.reduce((sum, line) => sum + line[2], 0)
}

export function invoiceTva(inv: EntrepriseInvoice) {
  return Math.round(invoiceHt(inv) * 0.18)
}

export function invoiceTtc(inv: EntrepriseInvoice) {
  return invoiceHt(inv) + invoiceTva(inv)
}

export function formatInvDate(iso: string) {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${MO_SHORT[(m || 1) - 1]} ${y}`
}

export function formatInvDateShort(iso: string) {
  if (!iso) return ''
  const [, m, d] = iso.split('-').map(Number)
  return `${d} ${MO_SHORT[(m || 1) - 1]}`
}

export function useEntrepriseFactures() {
  const { fetchEntreprisesApi } = useEntreprisesApi()
  const invoices = useState<EntrepriseInvoice[]>('entreprise-factures-v5', () => [])
  const payments = useState<EntreprisePayment[]>('entreprise-paiements-v5', () => [])
  const openCount = useState<number>('entreprise-factures-open-count-v3', () => 0)
  const loaded = useState('entreprise-factures-loaded-v5', () => false)
  const loading = useState('entreprise-factures-loading-v5', () => false)

  async function loadFactures(opts?: { force?: boolean }) {
    if (loaded.value && !opts?.force) return
    const token = getEntrepriseAccessToken()
    if (!token) return
    loading.value = true
    try {
      const res = await fetchEntreprisesApi<{
        items: ApiFacture[]
        payments?: ApiPayment[]
      }>('/entreprises/factures', { token })
      invoices.value = (res.items || []).map(mapApiFacture)
      payments.value = (res.payments || []).map((p) => ({
        date: p.date.slice(0, 10),
        inv: p.inv,
        method: p.method,
        amt: p.amt,
        ref: p.ref,
      }))
      loaded.value = true
    } catch {
      // garde l’état courant
    } finally {
      loading.value = false
    }
  }

  function paidAmount(inv: EntrepriseInvoice) {
    if (inv.amountPaid != null) return inv.amountPaid
    return payments.value.filter((p) => p.inv === inv.id).reduce((sum, p) => sum + p.amt, 0)
  }

  function restAmount(inv: EntrepriseInvoice) {
    return Math.max(0, invoiceTtc(inv) - paidAmount(inv))
  }

  function invStatus(inv: EntrepriseInvoice): InvStatus {
    if (inv.cancel || inv.statutApi === 'ANNULEE') return 'annul'
    if (inv.statutApi === 'PAYEE' || restAmount(inv) <= 0) return 'paid'
    if (inv.statutApi === 'EN_RETARD' || ENT_TODAY > inv.due) return 'late'
    if (inv.statutApi === 'PARTIELLE' || paidAmount(inv) > 0) return 'part'
    return 'due'
  }

  function isOpen(inv: EntrepriseInvoice) {
    return ['due', 'part', 'late'].includes(invStatus(inv))
  }

  function statusMeta(inv: EntrepriseInvoice) {
    return INV_STATUS[invStatus(inv)]
  }

  const kpis = computed(() => {
    const open = invoices.value.filter(isOpen)
    const late = invoices.value.filter((i) => invStatus(i) === 'late')
    const next = open.slice().sort((a, b) => (a.due < b.due ? -1 : 1))[0] || null
    return {
      dueAmt: open.reduce((sum, i) => sum + restAmount(i), 0),
      dueN: open.length,
      lateAmt: late.reduce((sum, i) => sum + restAmount(i), 0),
      lateN: late.length,
      next,
      paidAmt: payments.value.reduce((sum, p) => sum + p.amt, 0),
      payN: payments.value.length,
    }
  })

  watch(
    () => kpis.value.dueN,
    (n) => {
      openCount.value = n
    },
    { immediate: true },
  )

  function addPayment(invId: string, method: string, amt: number, ref?: string) {
    const inv = invoices.value.find((i) => i.id === invId)
    if (inv) {
      inv.amountPaid = (inv.amountPaid || 0) + amt
      if (restAmount(inv) <= 0) inv.statutApi = 'PAYEE'
      else inv.statutApi = 'PARTIELLE'
    }
    const paymentRef =
      ref?.trim()
      || `PAY-${ENT_TODAY.replace(/-/g, '').slice(2)}-${payments.value.length + 31}`
    payments.value = [
      {
        date: ENT_TODAY,
        inv: invId,
        method,
        amt,
        ref: paymentRef,
      },
      ...payments.value,
    ]
  }

  return {
    invoices,
    payments,
    kpis,
    loading,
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
  }
}
