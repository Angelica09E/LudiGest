export function LoansPage({
  filters,
  gameMap,
  loans,
  onAddLoan,
  onDeleteLoan,
  onExportExcel,
  onExportPdf,
  onFilterChange,
  onReturnLoan,
  onShowTicket,
  studentMap,
  total,
}) {
  return (
    <div>
      <div className="toolbar">
        <input
          className="search-box"
          placeholder="🔍 Buscar por folio, alumno o juego..."
          value={filters.query}
          onChange={(event) =>
            onFilterChange((current) => ({ ...current, query: event.target.value }))
          }
        />
        <select
          className="form-sel"
          value={filters.status}
          onChange={(event) =>
            onFilterChange((current) => ({ ...current, status: event.target.value }))
          }
        >
          <option value="">Todos los estados</option>
          {['ACTIVO', 'VENCIDO', 'DEVUELTO'].map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <select
          className="form-sel"
          value={filters.grade}
          onChange={(event) =>
            onFilterChange((current) => ({ ...current, grade: event.target.value }))
          }
        >
          <option value="">Todos los grados</option>
          {['1', '2', '3', '4', '5', '6'].map((grade) => (
            <option key={grade} value={grade}>
              {grade}° grado
            </option>
          ))}
        </select>
        <select
          className="form-sel"
          value={filters.group}
          onChange={(event) =>
            onFilterChange((current) => ({ ...current, group: event.target.value }))
          }
        >
          <option value="">Todos los grupos</option>
          {['A', 'B', 'C'].map((group) => (
            <option key={group} value={group}>
              Grupo {group}
            </option>
          ))}
        </select>
        <button className="btn btn-primary" onClick={onAddLoan}>
          Añadir Prestamo
        </button>
      </div>

      <section className="card">
        <div className="card-head">
          <h3>📋Registro de Prestamos</h3>
          <span className="td-mono">{total} registros historicos</span>
          <div className="card-actions">
            <button className="btn btn-ghost btn-sm" onClick={onExportExcel}>📊 Excel</button>
            <button className="btn btn-ghost btn-sm" onClick={onExportPdf}>📄 PDF</button>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Folio</th>
                <th>Alumno</th>
                <th>Juego</th>
                <th>Fecha Prestamo</th>
                <th>Fecha Limite</th>
                <th>Dias</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => {
                const student = studentMap[loan.studentId]
                const game = gameMap[loan.gameId]

                return (
                  <tr key={loan.id}>
                    <td className="td-mono">{loan.folio}</td>
                    <td>
                      <strong>{student?.name}</strong>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text3)' }}>
                        {student?.gradeLabel} · {student?.enrollment}
                      </div>
                    </td>
                    <td>{game?.name}</td>
                    <td className="td-mono">{formatDate(loan.loanDate)}</td>
                    <td
                      className="td-mono"
                      style={loan.status === 'VENCIDO' ? { color: 'var(--red)' } : undefined}
                    >
                      {formatDate(loan.dueDate)}
                    </td>
                    <td
                      className="td-mono"
                      style={loan.status === 'VENCIDO' ? { color: 'var(--red)' } : undefined}
                    >
                      {loan.status === 'VENCIDO' ? `+${loan.durationDays}` : loan.durationDays}
                    </td>
                    <td>
                      <span className={`badge ${getLoanBadge(loan.status)}`}>
                        {loan.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-yellow btn-xs"
                        onClick={() => onShowTicket(loan.id)}
                      >
                        🎫 Ticket
                      </button>{' '}
                      {loan.status !== 'DEVUELTO' ? (
                        <button
                          className="btn btn-green btn-xs"
                          onClick={() => onReturnLoan(loan.id)}
                        >
                          ✅ Dev.
                        </button>
                      ) : (
                        <button className="btn btn-ghost btn-xs" disabled>
                          ✅ Dev.
                        </button>
                      )}{' '}
                      <button
                        className="btn btn-red btn-xs"
                        disabled={loan.status !== 'DEVUELTO'}
                        onClick={() => onDeleteLoan(loan.id)}
                        title={
                          loan.status !== 'DEVUELTO'
                            ? 'Solo se puede eliminar si el prestamo esta devuelto'
                            : 'Ocultar prestamo'
                        }
                      >
                        🗑️ Eliminar
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <span>
            Mostrando {loans.length} de {total} registros
          </span>
          <div className="page-btns">
            <div className="pg-btn active">1</div>
          </div>
        </div>
      </section>
    </div>
  )
}

function getLoanBadge(status) {
  const badges = {
    ACTIVO: 'badge-blue',
    VENCIDO: 'badge-red',
    DEVUELTO: 'badge-green',
  }

  return badges[status] ?? 'badge-gray'
}

function formatDate(value) {
  const [year, month, day] = value.split('-')
  return `${day}/${month}/${year}`
}
