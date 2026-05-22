import logo from '../assets/logo.png'

export function Sidebar({ activePage, counts, items, onNavigate, userName }) {
  const initials = getInitials(userName)

  return (
    <aside className="sidebar">
      <div className="logo-area">
        <div className="brand-mark">
          <img className="brand-logo" src={logo} alt="Logo de LudiGest" />
        </div>
        <div className="brand-copy">
          <p>Ludoteca Escolar </p>
        </div>
      </div>

      {items.map((section) => (
        <div className="nav-section" key={section.label}>
          <div className="nav-label">{section.label}</div>
          {section.items.map((item) => (
            <button
              className={`nav-btn${activePage === item.id ? ' active' : ''}`}
              key={item.id}
              onClick={() => onNavigate(item.id)}
            >
              <span className="ni">{item.icon}</span>
              {item.label}
              {item.countKey ? (
                <span className={`nav-badge${item.countTone === 'blue' ? ' blue' : ''}`}>
                  {counts[item.countKey]}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      ))}

      <div className="user-footer">
        <div className="u-avatar">{initials}</div>
        <div className="u-info">
          <h5>{userName || 'Administrador'}</h5>
          <p>Encargado Ludoteca</p>
        </div>
        <span className="u-role">ADMIN</span>
      </div>
    </aside>
  )
}

function getInitials(userName = '') {
  const clean = userName.trim()
  if (!clean) return 'AD'
  return clean.slice(0, 2).toUpperCase()
}
