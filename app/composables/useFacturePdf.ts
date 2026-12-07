/** PDF facture / reçu — même méthode canvas → JPEG → PDF que le prototype. */

import type { EntrepriseInvoice, EntreprisePayment, InvStatus } from './useEntrepriseFactures'
import {
  INV_STATUS,
  formatInvDate,
  invoiceHt,
  invoiceTtc,
  invoiceTva,
} from './useEntrepriseFactures'

const PG = { W: 595, H: 842, S: 3 }
const C = {
  navy: '#020B51',
  yel: '#FFC000',
  blueD: '#2149C4',
  mut: '#5B6180',
  soft: '#F5F7FE',
  soft2: '#EEF1FF',
  line: '#EAEDF5',
  green: '#1E7A4A',
  greenBg: '#E3F6EA',
  red: '#B42318',
}

export type FactureClientInfo = {
  name: string
  adresse?: string | null
  ninea?: string | null
  offerName?: string | null
}

export type FacturePdfResult = {
  title: string
  fileName: string
  img: string
  bytes: Uint8Array
}

type G = {
  rr: (x: number, y: number, w: number, h: number, r: number, fill?: string, stroke?: string) => void
  t: (x: number, y: number, s: string, size?: number, w?: number, col?: string, align?: CanvasTextAlign) => void
  w: (s: string, size?: number, weight?: number) => number
  wrap: (x: number, y: number, s: string, maxW: number, size?: number, weight?: number, col?: string, lh?: number) => number
  line: (x1: number, y: number, x2: number, col?: string) => void
  img: (im: HTMLImageElement | null, x: number, y: number, w: number, h: number) => void
  circle: (x: number, y: number, r: number, fill: string) => void
  check: (x: number, y: number, col?: string) => void
  chip: (x: number, y: number, label: string, bg: string, col: string, size?: number) => number
  ctx: CanvasRenderingContext2D
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const im = new Image()
    im.crossOrigin = 'anonymous'
    im.onload = () => resolve(im)
    im.onerror = () => resolve(null)
    im.src = src
  })
}

function fmt(n: number) {
  return Math.round(n).toLocaleString('fr-FR').replace(/\u202f/g, ' ')
}

async function canvasDoc(draw: (g: G) => Promise<void> | void) {
  try {
    await Promise.all(['400', '500', '600', '700'].map((w) => document.fonts.load(`${w} 20px Poppins`)))
  } catch {
    /* ignore */
  }
  const cv = document.createElement('canvas')
  cv.width = PG.W * PG.S
  cv.height = PG.H * PG.S
  const x = cv.getContext('2d')!
  x.scale(PG.S, PG.S)
  x.textBaseline = 'alphabetic'
  x.fillStyle = '#fff'
  x.fillRect(0, 0, PG.W, PG.H)

  const g: G = {
    rr: (X, Y, w, h, r, fill, stroke) => {
      x.beginPath()
      if (x.roundRect) x.roundRect(X, Y, w, h, r)
      else x.rect(X, Y, w, h)
      if (fill) {
        x.fillStyle = fill
        x.fill()
      }
      if (stroke) {
        x.strokeStyle = stroke
        x.lineWidth = 0.8
        x.stroke()
      }
    },
    t: (X, Y, s, size = 10, w = 400, col = C.navy, align = 'left') => {
      x.font = `${w} ${size}px Poppins, Arial, sans-serif`
      x.fillStyle = col
      x.textAlign = align
      x.fillText(String(s), X, Y)
      x.textAlign = 'left'
    },
    w: (s, size = 10, weight = 400) => {
      x.font = `${weight} ${size}px Poppins, Arial, sans-serif`
      return x.measureText(String(s)).width
    },
    wrap: (X, Y, s, maxW, size = 10, weight = 400, col = C.navy, lh = 1.5) => {
      x.font = `${weight} ${size}px Poppins, Arial, sans-serif`
      const words = String(s || '').split(' ')
      let line = ''
      let y = Y
      words.forEach((wd) => {
        const test = line ? `${line} ${wd}` : wd
        if (x.measureText(test).width > maxW && line) {
          g.t(X, y, line, size, weight, col)
          line = wd
          y += size * lh
        } else {
          line = test
        }
      })
      if (line) g.t(X, y, line, size, weight, col)
      return y
    },
    line: (x1, y, x2, col = C.line) => {
      x.strokeStyle = col
      x.lineWidth = 0.8
      x.beginPath()
      x.moveTo(x1, y)
      x.lineTo(x2, y)
      x.stroke()
    },
    img: (im, X, Y, w, h) => {
      if (im) x.drawImage(im, X, Y, w, h)
    },
    circle: (X, Y, r, fill) => {
      x.beginPath()
      x.arc(X, Y, r, 0, Math.PI * 2)
      x.fillStyle = fill
      x.fill()
    },
    check: (X, Y, col = '#fff') => {
      x.strokeStyle = col
      x.lineWidth = 1.6
      x.lineCap = 'round'
      x.lineJoin = 'round'
      x.beginPath()
      x.moveTo(X - 3, Y)
      x.lineTo(X - 0.8, Y + 2.3)
      x.lineTo(X + 3.4, Y - 2.4)
      x.stroke()
    },
    chip: (X, Y, label, bg, col, size = 8.5) => {
      const tw = g.w(label, size, 600)
      const w = tw + 24
      g.rr(X, Y, w, 18, 9, bg)
      g.circle(X + 10, Y + 9, 2.6, col)
      g.t(X + 17, Y + 12.4, label, size, 600, col)
      return w
    },
    ctx: x,
  }

  await draw(g)
  return cv
}

function jpegPdf(cv: HTMLCanvasElement) {
  const b64 = cv.toDataURL('image/jpeg', 0.93).split(',')[1]
  const bin = atob(b64)
  const jpg = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) jpg[i] = bin.charCodeAt(i)

  const enc = (s: string) => {
    const u = new Uint8Array(s.length)
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255
    return u
  }

  const content = `q ${PG.W} 0 0 ${PG.H} 0 0 cm /Im0 Do Q`
  const parts: Uint8Array[] = []
  const offs: number[] = []
  let len = 0
  const push = (p: string | Uint8Array) => {
    const u = typeof p === 'string' ? enc(p) : p
    parts.push(u)
    len += u.length
  }
  const obj = (n: number, body: Array<string | Uint8Array>) => {
    offs[n] = len
    push(`${n} 0 obj\n`)
    body.forEach(push)
    push('\nendobj\n')
  }

  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n')
  obj(1, ['<< /Type /Catalog /Pages 2 0 R >>'])
  obj(2, ['<< /Type /Pages /Kids [3 0 R] /Count 1 >>'])
  obj(3, [
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PG.W} ${PG.H}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`,
  ])
  obj(4, [
    `<< /Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`,
    jpg,
    '\nendstream',
  ])
  obj(5, [`<< /Length ${content.length} >>\nstream\n${content}\nendstream`])

  const xref = len
  push(
    `xref\n0 6\n0000000000 65535 f \n`
      + [1, 2, 3, 4, 5].map((n) => `${String(offs[n]).padStart(10, '0')} 00000 n \n`).join('')
      + `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`,
  )

  const out = new Uint8Array(len)
  let o = 0
  parts.forEach((p) => {
    out.set(p, o)
    o += p.length
  })
  return out
}

export function pdfSave(bytes: Uint8Array, name: string) {
  const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  setTimeout(() => {
    URL.revokeObjectURL(url)
    a.remove()
  }, 1500)
}

async function drawDocHead(
  g: G,
  kind: string,
  title: string,
  chip: [string, string, string] | null,
  logo: HTMLImageElement | null,
) {
  g.rr(0, 0, PG.W, 150, 0, '#F5F7FE')
  const x = g.ctx
  x.save()
  x.globalAlpha = 0.55
  for (let i = 0; i < 30; i++) {
    for (let j = 0; j < 7; j++) g.circle(16 + i * 20, 12 + j * 20, 0.9, '#C9D2F0')
  }
  x.restore()
  g.circle(560, 18, 70, 'rgba(255,192,0,.16)')
  if (logo) {
    const h = 70 * (logo.height / Math.max(logo.width, 1))
    g.img(logo, 40, 34, 70, h)
  }
  g.t(40, 100, 'Mille Services · Cité Keur Gorgui, Dakar', 8.5, 400, C.mut)
  g.t(40, 113, '+221 76 644 44 00 · +221 32 824 17 67', 8.5, 400, C.mut)

  const kw = g.w(kind, 8.5, 600) + 26
  g.rr(555 - kw, 34, kw, 20, 10, '#fff', C.line)
  g.circle(555 - kw + 11, 44, 2.8, C.yel)
  g.t(555 - kw + 18, 47.5, kind, 8.5, 600, C.blueD)
  g.t(555, 84, title, 24, 700, C.navy, 'right')
  if (chip) {
    const cw = g.w(chip[0], 8.5, 600) + 24
    g.chip(555 - cw, 96, chip[0], chip[1], chip[2])
  }
}

function drawDocFoot(g: G, left: string) {
  g.line(40, 800, 555)
  g.t(40, 816, left, 7.5, 400, C.mut)
  g.t(555, 816, 'mille-services.com · Assistance 24h/7', 7.5, 600, C.blueD, 'right')
}

function resultFromCanvas(cv: HTMLCanvasElement, title: string, fileName: string): FacturePdfResult {
  const safe = fileName.replace(/[\\/:*?"<>|]+/g, '-').trim()
  return {
    title,
    fileName: safe.endsWith('.pdf') ? safe : `${safe}.pdf`,
    img: cv.toDataURL('image/jpeg', 0.9),
    bytes: jpegPdf(cv),
  }
}

export async function buildFacturePdf(params: {
  inv: EntrepriseInvoice
  status: InvStatus
  paid: number
  rest: number
  client: FactureClientInfo
  logoUrl?: string
}): Promise<FacturePdfResult> {
  const { inv, status, paid, rest, client } = params
  const meta = INV_STATUS[status]
  const logo = await loadImage(
    params.logoUrl || `${window.location.origin}/images/logo/mille-services-logo-bleu.png`,
  )
  const offer =
    client.offerName
      ? (client.offerName.startsWith('Offre') ? client.offerName : `Offre ${client.offerName}`)
      : 'Offre'

  const cv = await canvasDoc(async (g) => {
    await drawDocHead(g, 'Facture', inv.id, [meta.label, meta.bg, meta.color], logo)

    g.rr(40, 170, 250, 92, 16, C.soft)
    g.t(56, 192, 'De', 8, 500, C.mut)
    g.t(56, 209, 'Mille Services', 12, 700)
    g.t(56, 225, 'Cité Keur Gorgui, Dakar, Sénégal', 8.5, 400, C.mut)
    g.t(56, 239, '+221 76 644 44 00', 8.5, 400, C.mut)

    g.rr(305, 170, 250, 92, 16, C.navy)
    g.t(321, 192, 'Facturé à', 8, 500, '#C9CFF0')
    g.t(321, 209, client.name || 'Entreprise', 12, 700, '#fff')
    g.wrap(321, 225, client.adresse || '—', 220, 8.5, 400, '#C9CFF0', 1.45)
    if (client.ninea) g.t(321, 253, `NINEA ${client.ninea}`, 8.5, 400, '#C9CFF0')

    g.rr(40, 276, 515, 46, 14, '#fff', C.line)
    ;(
      [
        ['Période', inv.label],
        ['Émise le', formatInvDate(inv.issued)],
        ['Échéance', formatInvDate(inv.due)],
        ['Offre', offer],
      ] as const
    ).forEach(([a, b], i) => {
      const X = 56 + i * 127
      g.t(X, 293, a, 8, 500, C.mut)
      g.t(X, 310, b, 10, 700, a === 'Échéance' && status === 'late' ? C.red : C.navy)
    })

    g.rr(40, 338, 515, 26, 13, C.soft2)
    g.t(56, 355, 'Désignation', 8.5, 600)
    g.t(330, 355, 'Fréquence', 8.5, 600)
    g.t(539, 355, 'Montant HT', 8.5, 600, C.navy, 'right')

    let y = 372
    for (const l of inv.lines) {
      const parts = String(l[0]).split(' · ')
      g.rr(48, y + 2, 30, 30, 9, '#F3F5FC')
      g.t(88, y + 15, parts[0] || '', 10, 600)
      if (parts.length > 1) g.t(88, y + 28, parts.slice(1).join(' · '), 8, 400, C.mut)
      g.t(330, y + 21, String(l[1]), 9, 400, C.mut)
      g.t(539, y + 21, `${fmt(l[2])} F`, 10, 700, C.navy, 'right')
      y += 40
      g.line(48, y - 2, 547)
    }

    y = Math.max(y, 380) + 16
    const TX = 330
    const TW = 225
    ;[
      ['Total HT', invoiceHt(inv)],
      ['TVA 18 %', invoiceTva(inv)],
    ].forEach(([a, b]) => {
      g.t(TX, y, String(a), 9.5, 400, C.mut)
      g.t(TX + TW, y, `${fmt(Number(b))} F`, 9.5, 600, C.navy, 'right')
      y += 18
    })
    g.line(TX, y - 6, TX + TW)
    y += 10
    g.t(TX, y, 'Total TTC', 12, 700)
    g.t(TX + TW, y, `${fmt(invoiceTtc(inv))} F`, 12, 700, C.navy, 'right')
    y += 18

    if (status !== 'annul') {
      g.t(TX, y, 'Déjà payé', 9.5, 500, C.green)
      g.t(TX + TW, y, `- ${fmt(paid)} F`, 9.5, 700, C.green, 'right')
      y += 12
      g.rr(TX - 10, y, TW + 10, 40, 14, rest ? C.yel : C.greenBg)
      g.t(TX + 4, y + 25, 'Reste à payer', 11, 700)
      g.t(TX + TW - 10, y + 25, `${fmt(rest)} F`, 14, 700, C.navy, 'right')
      y += 52
    } else {
      g.rr(TX - 10, y, TW + 10, 34, 14, '#EEF0F6')
      g.t(TX + 4, y + 21, 'Facture annulée', 10, 700, C.mut)
      y += 46
    }

    if (inv.note && inv.note.startsWith('FAC') === false && !inv.note.includes('-')) {
      /* note métier éventuelle — ignore UUID stocké en note */
    } else if (inv.note && /erreur|annul|remplac/i.test(inv.note)) {
      g.wrap(40, Math.min(y, 560), inv.note, 270, 8.5, 400, C.mut)
    }

    const PY = Math.max(y + 14, 640)
    g.rr(40, PY, 515, 120, 20, C.navy)
    g.ctx.save()
    g.rr(40, PY, 515, 120, 20)
    g.ctx.clip()
    g.circle(540, PY + 120, 60, 'rgba(74,125,242,.35)')
    g.ctx.restore()
    g.t(60, PY + 28, 'Comment payer', 12, 700, '#fff')
    g.t(
      60,
      PY + 44,
      `Payez en ligne depuis votre espace entreprise, ou par virement en indiquant la référence ${inv.id}.`,
      8.5,
      400,
      '#C9CFF0',
    )
    let cx = 60
    ;(
      [
        ['Wave', '#1DC8F2', '#fff'],
        ['Orange Money', '#FF7900', '#000'],
        ['Free Money', '#E3122E', '#fff'],
        ['Carte bancaire', '#fff', '#020B51'],
        ['Virement', '#4A7DF2', '#fff'],
      ] as const
    ).forEach(([n, bg, c]) => {
      cx += g.chip(cx, PY + 58, n, bg, c, 8) + 8
    })
    g.t(60, PY + 100, 'Banque CBAO · IBAN SN08 SN010 01234 0123456789 12', 9, 600, C.yel)

    drawDocFoot(g, `Facture ${inv.id} · ${client.name || 'Entreprise'} · Montants en francs CFA (FCFA)`)
  })

  return resultFromCanvas(cv, `Facture ${inv.id}`, `${inv.id}.pdf`)
}

export async function buildRecuPdf(params: {
  payment: EntreprisePayment
  inv?: EntrepriseInvoice | null
  paidOnInv?: number
  restOnInv?: number
  client: FactureClientInfo
  logoUrl?: string
}): Promise<FacturePdfResult> {
  const { payment, inv, client } = params
  const logo = await loadImage(
    params.logoUrl || `${window.location.origin}/images/logo/mille-services-logo-bleu.png`,
  )
  const paidOnInv = params.paidOnInv ?? payment.amt
  const restOnInv = params.restOnInv ?? 0

  const cv = await canvasDoc(async (g) => {
    await drawDocHead(
      g,
      'Reçu de paiement',
      payment.ref,
      ['Paiement reçu', C.greenBg, C.green],
      logo,
    )

    g.rr(40, 176, 515, 96, 22, C.greenBg)
    g.circle(84, 224, 22, C.green)
    g.ctx.save()
    g.ctx.translate(84, 224)
    g.ctx.scale(2.2, 2.2)
    g.check(0, 0)
    g.ctx.restore()
    g.t(120, 212, 'Montant reçu', 10, 500, C.green)
    g.t(120, 244, `${fmt(payment.amt)} FCFA`, 26, 700, C.green)

    g.rr(40, 292, 515, 92, 16, C.navy)
    g.t(58, 316, 'Reçu de', 8, 500, '#C9CFF0')
    g.t(58, 334, client.name || 'Entreprise', 13, 700, '#fff')
    g.wrap(58, 352, client.adresse || '—', 300, 8.5, 400, '#C9CFF0')

    let y = 410
    ;(
      [
        ['Date du paiement', formatInvDate(payment.date)],
        ['Facture réglée', payment.inv],
        ['Moyen de paiement', payment.method],
        ['Référence', payment.ref],
      ] as const
    ).forEach(([a, b]) => {
      g.t(56, y, a, 9.5, 400, C.mut)
      g.t(539, y, b, 10.5, 700, C.navy, 'right')
      g.line(40, y + 12, 555)
      y += 34
    })

    if (inv) {
      y += 10
      g.rr(40, y, 515, 52, 16, C.soft)
      g.t(56, y + 22, `Situation de la facture ${inv.id}`, 9, 600)
      g.t(
        56,
        y + 38,
        `Total TTC ${fmt(invoiceTtc(inv))} F · Déjà payé ${fmt(paidOnInv)} F`,
        8.5,
        400,
        C.mut,
      )
      g.t(539, y + 32, `Reste ${fmt(restOnInv)} F`, 11, 700, C.navy, 'right')
      y += 52
    }

    g.t(40, y + 38, 'Merci pour votre confiance.', 11, 600)
    drawDocFoot(g, `Reçu ${payment.ref} · document généré par l'espace entreprise Mille Services`)
  })

  return resultFromCanvas(cv, `Reçu ${payment.ref}`, `Recu-${payment.ref}.pdf`)
}
