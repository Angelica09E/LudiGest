export function Topbar({ onLogout, title, userName }) {
  return (
    <header className="topbar">
      <h2>{title}</h2>
      <div className="topbar-actions">
        <button className="btn btn-ghost btn-sm" onClick={onLogout}>
          {userName ? `Salir: ${userName}` : 'Cerrar sesion'}
        </button>
      </div>
    </header>
  )
}
