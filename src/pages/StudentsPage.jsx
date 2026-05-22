export function StudentsPage({
  filters,
  loansPerStudent,
  onAddStudent,
  onDeleteStudent,
  onEditStudent,
  onExportExcel,
  onExportPdf,
  onFilterChange,
  students,
  total,
}) {
  return (
    <div>
      <div className="toolbar">
        <input
          className="search-box"
          placeholder="🔍 Buscar por nombre o matricula..."
          value={filters.query}
          onChange={(event) => onFilterChange((current) => ({ ...current, query: event.target.value }))}
        />
        <select
          className="form-sel"
          value={filters.grade}
          onChange={(event) => onFilterChange((current) => ({ ...current, grade: event.target.value }))}
        >
          <option value="">Todos los grados</option>
          {['1', '2', '3', '4', '5', '6'].map((grade) => (
            <option key={grade} value={grade}>{grade}°</option>
          ))}
        </select>
        <select
          className="form-sel"
          value={filters.group}
          onChange={(event) => onFilterChange((current) => ({ ...current, group: event.target.value }))}
        >
          <option value="">Todos los grupos</option>
          {['A', 'B', 'C'].map((group) => (
            <option key={group} value={group}>Grupo {group}</option>
          ))}
        </select>
        <button className="btn btn-primary" onClick={() => onAddStudent()}>
          ➕ Añadir Alumno
        </button>
      </div>

      <section className="card">
        <div className="card-head">
          <h3>👧 Listado de Alumnos</h3>
          <span className="td-mono">{total} registros</span>
          <div className="card-actions">
            <button className="btn btn-ghost btn-sm" onClick={onExportExcel}>📊 Excel</button>
            <button className="btn btn-ghost btn-sm" onClick={onExportPdf}>📄 PDF</button>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Matricula</th>
                <th>Alumno</th>
                <th>Grado</th>
                <th>Prestamos Activos</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => {
                const activeCount = loansPerStudent[student.id] ?? 0
                const badgeClass = activeCount === 0 ? 'badge-gray' : activeCount > 1 ? 'badge-red' : 'badge-blue'
                return (
                  <tr key={student.id}>
                    <td className="td-mono">{student.enrollment}</td>
                    <td><strong>{student.name}</strong></td>
                    <td>{student.gradeLabel}</td>
                    <td><span className={`badge ${badgeClass}`}>{activeCount}</span></td>
                    <td>
                      <button className="btn btn-blue btn-xs" onClick={() => onEditStudent(student.id)}>✏️ Modificar</button>{' '}
                      <button
                        className="btn btn-red btn-xs"
                        disabled={activeCount > 0}
                        onClick={() => onDeleteStudent(student.id)}
                        title={
                          activeCount > 0
                            ? 'No se puede eliminar: tiene prestamos activos o no devueltos'
                            : 'Eliminar alumno'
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
          <span>Mostrando {students.length} de {total}</span>
          <div className="page-btns">
            <div className="pg-btn active">1</div>
          </div>
        </div>
      </section>
    </div>
  )
}
