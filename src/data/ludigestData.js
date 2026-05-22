export const navigation = [
  {
    label: 'Principal',
    items: [{ id: 'dashboard', icon: '📊', label: 'Dashboard', title: '📊 Dashboard' }],
  },
  {
    label: 'Módulos',
    items: [
      { id: 'alumnos', icon: '👧', label: 'Alumnos', title: '👧 Módulo de Alumnos', countKey: 'students', countTone: 'blue' },
      { id: 'juegos', icon: '🧸', label: 'Juegos', title: '🧸 Módulo de Juegos', countKey: 'games', countTone: 'blue' },
      { id: 'prestamos', icon: '📋', label: 'Préstamos', title: '📋 Módulo de Préstamos', countKey: 'loans' },
    ],
  },
  {
    label: 'Reportes',
    items: [{ id: 'reportes', icon: '📈', label: 'Reportes PDF/Excel', title: '📈 Reportes PDF & Excel' }],
  },
]

export const reportCards = [
  { id: 'report-1', icon: '📄', title: 'Reporte de Préstamos', description: 'Historial completo por periodo, alumno o juego', buttonLabel: '📥 Exportar PDF', buttonClass: 'btn-primary', message: 'Generando PDF de Préstamos...', tone: 'pdf' },
  { id: 'report-2', icon: '📊', title: 'Inventario General', description: 'Stock, estado físico y disponibilidad', buttonLabel: '📥 Exportar Excel', buttonClass: 'btn-green', message: 'Exportando Excel de Inventario...', tone: 'excel' },
  { id: 'report-3', icon: '👧', title: 'Reporte de Alumnos', description: 'Listado con historial de préstamos y retrasos', buttonLabel: '📥 Exportar PDF', buttonClass: 'btn-primary', message: 'Generando PDF de Alumnos...', tone: 'pdf' },
  { id: 'report-4', icon: '⏰', title: 'Préstamos Vencidos', description: 'Alumnos con devolución pendiente o retrasada', buttonLabel: '⚠️ Exportar PDF', buttonClass: 'btn-accent', message: 'Generando reporte de vencidos...', tone: 'pdf' },
  { id: 'report-5', icon: '📈', title: 'Estadísticas por Periodo', description: 'Gráficas y métricas de uso por mes o ciclo', buttonLabel: '📥 Exportar Excel', buttonClass: 'btn-green', message: 'Exportando Excel de estadísticas...', tone: 'excel' },
  { id: 'report-6', icon: '📋', title: 'Informe Mensual', description: 'Resumen ejecutivo completo del mes actual', buttonLabel: '📥 Reporte Completo', buttonClass: 'btn-primary', message: 'Generando reporte mensual completo...', tone: 'pdf' },
]
