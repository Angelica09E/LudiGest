const icons = {
  ok: '✅',
  pdf: '📄',
  excel: '📊',
  delete: '🗑️',
}

export function ToastStack({ toasts }) {
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div className={`toast ${toast.tone}`} key={toast.id}>
          <span>{icons[toast.tone] ?? 'ℹ️'}</span>
          {toast.message}
        </div>
      ))}
    </div>
  )
}
