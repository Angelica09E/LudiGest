export function ReportsPage({ cards, onExport }) {
  return (
    <div className="report-cards">
      {cards.map((card) => (
        <div className="report-card" key={card.id} onClick={() => onExport(card)}>
          <div className="rc-icon">{card.icon}</div>
          <h4>{card.title}</h4>
          <p>{card.description}</p>
          <button className={`btn ${card.buttonClass} btn-sm`}>{card.buttonLabel}</button>
        </div>
      ))}
    </div>
  )
}
