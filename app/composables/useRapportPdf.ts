/** Générateur PDF rapport (même méthode que le prototype canvas → JPEG → PDF). */

const PG = { W: 595, H: 842, S: 3 }
const C = {
  navy: '#020B51',
  yel: '#FFC000',
  blueD: '#2149C4',
  mut: '#5B6180',
  soft: '#F5F7FE',
  line: '#EAEDF5',
  green: '#1E7A4A',
  greenBg: '#E3F6EA',
}

export type RapportPdfInput = {
  ref: string
  fileName: string
  service: string
  siteLine: string
  dateLabel: string
  duree: string
  client: string
  contact: string
  intervenant: string
  travaux: string[]
  observations: string
  note: number
  logoUrl: string
  iconSvgHtml?: string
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
  chip: (x: number, y: number, label: string, bg: string, col: string) => number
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
      const words = String(s).split(' ')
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
    chip: (X, Y, label, bg, col) => {
      const tw = g.w(label, 8.5, 600)
      const w = tw + 24
      g.rr(X, Y, w, 18, 9, bg)
      g.circle(X + 10, Y + 9, 2.6, col)
      g.t(X + 17, Y + 12.4, label, 8.5, 600, col)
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

function pdfSave(bytes: Uint8Array, name: string) {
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

async function drawDocHead(g: G, title: string, logo: HTMLImageElement | null) {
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

  const kind = 'Rapport de prestation'
  const kw = g.w(kind, 8.5, 600) + 26
  g.rr(555 - kw, 34, kw, 20, 10, '#fff', C.line)
  g.circle(555 - kw + 11, 44, 2.8, C.yel)
  g.t(555 - kw + 18, 47.5, kind, 8.5, 600, C.blueD)
  g.t(555, 84, title, 24, 700, C.navy, 'right')
  const chip = 'Terminée'
  const cw = g.w(chip, 8.5, 600) + 24
  g.chip(555 - cw, 96, chip, C.greenBg, C.green)
}

function drawDocFoot(g: G, left: string) {
  g.line(40, 800, 555)
  g.t(40, 816, left, 7.5, 400, C.mut)
  g.t(555, 816, 'mille-services.com · Assistance 24h/7', 7.5, 600, C.blueD, 'right')
}

async function iconFromSvg(svgInner: string | undefined): Promise<HTMLImageElement | null> {
  if (!svgInner) return null
  // serviceIconHtml returns a full <svg>…</svg>
  const svg = svgInner.includes('<svg')
    ? svgInner.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256">${svgInner}</svg>`
  return loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`)
}

export async function downloadRapportPdf(input: RapportPdfInput) {
  const logo = await loadImage(input.logoUrl)
  const icon = await iconFromSvg(input.iconSvgHtml)

  const cv = await canvasDoc(async (g) => {
    await drawDocHead(g, input.ref, logo)

    g.rr(40, 170, 515, 84, 20, C.soft)
    g.rr(56, 184, 56, 56, 16, '#fff')
    if (icon) g.img(icon, 62, 190, 44, 44)
    g.t(126, 204, input.service, 16, 700)
    g.t(126, 222, input.siteLine, 9, 400, C.mut)
    g.t(126, 238, `Intervention du ${input.dateLabel} · durée ${input.duree}`, 9, 500, C.blueD)

    let y = 276
    ;[
      ['Client', input.client],
      ['Contact sur place', input.contact],
      ['Intervenant', input.intervenant],
    ].forEach(([a, b], i) => {
      const X = 40 + i * 175
      g.rr(X, y, 165, 52, 14, '#fff', C.line)
      g.t(X + 14, y + 20, a, 8, 500, C.mut)
      g.t(X + 14, y + 38, b, 10, 700)
    })

    y = 360
    g.t(40, y, 'Travaux réalisés', 13, 700)
    y += 16
    input.travaux.forEach((t) => {
      g.circle(52, y + 8, 7, C.greenBg)
      g.check(52, y + 8, C.green)
      g.wrap(68, y + 12, t, 470, 10, 400, C.navy)
      y += 24
    })

    y += 14
    g.t(40, y, 'Observations du prestataire', 13, 700)
    y += 14
    g.rr(40, y, 515, 64, 16, C.soft)
    g.wrap(56, y + 26, input.observations, 480, 10, 400, C.navy)

    y += 90
    g.rr(40, y, 250, 82, 18, C.navy)
    g.t(58, y + 26, 'Validation sur site', 9, 500, '#C9CFF0')
    g.t(58, y + 48, `Signé par ${input.contact}`, 11, 700, '#fff')
    g.t(58, y + 66, input.dateLabel, 8.5, 400, '#C9CFF0')

    g.rr(305, y, 250, 82, 18, C.yel)
    g.t(323, y + 26, 'Note donnée', 9, 600, C.navy)
    for (let i = 0; i < 5; i++) {
      g.t(323 + i * 20, y + 58, '★', 20, 700, i < input.note ? C.navy : 'rgba(2,11,81,.25)')
    }
    g.t(430, y + 58, `${input.note} / 5`, 13, 700)

    drawDocFoot(g, `Rapport ${input.ref} · ${input.client}`)
  })

  const safeName = input.fileName.replace(/[\\/:*?"<>|]+/g, '-').trim()
  pdfSave(jpegPdf(cv), safeName.endsWith('.pdf') ? safeName : `${safeName}.pdf`)
}
