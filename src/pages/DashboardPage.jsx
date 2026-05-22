export function DashboardPage({
  alerts,
  chartData,
  recentActivity,
  stats,
  topGames,
}) {
  return (
    <div>
      <div className="stats-row">
        <StatCard emoji="📦" label="Total Juegos" tone="s-blue" value={stats.totalGames} sub="en inventario" />
        <StatCard emoji="📤" label="Prestados" tone="s-orange" value={stats.activeLoans} sub="prestamos activos" />
        <StatCard emoji="👧" label="Alumnos" tone="s-green" value={stats.totalStudents} sub="registrados" />
        <StatCard emoji="⏰" label="Vencidos" tone="s-red" value={stats.overdue} sub="sin devolver" />
      </div>

      <div className="dash-grid">
        <section className="card">
          <div className="card-head">
            <h3>📊 Prestamos — Semana Actual</h3>
            <div className="legend">
              <span style={{ color: 'var(--primary)' }}>■ Prestados</span>
              <span style={{ color: 'var(--accent)' }}>■ Devueltos</span>
            </div>
          </div>
          <div className="card-body">
            <div className="chart-area">
              {chartData.map((item) => (
                <div className="c-col" key={item.day}>
                  <div className="c-bars">
                    <div className="c-bar-wrap">
                      <span className="c-value">{item.loanedCount}</span>
                      <div className="c-bar primary" style={{ height: `${item.loaned}px` }} />
                    </div>
                    <div className="c-bar-wrap">
                      <span className="c-value accent-text">{item.returnedCount}</span>
                      <div className="c-bar accent" style={{ height: `${item.returned}px` }} />
                    </div>
                  </div>
                  <span className="c-lbl">{item.day}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <h3>🚨 Alertas del Sistema</h3>
          </div>
          <div className="card-body">
            {alerts.map((alert) => (
              <div className={`alert-item ${alert.type}`} key={alert.id}>
                <span>{alert.icon}</span>
                <div>{alert.text}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <h3>🕐 Actividad Reciente</h3>
          </div>
          <div className="card-body">
            <div className="activity-list">
              {recentActivity.map((activity) => (
                <div className="act-item" key={activity.id}>
                  <div className={`act-ico ${activity.tone}`}>{activity.icon}</div>
                  <div className="act-txt">
                    <p>{activity.title}</p>
                    <span>{activity.subtitle}</span>
                  </div>
                  <span className="act-time">{activity.time}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <h3>🏆 Juegos Mas Prestados</h3>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {topGames.map((game, index) => {
                const colors = ['var(--primary)', 'var(--accent)', 'var(--yellow)', 'var(--green)']
                return (
                  <div key={game.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.8rem' }}>
                      <span>{game.name}</span>
                      <span style={{ fontFamily: 'var(--mono)', color: colors[index], fontWeight: 700 }}>{game.borrowedCount}x</span>
                    </div>
                    <div style={{ height: '5px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: game.width, background: colors[index], borderRadius: '3px' }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

function StatCard({ emoji, label, tone, value, sub }) {
  return (
    <article className={`stat-card ${tone}`}>
      <div className="stat-emoji">{emoji}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-val">{value}</div>
      <div className="stat-sub">{sub}</div>
    </article>
  )
}
