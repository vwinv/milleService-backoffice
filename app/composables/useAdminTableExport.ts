function cleanCell(value: string) {
  return value.replace(/\s+/g, ' ').trim()
}

function sheetNameFromIndex(index: number, title?: string) {
  const raw = (title || `Feuille ${index + 1}`).replace(/[\\/?*[\]]/g, ' ').trim()
  return (raw || `Feuille ${index + 1}`).slice(0, 31)
}

function extractTables(root: HTMLElement) {
  const tables = Array.from(root.querySelectorAll<HTMLTableElement>('table'))
  return tables
    .map((table, index) => {
      const rows = Array.from(table.querySelectorAll('tr'))
        .map((row) =>
          Array.from(row.querySelectorAll<HTMLElement>('th, td')).map((cell) =>
            cleanCell(cell.textContent ?? ''),
          ),
        )
        .filter((cells) => cells.some((cell) => cell.length > 0))
        .filter((cells) => {
          const joined = cells.join(' ').toLowerCase()
          return !joined.includes('chargement') && !joined.includes('aucun')
        })

      if (!rows.length) return null
      return {
        name: sheetNameFromIndex(index, table.dataset.exportTitle || table.dataset.csvTitle),
        rows,
      }
    })
    .filter((sheet): sheet is { name: string; rows: string[][] } => Boolean(sheet))
}

function fileSlugFromPath(path: string) {
  const cleaned = path
    .replace(/^\/admin\/?/, '')
    .replace(/\/+/g, '-')
    .replace(/[^a-zA-Z0-9-_]/g, '')
  return cleaned || 'dashboard'
}

export async function exportAdminTablesToXlsx(root: HTMLElement, routePath: string) {
  const sheets = extractTables(root)
  if (!sheets.length) {
    throw new Error('Aucune donnée tabulaire à exporter.')
  }

  const XLSX = await import('xlsx')
  const workbook = XLSX.utils.book_new()

  for (const sheet of sheets) {
    const worksheet = XLSX.utils.aoa_to_sheet(sheet.rows)
    const colCount = Math.max(...sheet.rows.map((row) => row.length), 1)
    worksheet['!cols'] = Array.from({ length: colCount }, () => ({ wch: 18 }))
    XLSX.utils.book_append_sheet(workbook, worksheet, sheet.name)
  }

  const date = new Date().toISOString().slice(0, 10)
  const filename = `mille-services-${fileSlugFromPath(routePath)}-${date}.xlsx`
  XLSX.writeFile(workbook, filename)
}
