/** Générateur PDF rapport (canvas → JPEG → PDF, multi-pages). */

const PG = { W: 595, H: 842, S: 2.5 }
const C = {
  navy: '#020B51',
  yel: '#FFC000',
  blueD: '#2149C4',
  mut: '#5B6180',
  soft: '#F5F7FE',
  line: '#EAEDF5',
  green: '#1E7A4A',
  greenBg: '#E3F6EA',
  softBlue: '#E8EEFF',
  softYel: '#FFF3CC',
  softYelTxt: '#8A5A00',
}

export type RapportPdfEtat = {
  label: string
  value: string
  bg?: string
  color?: string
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
  /** Champs enrichis (état des lieux superviseur) */
  options?: string
  clientKind?: string
  clientPhone?: string
  clientEmail?: string
  siteTitle?: string
  siteType?: string
  siteAcces?: string
  siteContactTel?: string
  superviseur?: string
  presents?: string
  etats?: RapportPdfEtat[]
  etatGlobal?: string
  complements?: string
  photosAvant?: string[]
  photosActuel?: { src: string; cap?: string }[]
  validatedBy?: string
  validatedOn?: string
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
    if (/^https?:\/\//i.test(src)) im.crossOrigin = 'anonymous'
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
      x.fillText(String(s ?? ''), X, Y)
      x.textAlign = 'left'
    },
    w: (s, size = 10, weight = 400) => {
      x.font = `${weight} ${size}px Poppins, Arial, sans-serif`
      return x.measureText(String(s ?? '')).width
    },
    wrap: (X, Y, s, maxW, size = 10, weight = 400, col = C.navy, lh = 1.45) => {
      x.font = `${weight} ${size}px Poppins, Arial, sans-serif`
      const words = String(s ?? '').split(/\s+/)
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

function jpegBytes(cv: HTMLCanvasElement) {
  const b64 = cv.toDataURL('image/jpeg', 0.92).split(',')[1]
  const bin = atob(b64)
  const jpg = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) jpg[i] = bin.charCodeAt(i)
  return jpg
}

function jpegPdfMulti(pages: HTMLCanvasElement[]) {
  const enc = (s: string) => {
    const u = new Uint8Array(s.length)
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255
    return u
  }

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

  const pageCount = pages.length
  const pageObjs: number[] = []
  const imgObjs: number[] = []
  const contentObjs: number[] = []
  let next = 3
  for (let i = 0; i < pageCount; i++) {
    pageObjs.push(next++)
    imgObjs.push(next++)
    contentObjs.push(next++)
  }

  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n')
  obj(1, ['<< /Type /Catalog /Pages 2 0 R >>'])
  obj(2, [
    `<< /Type /Pages /Kids [${pageObjs.map((n) => `${n} 0 R`).join(' ')}] /Count ${pageCount} >>`,
  ])

  pages.forEach((cv, i) => {
    const jpg = jpegBytes(cv)
    const content = `q ${PG.W} 0 0 ${PG.H} 0 0 cm /Im${i} Do Q`
    obj(pageObjs[i], [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PG.W} ${PG.H}] /Resources << /XObject << /Im${i} ${imgObjs[i]} 0 R >> >> /Contents ${contentObjs[i]} 0 R >>`,
    ])
    obj(imgObjs[i], [
      `<< /Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`,
      jpg,
      '\nendstream',
    ])
    obj(contentObjs[i], [`<< /Length ${content.length} >>\nstream\n${content}\nendstream`])
  })

  const xref = len
  const maxObj = next - 1
  push(
    `xref\n0 ${maxObj + 1}\n0000000000 65535 f \n`
      + Array.from({ length: maxObj }, (_, i) => i + 1)
        .map((n) => `${String(offs[n]).padStart(10, '0')} 00000 n \n`)
        .join('')
      + `trailer\n<< /Size ${maxObj + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`,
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

async function iconFromSvg(svgInner: string | undefined): Promise<HTMLImageElement | null> {
  if (!svgInner) return null
  const svg = svgInner.includes('<svg')
    ? svgInner.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256">${svgInner}</svg>`
  return loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`)
}

function drawFoot(g: G, left: string, page: number, total: number) {
  g.line(40, 808, 555)
  g.t(40, 824, left, 7.5, 400, C.mut)
  g.t(555, 824, `Page ${page}/${total}`, 7.5, 600, C.blueD, 'right')
}

function measureWrapHeight(text: string, maxW: number, size = 10, lh = 1.45) {
  const approx = Math.max(1, Math.ceil((String(text).length * size * 0.48) / maxW))
  return Math.max(size * lh, approx * size * lh)
}

export async function downloadRapportPdf(input: RapportPdfInput) {
  const logo = await loadImage(input.logoUrl)
  const icon = await iconFromSvg(input.iconSvgHtml)
  const rich = Boolean(
    input.etats?.length
      || input.photosAvant?.length
      || input.photosActuel?.length
      || input.superviseur
      || input.clientPhone
      || input.complements
      || input.validatedBy,
  )

  const avantImgs = await Promise.all((input.photosAvant || []).slice(0, 8).map((s) => loadImage(s)))
  const actuelImgs = await Promise.all(
    (input.photosActuel || []).slice(0, 8).map(async (p) => ({
      im: await loadImage(p.src),
      cap: p.cap || '',
    })),
  )

  type Block =
    | { kind: 'banner' }
    | { kind: 'cards' }
    | { kind: 'intervenants' }
    | { kind: 'section'; title: string }
    | { kind: 'etat'; item: RapportPdfEtat }
    | { kind: 'text'; title?: string; body: string; box?: boolean }
    | { kind: 'photos'; title: string; items: { im: HTMLImageElement | null; cap: string }[] }
    | { kind: 'validation' }
    | { kind: 'legacy' }

  const blocks: Block[] = []

  if (rich) {
    blocks.push({ kind: 'banner' }, { kind: 'cards' }, { kind: 'intervenants' })
    if (input.etats?.length) {
      blocks.push({ kind: 'section', title: 'État des lieux' })
      input.etats.forEach((item) => blocks.push({ kind: 'etat', item }))
      if (input.etatGlobal?.trim()) {
        blocks.push({ kind: 'text', body: input.etatGlobal.trim(), box: true })
      }
    }
    blocks.push({
      kind: 'text',
      title: 'Observations',
      body: input.observations || 'Aucune observation.',
    })
    const avantOk = avantImgs
      .map((im, i) => ({ im, cap: '' }))
      .filter((x) => x.im)
    if (avantOk.length) {
      blocks.push({
        kind: 'photos',
        title: `Photos avant intervention · ${avantOk.length}`,
        items: avantOk,
      })
    }
    const actuelOk = actuelImgs.filter((x) => x.im)
    if (actuelOk.length) {
      blocks.push({
        kind: 'photos',
        title: `Photos de l’état actuel · ${actuelOk.length}`,
        items: actuelOk as { im: HTMLImageElement | null; cap: string }[],
      })
    }
    if (input.complements?.trim()) {
      blocks.push({
        kind: 'text',
        title: 'Compléments',
        body: input.complements.trim(),
      })
    }
    blocks.push({ kind: 'validation' })
  } else {
    blocks.push({ kind: 'legacy' })
  }

  const FOOT_Y = 800
  const pages: HTMLCanvasElement[] = []

  const estimate = (b: Block): number => {
    switch (b.kind) {
      case 'banner':
        return 78
      case 'cards':
        return 118
      case 'intervenants':
        return 100
      case 'section':
        return 28
      case 'etat':
        return 28
      case 'text':
        return (
          (b.title ? 28 : 8)
          + (b.box ? 18 : 0)
          + measureWrapHeight(b.body, 480)
          + 18
        )
      case 'photos':
        return 28 + Math.ceil(b.items.length / 3) * 118 + 12
      case 'validation':
        return 70
      case 'legacy':
        return 520
      default:
        return 40
    }
  }

  type PagePlan = { blocks: Block[]; startY: number }
  const plans: PagePlan[] = []
  let current: Block[] = []
  let y = 168
  const pushPage = () => {
    if (!current.length) return
    plans.push({ blocks: current, startY: plans.length === 0 ? 168 : 56 })
    current = []
    y = 56
  }

  for (const b of blocks) {
    const h = estimate(b)
    if (y + h > FOOT_Y - 16 && current.length) pushPage()
    current.push(b)
    y += h + 8
  }
  pushPage()
  if (!plans.length) plans.push({ blocks: [{ kind: 'legacy' }], startY: 168 })

  const total = plans.length
  const footLeft = `Rapport ${input.ref} · ${input.client}`

  for (let pi = 0; pi < plans.length; pi++) {
    const plan = plans[pi]
    const cv = await canvasDoc(async (g) => {
      if (pi === 0) {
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
          g.img(logo, 40, 34, 70, Math.min(h, 42))
        }
        g.t(40, 100, 'Mille Services · Cité Keur Gorgui, Dakar', 8.5, 400, C.mut)
        g.t(40, 113, '+221 76 644 44 00 · +221 32 824 17 67', 8.5, 400, C.mut)
        const kind = 'Rapport de prestation'
        const kw = g.w(kind, 8.5, 600) + 26
        g.rr(555 - kw, 34, kw, 20, 10, '#fff', C.line)
        g.circle(555 - kw + 11, 44, 2.8, C.yel)
        g.t(555 - kw + 18, 47.5, kind, 8.5, 600, C.blueD)
        g.t(555, 84, input.ref, 22, 700, C.navy, 'right')
        const chip = 'État des lieux validé'
        const cw = g.w(chip, 8.5, 600) + 24
        g.chip(555 - cw, 96, chip, C.greenBg, C.green)
      } else {
        g.t(40, 36, `Rapport ${input.ref}`, 11, 700, C.navy)
        g.t(555, 36, 'Suite', 9, 500, C.mut, 'right')
        g.line(40, 44, 555)
      }

      let yy = plan.startY

      for (const b of plan.blocks) {
        if (b.kind === 'banner') {
          g.rr(40, yy, 515, 70, 16, C.navy)
          g.t(56, yy + 22, 'Nature de la prestation', 8.5, 500, '#A8B0E0')
          g.t(56, yy + 42, input.service, 14, 700, '#fff')
          if (input.options) g.t(56, yy + 58, input.options, 9, 400, '#C9CFF0')
          g.t(535, yy + 28, input.dateLabel, 10, 600, '#fff', 'right')
          g.t(535, yy + 46, `Durée ${input.duree || '—'}`, 9, 400, '#A8B0E0', 'right')
          yy += 84
          continue
        }

        if (b.kind === 'cards') {
          const cardH = 108
          g.rr(40, yy, 250, cardH, 14, '#fff', C.line)
          g.rr(40, yy, 250, 22, 0, C.softBlue)
          // clip top radii visually
          g.rr(40, yy, 250, 22, 10, C.softBlue)
          g.t(54, yy + 15, 'CLIENT', 8, 700, C.blueD)
          g.t(54, yy + 40, input.client, 11, 700)
          g.t(54, yy + 54, input.clientKind || '', 8.5, 400, C.mut)
          g.t(54, yy + 74, `Téléphone · ${input.clientPhone || '—'}`, 8.5, 400, C.mut)
          g.t(54, yy + 90, `E-mail · ${input.clientEmail || '—'}`, 8.5, 400, C.mut)

          g.rr(305, yy, 250, cardH, 14, '#fff', C.line)
          g.rr(305, yy, 250, 22, 10, C.softYel)
          g.t(319, yy + 15, 'SITE D’INTERVENTION', 8, 700, C.softYelTxt)
          const siteHead = [input.siteTitle || input.siteLine, input.siteType ? `(${input.siteType})` : '']
            .filter(Boolean)
            .join(' ')
          g.wrap(319, yy + 40, siteHead, 220, 10, 700, C.navy)
          g.wrap(319, yy + 56, input.siteLine, 220, 8.5, 400, C.mut)
          g.t(319, yy + 78, `Accès · ${input.siteAcces || '—'}`, 8.5, 400, C.mut)
          g.wrap(
            319,
            yy + 92,
            `Contact · ${input.contact || '—'}${input.siteContactTel ? ` ${input.siteContactTel}` : ''}`,
            220,
            8.5,
            400,
            C.mut,
          )
          yy += cardH + 16
          continue
        }

        if (b.kind === 'intervenants') {
          g.t(40, yy + 4, 'Intervenants', 12, 700)
          yy += 16
          const cols = [
            ['Prestataire', input.intervenant || '—', input.service],
            ['Superviseur', input.superviseur || '—', 'Mille Services'],
            ['Présents sur le site', input.presents || input.contact || '—', 'Côté client'],
          ] as const
          cols.forEach(([a, b2, c], i) => {
            const X = 40 + i * 175
            g.rr(X, yy, 165, 62, 12, C.soft)
            g.t(X + 12, yy + 18, a.toUpperCase(), 7.5, 600, C.mut)
            g.wrap(X + 12, yy + 36, b2, 140, 10, 700, C.navy)
            g.t(X + 12, yy + 52, c, 8, 400, C.mut)
          })
          yy += 78
          continue
        }

        if (b.kind === 'section') {
          g.t(40, yy + 8, b.title, 12, 700)
          yy += 22
          continue
        }

        if (b.kind === 'etat') {
          g.rr(40, yy, 515, 24, 8, '#fff', C.line)
          g.t(52, yy + 16, b.item.label, 9.5, 600)
          const bg = b.item.bg || C.soft
          const col = b.item.color || C.mut
          const tw = g.w(b.item.value, 8, 600) + 16
          g.rr(535 - tw, yy + 4, tw, 16, 8, bg)
          g.t(535 - tw + 8, yy + 15, b.item.value, 8, 600, col)
          yy += 28
          continue
        }

        if (b.kind === 'text') {
          if (b.title) {
            g.t(40, yy + 8, b.title, 12, 700)
            yy += 20
          }
          if (b.box) {
            const h = measureWrapHeight(b.body, 480) + 20
            g.rr(40, yy, 515, h, 12, C.soft)
            g.wrap(54, yy + 16, b.body, 480, 9.5, 400, C.navy)
            yy += h + 12
          } else {
            yy = g.wrap(40, yy + 8, b.body, 515, 10, 400, C.mut) + 16
          }
          continue
        }

        if (b.kind === 'photos') {
          g.t(40, yy + 8, b.title, 12, 700)
          yy += 22
          const gap = 10
          const cellW = (515 - gap * 2) / 3
          const cellH = 100
          b.items.forEach((ph, i) => {
            const col = i % 3
            const row = Math.floor(i / 3)
            const X = 40 + col * (cellW + gap)
            const Y = yy + row * (cellH + 22)
            g.rr(X, Y, cellW, cellH, 10, C.soft)
            if (ph.im) {
              const iw = ph.im.width
              const ih = ph.im.height
              const scale = Math.max(cellW / iw, cellH / ih)
              const dw = iw * scale
              const dh = ih * scale
              const sx = (dw - cellW) / 2 / scale
              const sy = (dh - cellH) / 2 / scale
              g.ctx.save()
              g.ctx.beginPath()
              if (g.ctx.roundRect) g.ctx.roundRect(X, Y, cellW, cellH, 10)
              else g.ctx.rect(X, Y, cellW, cellH)
              g.ctx.clip()
              g.ctx.drawImage(ph.im, sx, sy, cellW / scale, cellH / scale, X, Y, cellW, cellH)
              g.ctx.restore()
            }
            if (ph.cap) g.t(X, Y + cellH + 12, ph.cap.slice(0, 36), 7.5, 400, C.mut)
          })
          yy += Math.ceil(b.items.length / 3) * (cellH + 22) + 8
          continue
        }

        if (b.kind === 'validation') {
          g.rr(40, yy, 515, 54, 14, C.greenBg)
          g.circle(66, yy + 27, 14, C.green)
          g.check(66, yy + 27, '#fff')
          g.t(90, yy + 22, `Validé par ${input.validatedBy || input.superviseur || '—'}`, 11, 700, C.green)
          g.t(
            90,
            yy + 40,
            `Superviseur Mille Services${input.validatedOn ? ` · le ${input.validatedOn}` : ''}`,
            9,
            400,
            '#3D8A5C',
          )
          yy += 66
          continue
        }

        if (b.kind === 'legacy') {
          g.rr(40, yy, 515, 84, 20, C.soft)
          g.rr(56, yy + 14, 56, 56, 16, '#fff')
          if (icon) g.img(icon, 62, yy + 20, 44, 44)
          g.t(126, yy + 34, input.service, 16, 700)
          g.t(126, yy + 52, input.siteLine, 9, 400, C.mut)
          g.t(
            126,
            yy + 68,
            `Intervention du ${input.dateLabel} · durée ${input.duree}`,
            9,
            500,
            C.blueD,
          )
          yy += 106
          ;[
            ['Client', input.client],
            ['Contact sur place', input.contact],
            ['Intervenant', input.intervenant],
          ].forEach(([a, b2], i) => {
            const X = 40 + i * 175
            g.rr(X, yy, 165, 52, 14, '#fff', C.line)
            g.t(X + 14, yy + 20, a, 8, 500, C.mut)
            g.wrap(X + 14, yy + 38, b2, 140, 10, 700)
          })
          yy += 72
          g.t(40, yy, 'Travaux réalisés', 13, 700)
          yy += 16
          input.travaux.forEach((t) => {
            g.circle(52, yy + 8, 7, C.greenBg)
            g.check(52, yy + 8, C.green)
            g.wrap(68, yy + 12, t, 470, 10, 400, C.navy)
            yy += 24
          })
          yy += 10
          g.t(40, yy, 'Observations du prestataire', 13, 700)
          yy += 14
          g.rr(40, yy, 515, 64, 16, C.soft)
          g.wrap(56, yy + 26, input.observations, 480, 10, 400, C.navy)
          yy += 86
          g.rr(40, yy, 250, 82, 18, C.navy)
          g.t(58, yy + 26, 'Validation sur site', 9, 500, '#C9CFF0')
          g.t(58, yy + 48, `Signé par ${input.contact}`, 11, 700, '#fff')
          g.t(58, yy + 66, input.dateLabel, 8.5, 400, '#C9CFF0')
          g.rr(305, yy, 250, 82, 18, C.yel)
          g.t(323, yy + 26, 'Note donnée', 9, 600, C.navy)
          for (let i = 0; i < 5; i++) {
            g.t(323 + i * 20, yy + 58, '★', 20, 700, i < input.note ? C.navy : 'rgba(2,11,81,.25)')
          }
          g.t(430, yy + 58, `${input.note} / 5`, 13, 700)
        }
      }

      drawFoot(g, footLeft, pi + 1, total)
    })
    pages.push(cv)
  }

  const safeName = input.fileName.replace(/[\\/:*?"<>|]+/g, '-').trim()
  pdfSave(jpegPdfMulti(pages), safeName.endsWith('.pdf') ? safeName : `${safeName}.pdf`)
}
