function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

function buildTableHtml(columns, rows) {
  const header = columns.map((column) => `<th>${escapeHtml(column.header)}</th>`).join('')
  const body = rows
    .map((row) => {
      const cells = columns
        .map((column) => `<td>${escapeHtml(row[column.key])}</td>`)
        .join('')
      return `<tr>${cells}</tr>`
    })
    .join('')

  return `<table><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table>`
}

function buildDocument(title, sections) {
  const date = new Date().toLocaleString('es-MX')
  const content = sections
    .map((section) => {
      const rows = section.rows.length
        ? buildTableHtml(section.columns, section.rows)
        : '<p class="empty">Sin registros para mostrar.</p>'

      return `
        <section>
          <h2>${escapeHtml(section.title)}</h2>
          ${rows}
        </section>
      `
    })
    .join('')

  return `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(title)}</title>
        <style>
          body {
            color: #17283c;
            font-family: Arial, sans-serif;
            margin: 28px;
          }
          h1 {
            font-size: 24px;
            margin: 0 0 4px;
          }
          h2 {
            border-bottom: 2px solid #1d9bf0;
            font-size: 17px;
            margin: 24px 0 10px;
            padding-bottom: 6px;
          }
          .meta {
            color: #5b718c;
            font-size: 12px;
            margin-bottom: 18px;
          }
          table {
            border-collapse: collapse;
            font-size: 11px;
            width: 100%;
          }
          th {
            background: #1d9bf0;
            color: white;
            text-align: left;
          }
          th,
          td {
            border: 1px solid #d7e2ef;
            padding: 7px;
          }
          tr:nth-child(even) td {
            background: #f5f9fd;
          }
          .empty {
            color: #6b7f95;
            font-style: italic;
          }
          @media print {
            body {
              margin: 18mm;
            }
          }
        </style>
      </head>
      <body>
        <h1>${escapeHtml(title)}</h1>
        <div class="meta">Generado por LudiGest el ${escapeHtml(date)}</div>
        ${content}
      </body>
    </html>
  `
}

function safeFileName(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function downloadExcel(title, sections) {
  const html = buildDocument(title, sections)
  const blob = new Blob([html], {
    type: 'application/vnd.ms-excel;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = `${safeFileName(title)}.xls`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function downloadPdf(title, sections) {
  const printWindow = window.open('', '_blank', 'width=1024,height=720')

  if (!printWindow) {
    throw new Error('El navegador bloqueo la ventana de impresion. Permite ventanas emergentes para descargar PDF.')
  }

  printWindow.document.open()
  printWindow.document.write(buildDocument(title, sections))
  printWindow.document.close()
  printWindow.focus()

  window.setTimeout(() => {
    printWindow.print()
  }, 300)
}
