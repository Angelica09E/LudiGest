export function GamesPage({
  filters,
  games,
  loansPerGame,
  onAddGame,
  onDeleteGame,
  onEditGame,
  onExportExcel,
  onExportPdf,
  onFilterChange,
  total,
}) {
  return (
    <div>
      <div className="toolbar">
        <input
          className="search-box"
          placeholder="🔍 Buscar juego..."
          value={filters.query}
          onChange={(event) => onFilterChange((current) => ({ ...current, query: event.target.value }))}
        />
        <select
          className="form-sel"
          value={filters.category}
          onChange={(event) => onFilterChange((current) => ({ ...current, category: event.target.value }))}
        >
          <option value="">Todas las categorias</option>
          {['Construccion', 'Deportivo', 'Juego de Mesa', 'Didactico'].map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
        <select
          className="form-sel"
          value={filters.condition}
          onChange={(event) => onFilterChange((current) => ({ ...current, condition: event.target.value }))}
        >
          <option value="">Todos los estados</option>
          {['Bueno', 'Dañado'].map((condition) => (
            <option key={condition} value={condition}>{condition}</option>
          ))}
        </select>
        <button className="btn btn-primary" onClick={() => onAddGame()}>
          ➕ Añadir Juego
        </button>
      </div>

      <section className="card">
        <div className="card-head">
          <h3>🧸 Inventario de Juegos</h3>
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
                <th>ID Juego</th>
                <th>Juego</th>
                <th>Categoria</th>
                <th>Edad Rec.</th>
                <th>Stock</th>
                <th>Disponibles</th>
                <th>Estado Fisico</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {games.map((game) => {
                const available = game.stock - (loansPerGame[game.id] ?? 0)
                return (
                  <tr key={game.id}>
                    <td className="td-mono">{game.code}</td>
                    <td><strong>{game.name}</strong></td>
                    <td><span className={`pill ${getCategoryPill(game.category)}`}>{game.category}</span></td>
                    <td>{game.ageRange}</td>
                    <td className="td-mono">{game.stock}</td>
                    <td><span className={`badge ${getAvailabilityBadge(available)}`}>{available}</span></td>
                    <td><span className={`badge ${getConditionBadge(game.condition)}`}>{game.condition}</span></td>
                    <td>
                      <button className="btn btn-blue btn-xs" onClick={() => onEditGame(game.id)}>✏️ Modificar</button>{' '}
                      <button className="btn btn-red btn-xs" onClick={() => onDeleteGame(game.id)}>🗑️ Eliminar</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <span>Mostrando {games.length} de {total}</span>
          <div className="page-btns">
            <div className="pg-btn active">1</div>
          </div>
        </div>
      </section>
    </div>
  )
}

function getCategoryPill(category) {
  const pills = {
    Construccion: 'pill-blue',
    Deportivo: 'pill-orange',
    'Juego de Mesa': 'pill-pink',
    Didactico: 'pill-teal',
  }
  return pills[category] ?? 'pill-blue'
}

function getAvailabilityBadge(available) {
  if (available <= 0) return 'badge-red'
  if (available <= 1) return 'badge-yellow'
  return 'badge-green'
}

function getConditionBadge(condition) {
  const badges = {
    Bueno: 'badge-green',
    Danado: 'badge-red',
    Dañado: 'badge-red',
  }
  return badges[condition] ?? 'badge-gray'
}
