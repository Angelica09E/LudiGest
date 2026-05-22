import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { Sidebar } from './components/Sidebar'
import { Topbar } from './components/Topbar'
import { Modal } from './components/Modal'
import { ToastStack } from './components/ToastStack'
import { LoginScreen } from './components/LoginScreen'
import { DashboardPage } from './pages/DashboardPage'
import { StudentsPage } from './pages/StudentsPage'
import { GamesPage } from './pages/GamesPage'
import { LoansPage } from './pages/LoansPage'
import { ReportsPage } from './pages/ReportsPage'
import { navigation, reportCards } from './data/ludigestData'
import { api } from './services/api'
import { downloadExcel, downloadPdf } from './utils/exportFiles'

const emptyStudentForm = {
  id: '',
  enrollment: '',
  name: '',
  grade: '1',
  group: 'A',
}

const emptyGameForm = {
  id: '',
  code: '',
  name: '',
  category: 'Construccion',
  ageRange: '',
  stock: 1,
  condition: 'Bueno',
}

const emptyLoanForm = {
  folio: '',
  studentId: '',
  gameId: '',
  loanDate: '',
  dueDate: '',
}

const emptyLoanStudentFilter = {
  grade: '',
  group: '',
}

const gameConditions = ['Bueno', 'Dañado']

const weekDays = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom']

function formatDateInput(date) {
  return date.toISOString().slice(0, 10)
}

function parseLocalDate(value) {
  if (!value) {
    return null
  }

  const [year, month, day] = value.slice(0, 10).split('-').map(Number)
  if (!year || !month || !day) {
    return null
  }

  return new Date(year, month - 1, day)
}

function getStartOfWeek(date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const day = start.getDay()
  const distanceFromMonday = day === 0 ? 6 : day - 1
  start.setDate(start.getDate() - distanceFromMonday)
  return start
}

function formatDisplayDate(value) {
  if (!value) {
    return ''
  }

  const [year, month, day] = value.slice(0, 10).split('-')
  return year && month && day ? `${day}/${month}/${year}` : value
}

const studentColumns = [
  { key: 'enrollment', header: 'Matricula' },
  { key: 'name', header: 'Alumno' },
  { key: 'grade', header: 'Grado' },
  { key: 'group', header: 'Grupo' },
  { key: 'activeLoans', header: 'Prestamos activos' },
]

const gameColumns = [
  { key: 'code', header: 'Codigo' },
  { key: 'name', header: 'Juego' },
  { key: 'category', header: 'Categoria' },
  { key: 'ageRange', header: 'Edad recomendada' },
  { key: 'stock', header: 'Stock' },
  { key: 'borrowed', header: 'Prestados' },
  { key: 'available', header: 'Disponibles' },
  { key: 'condition', header: 'Estado fisico' },
]

const loanColumns = [
  { key: 'folio', header: 'Folio' },
  { key: 'studentEnrollment', header: 'Matricula' },
  { key: 'studentName', header: 'Alumno' },
  { key: 'studentGrade', header: 'Grado' },
  { key: 'gameCode', header: 'Codigo juego' },
  { key: 'gameName', header: 'Juego' },
  { key: 'loanDate', header: 'Fecha prestamo' },
  { key: 'dueDate', header: 'Fecha limite' },
  { key: 'durationDays', header: 'Dias' },
  { key: 'status', header: 'Estado' },
  { key: 'returnedAt', header: 'Devuelto en' },
]

const statsColumns = [
  { key: 'metric', header: 'Metrica' },
  { key: 'value', header: 'Valor' },
]

const weeklyColumns = [
  { key: 'day', header: 'Dia' },
  { key: 'loanedCount', header: 'Prestados' },
  { key: 'returnedCount', header: 'Devueltos' },
]

const monthlyPeriodColumns = [
  { key: 'period', header: 'Mes' },
  { key: 'loaned', header: 'Prestamos' },
  { key: 'returned', header: 'Devoluciones' },
  { key: 'active', header: 'Activos' },
  { key: 'overdue', header: 'Vencidos' },
]

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isBootstrapping, setIsBootstrapping] = useState(true)
  const [loginError, setLoginError] = useState('')
  const [currentUser, setCurrentUser] = useState('')
  const [activePage, setActivePage] = useState('dashboard')
  const [students, setStudents] = useState([])
  const [games, setGames] = useState([])
  const [loans, setLoans] = useState([])
  const [toasts, setToasts] = useState([])
  const [modalState, setModalState] = useState({ type: null, payload: null })
  const [studentFilters, setStudentFilters] = useState({
    query: '',
    grade: '',
    group: '',
  })
  const [gameFilters, setGameFilters] = useState({
    query: '',
    category: '',
    condition: '',
  })
  const [loanFilters, setLoanFilters] = useState({
    query: '',
    status: '',
    grade: '',
    group: '',
  })
  const [studentForm, setStudentForm] = useState(emptyStudentForm)
  const [gameForm, setGameForm] = useState(emptyGameForm)
  const [loanForm, setLoanForm] = useState(emptyLoanForm)
  const [loanStudentFilter, setLoanStudentFilter] = useState(emptyLoanStudentFilter)
  const [ticketLoanId, setTicketLoanId] = useState(null)

  useEffect(() => {
    const handler = (event) => {
      if (event.key === 'Escape') {
        setModalState({ type: null, payload: null })
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  useEffect(() => {
    let ignore = false

    const loadData = async () => {
      try {
        const data = await api.bootstrap()
        if (ignore) {
          return
        }

        setStudents(data.students)
        setGames(data.games)
        setLoans(data.loans)
        setTicketLoanId(data.loans[0]?.id ?? null)
      } catch (error) {
        if (!ignore) {
          console.error(error)
        }
      } finally {
        if (!ignore) {
          setIsBootstrapping(false)
        }
      }
    }

    loadData()

    return () => {
      ignore = true
    }
  }, [])

  const studentMap = useMemo(
    () => Object.fromEntries(students.map((student) => [student.id, student])),
    [students],
  )

  const gameMap = useMemo(
    () => Object.fromEntries(games.map((game) => [game.id, game])),
    [games],
  )

  const activeGames = useMemo(
    () => games.filter((game) => !game.deleted),
    [games],
  )

  const activeLoans = useMemo(
    () => loans.filter((loan) => loan.status !== 'DEVUELTO'),
    [loans],
  )

  const overdueLoans = useMemo(
    () => loans.filter((loan) => loan.status === 'VENCIDO'),
    [loans],
  )

  const loansPerGame = useMemo(() => {
    return activeLoans.reduce((accumulator, loan) => {
      accumulator[loan.gameId] = (accumulator[loan.gameId] ?? 0) + 1
      return accumulator
    }, {})
  }, [activeLoans])

  const loansPerStudent = useMemo(() => {
    return activeLoans.reduce((accumulator, loan) => {
      accumulator[loan.studentId] = (accumulator[loan.studentId] ?? 0) + 1
      return accumulator
    }, {})
  }, [activeLoans])

  const stats = {
    totalGames: activeGames.length,
    activeLoans: activeLoans.length,
    totalStudents: students.length,
    overdue: overdueLoans.length,
  }

  const alerts = useMemo(() => {
    const overdueAlerts = overdueLoans.map((loan) => ({
      id: loan.id,
      type: 'danger',
      icon: '⚠️',
      text: `${studentMap[loan.studentId]?.name ?? 'Alumno'} — ${
        gameMap[loan.gameId]?.name ?? 'Juego'
      } vencido.`,
    }))

    const stockAlerts = activeGames
      .map((game) => ({
        ...game,
        available: game.stock - (loansPerGame[game.id] ?? 0),
      }))
      .filter((game) => game.available <= 2)
      .slice(0, 3)
      .map((game) => ({
        id: game.id,
        type: game.available === 0 ? 'danger' : 'warn',
        icon: game.available === 0 ? '📦' : '🔧',
        text:
          game.available === 0
            ? `${game.name} no tiene unidades disponibles.`
            : `${game.name} tiene solo ${game.available} unidad(es) disponibles.`,
      }))

    return [...overdueAlerts, ...stockAlerts].slice(0, 4)
  }, [activeGames, gameMap, loansPerGame, overdueLoans, studentMap])

  const chartData = useMemo(() => {
    const startOfWeek = getStartOfWeek(new Date())
    const weeklyCounts = weekDays.map((day, index) => {
      const date = new Date(startOfWeek)
      date.setDate(startOfWeek.getDate() + index)

      return {
        day,
        dateKey: formatDateInput(date),
        loanedCount: 0,
        returnedCount: 0,
      }
    })

    const countsByDate = Object.fromEntries(
      weeklyCounts.map((item) => [item.dateKey, item]),
    )

    loans.forEach((loan) => {
      const loanDate = parseLocalDate(loan.loanDate)
      const returnDate = parseLocalDate(loan.returnedAt)

      if (loanDate) {
        const dateKey = formatDateInput(loanDate)
        if (countsByDate[dateKey]) {
          countsByDate[dateKey].loanedCount += 1
        }
      }

      if (returnDate) {
        const dateKey = formatDateInput(returnDate)
        if (countsByDate[dateKey]) {
          countsByDate[dateKey].returnedCount += 1
        }
      }
    })

    const maxCount = Math.max(
      1,
      ...weeklyCounts.flatMap((item) => [item.loanedCount, item.returnedCount]),
    )

    return weeklyCounts.map((item) => ({
      ...item,
      loaned: item.loanedCount === 0 ? 0 : Math.max(12, (item.loanedCount / maxCount) * 82),
      returned: item.returnedCount === 0 ? 0 : Math.max(12, (item.returnedCount / maxCount) * 82),
    }))
  }, [loans])

  const topGames = useMemo(
    () =>
      [...games]
        .filter((game) => !game.deleted)
        .sort((first, second) => second.borrowedCount - first.borrowedCount)
        .slice(0, 4)
        .map((game, index) => ({
          ...game,
          width: ['90%', '65%', '50%', '34%'][index] ?? '25%',
        })),
    [games],
  )

  const recentActivity = useMemo(
    () =>
      loans
        .slice()
        .sort(
          (first, second) =>
            new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime(),
        )
        .slice(0, 4)
        .map((loan) => {
          const toneByStatus = {
            ACTIVO: 'blue',
            VENCIDO: 'red',
            DEVUELTO: 'green',
          }
          const iconByStatus = {
            ACTIVO: '📤',
            VENCIDO: '⏰',
            DEVUELTO: '📥',
          }

          return {
            id: loan.id,
            icon: iconByStatus[loan.status] ?? '📋',
            tone: toneByStatus[loan.status] ?? 'blue',
            title: `${loan.status === 'DEVUELTO' ? 'Devolucion' : 'Prestamo'} registrado — ${
              gameMap[loan.gameId]?.name ?? 'Juego'
            }`,
            subtitle: `${studentMap[loan.studentId]?.name ?? 'Alumno'} · ${
              studentMap[loan.studentId]?.gradeLabel ?? ''
            }`,
            time: loan.activityTime,
          }
        }),
    [gameMap, loans, studentMap],
  )

  const filteredStudents = useMemo(
    () =>
      students.filter((student) => {
        const query = studentFilters.query.toLowerCase()
        const matchesQuery =
          student.name.toLowerCase().includes(query) ||
          student.enrollment.toLowerCase().includes(query)
        const matchesGrade = studentFilters.grade
          ? student.grade === studentFilters.grade
          : true
        const matchesGroup = studentFilters.group
          ? student.group === studentFilters.group
          : true
        return matchesQuery && matchesGrade && matchesGroup
      }),
    [studentFilters, students],
  )

  const filteredGames = useMemo(
    () =>
      activeGames.filter((game) => {
        const query = gameFilters.query.toLowerCase()
        const matchesQuery = game.name.toLowerCase().includes(query)
        const matchesCategory = gameFilters.category
          ? game.category === gameFilters.category
          : true
        const matchesCondition = gameFilters.condition
          ? game.condition === gameFilters.condition
          : true
        return matchesQuery && matchesCategory && matchesCondition
      }),
    [activeGames, gameFilters],
  )

  const filteredLoans = useMemo(
    () =>
      loans.filter((loan) => {
        const query = loanFilters.query.toLowerCase()
        const matchesQuery =
          loan.folio.toLowerCase().includes(query) ||
          studentMap[loan.studentId]?.name.toLowerCase().includes(query) ||
          gameMap[loan.gameId]?.name.toLowerCase().includes(query)
        const matchesStatus = loanFilters.status
          ? loan.status === loanFilters.status
          : true
        const matchesGrade = loanFilters.grade
          ? studentMap[loan.studentId]?.grade === loanFilters.grade
          : true
        const matchesGroup = loanFilters.group
          ? studentMap[loan.studentId]?.group === loanFilters.group
          : true
        return matchesQuery && matchesStatus && matchesGrade && matchesGroup
      }),
    [gameMap, loanFilters, loans, studentMap],
  )

  const ticketLoan = loans.find((loan) => loan.id === ticketLoanId) ?? loans[0]
  const returnLoan = loans.find((loan) => loan.id === modalState.payload)

  const addToast = (message, tone = 'ok') => {
    const id = crypto.randomUUID()
    setToasts((current) => [...current, { id, message, tone }])
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id))
    }, 3000)
  }

  const buildStudentRows = (sourceStudents = filteredStudents) =>
    sourceStudents.map((student) => ({
      enrollment: student.enrollment,
      name: student.name,
      grade: student.grade,
      group: student.group,
      activeLoans: loansPerStudent[student.id] ?? 0,
    }))

  const buildGameRows = (sourceGames = filteredGames) =>
    sourceGames.map((game) => {
      const borrowed = loansPerGame[game.id] ?? 0
      return {
        code: game.code,
        name: game.name,
        category: game.category,
        ageRange: game.ageRange,
        stock: game.stock,
        borrowed,
        available: game.stock - borrowed,
        condition: game.condition,
      }
    })

  const buildLoanRows = (sourceLoans = filteredLoans) =>
    sourceLoans.map((loan) => {
      const student = studentMap[loan.studentId]
      const game = gameMap[loan.gameId]

      return {
        folio: loan.folio,
        studentEnrollment: student?.enrollment ?? loan.studentId,
        studentName: student?.name ?? 'Alumno no encontrado',
        studentGrade: student?.gradeLabel ?? '',
        gameCode: game?.code ?? loan.gameId,
        gameName: game?.name ?? 'Juego no encontrado',
        loanDate: formatDisplayDate(loan.loanDate),
        dueDate: formatDisplayDate(loan.dueDate),
        durationDays: loan.durationDays,
        status: loan.status,
        returnedAt: formatDisplayDate(loan.returnedAt),
      }
    })

  const buildPeriodRows = () => {
    const periods = new Map()

    loans.forEach((loan) => {
      const date = parseLocalDate(loan.loanDate)
      if (!date) {
        return
      }

      const periodKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      const current = periods.get(periodKey) ?? {
        period: date.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }),
        loaned: 0,
        returned: 0,
        active: 0,
        overdue: 0,
      }

      current.loaned += 1
      if (loan.status === 'DEVUELTO') current.returned += 1
      if (loan.status === 'ACTIVO') current.active += 1
      if (loan.status === 'VENCIDO') current.overdue += 1
      periods.set(periodKey, current)
    })

    return [...periods.entries()]
      .sort(([first], [second]) => first.localeCompare(second))
      .map(([, value]) => value)
  }

  const getCurrentMonthLoans = () => {
    const now = new Date()
    return loans.filter((loan) => {
      const date = parseLocalDate(loan.loanDate)
      return (
        date &&
        date.getFullYear() === now.getFullYear() &&
        date.getMonth() === now.getMonth()
      )
    })
  }

  const buildCurrentMonthSummaryRows = (monthLoans) => {
    const returned = monthLoans.filter((loan) => loan.status === 'DEVUELTO').length
    const active = monthLoans.filter((loan) => loan.status === 'ACTIVO').length
    const overdue = monthLoans.filter((loan) => loan.status === 'VENCIDO').length
    const uniqueStudents = new Set(monthLoans.map((loan) => loan.studentId)).size
    const uniqueGames = new Set(monthLoans.map((loan) => loan.gameId)).size

    return [
      { metric: 'Prestamos registrados del mes', value: monthLoans.length },
      { metric: 'Prestamos devueltos', value: returned },
      { metric: 'Prestamos activos', value: active },
      { metric: 'Prestamos vencidos', value: overdue },
      { metric: 'Alumnos atendidos', value: uniqueStudents },
      { metric: 'Juegos utilizados', value: uniqueGames },
    ]
  }

  const buildCurrentMonthTopGamesRows = (monthLoans) => {
    const counts = monthLoans.reduce((accumulator, loan) => {
      accumulator[loan.gameId] = (accumulator[loan.gameId] ?? 0) + 1
      return accumulator
    }, {})

    return Object.entries(counts)
      .map(([gameId, total]) => ({
        code: gameMap[gameId]?.code ?? gameId,
        name: gameMap[gameId]?.name ?? 'Juego no encontrado',
        borrowedCount: total,
      }))
      .sort((first, second) => second.borrowedCount - first.borrowedCount)
      .slice(0, 10)
  }

  const buildCurrentMonthTopStudentsRows = (monthLoans) => {
    const counts = monthLoans.reduce((accumulator, loan) => {
      accumulator[loan.studentId] = (accumulator[loan.studentId] ?? 0) + 1
      return accumulator
    }, {})

    return Object.entries(counts)
      .map(([studentId, total]) => ({
        enrollment: studentMap[studentId]?.enrollment ?? studentId,
        name: studentMap[studentId]?.name ?? 'Alumno no encontrado',
        grade: studentMap[studentId]?.gradeLabel ?? '',
        activeLoans: total,
      }))
      .sort((first, second) => second.activeLoans - first.activeLoans)
      .slice(0, 10)
  }

  const exportSections = {
    students: (sourceStudents = filteredStudents) => [
      {
        title: 'Listado de Alumnos',
        columns: studentColumns,
        rows: buildStudentRows(sourceStudents),
      },
    ],
    games: (sourceGames = filteredGames) => [
      {
        title: 'Inventario de Juegos',
        columns: gameColumns,
        rows: buildGameRows(sourceGames),
      },
    ],
    loans: (sourceLoans = filteredLoans) => [
      {
        title: 'Registro de Prestamos',
        columns: loanColumns,
        rows: buildLoanRows(sourceLoans),
      },
    ],
    stats: () => [
      {
        title: 'Metricas de Uso por Mes o Ciclo',
        columns: monthlyPeriodColumns,
        rows: buildPeriodRows(),
      },
      {
        title: 'Grafica Semanal del Periodo Actual',
        columns: weeklyColumns,
        rows: chartData.map((item) => ({
          day: item.day,
          loanedCount: item.loanedCount,
          returnedCount: item.returnedCount,
        })),
      },
      {
        title: 'Juegos Mas Prestados del Ciclo',
        columns: [
          { key: 'code', header: 'Codigo' },
          { key: 'name', header: 'Juego' },
          { key: 'borrowedCount', header: 'Veces prestado' },
        ],
        rows: topGames.map((game) => ({
          code: game.code,
          name: game.name,
          borrowedCount: game.borrowedCount,
        })),
      },
    ],
    monthly: () => {
      const monthLoans = getCurrentMonthLoans()
      const monthName = new Date().toLocaleDateString('es-MX', {
        month: 'long',
        year: 'numeric',
      })

      return [
        {
          title: `Resumen Ejecutivo - ${monthName}`,
          columns: statsColumns,
          rows: buildCurrentMonthSummaryRows(monthLoans),
        },
        {
          title: 'Juegos Mas Usados del Mes',
          columns: [
            { key: 'code', header: 'Codigo' },
            { key: 'name', header: 'Juego' },
            { key: 'borrowedCount', header: 'Prestamos del mes' },
          ],
          rows: buildCurrentMonthTopGamesRows(monthLoans),
        },
        {
          title: 'Alumnos con Mayor Uso del Mes',
          columns: studentColumns,
          rows: buildCurrentMonthTopStudentsRows(monthLoans),
        },
        ...exportSections.loans(monthLoans),
      ]
    },
  }

  const runExport = (type, title, sections) => {
    try {
      if (type === 'excel') {
        downloadExcel(title, sections)
        addToast('Excel generado correctamente', 'excel')
        return
      }

      downloadPdf(title, sections)
      addToast('PDF listo para guardar o imprimir', 'pdf')
    } catch (error) {
      addToast(error.message ?? 'No se pudo generar el archivo', 'delete')
    }
  }

  const handleReportExport = (card) => {
    const overdueLoansForReport = loans.filter((loan) => loan.status === 'VENCIDO')

    const reports = {
      'report-1': () => runExport('pdf', 'Reporte de Prestamos', exportSections.loans(loans)),
      'report-2': () => runExport('excel', 'Inventario General', exportSections.games(activeGames)),
      'report-3': () => runExport('pdf', 'Reporte de Alumnos', exportSections.students(students)),
      'report-4': () =>
        runExport('pdf', 'Prestamos Vencidos', exportSections.loans(overdueLoansForReport)),
      'report-5': () =>
        runExport('excel', 'Estadisticas por Mes o Ciclo', exportSections.stats()),
      'report-6': () =>
        runExport('pdf', 'Informe Mensual del Mes Actual', exportSections.monthly()),
    }

    reports[card.id]?.()
  }

  const closeModal = () => {
    setModalState({ type: null, payload: null })
  }

  const openStudentModal = (student = null) => {
    if (student) {
      setStudentForm({
        id: student.id,
        enrollment: student.enrollment,
        name: student.name,
        grade: student.grade,
        group: student.group,
      })
      setModalState({ type: 'student-edit', payload: student.id })
      return
    }

    setStudentForm({
      ...emptyStudentForm,
      enrollment: '',
    })
    setModalState({ type: 'student-create', payload: null })
  }

  const openGameModal = async (game = null) => {
    if (game) {
      setGameForm({
        id: game.id,
        code: game.code,
        name: game.name,
        category: game.category,
        ageRange: game.ageRange,
        stock: game.stock,
        condition: game.condition,
      })
      setModalState({ type: 'game-edit', payload: game.id })
      return
    }

    let nextCode = `J-${String(games.length + 1).padStart(3, '0')}`
    try {
      const data = await api.getNextGameCode()
      nextCode = data.code
    } catch {
      addToast('No se pudo consultar el siguiente codigo; se usara uno temporal', 'warn')
    }

    setGameForm({
      ...emptyGameForm,
      code: nextCode,
    })
    setModalState({ type: 'game-create', payload: null })
  }

  const openLoanModal = async () => {
    let nextFolio = `P-${String(loans.length + 1).padStart(4, '0')}`
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(today.getDate() + 1)

    try {
      const data = await api.getNextLoanFolio()
      nextFolio = data.folio
    } catch {
      addToast('No se pudo consultar el siguiente folio; se usara uno temporal', 'warn')
    }

    setLoanStudentFilter(emptyLoanStudentFilter)
    const firstAvailableGame = activeGames.find(
      (game) => game.condition === 'Bueno' && game.stock - (loansPerGame[game.id] ?? 0) > 0,
    )

    setLoanForm({
      ...emptyLoanForm,
      folio: nextFolio,
      studentId: students[0]?.id ?? '',
      gameId: firstAvailableGame?.id ?? '',
      loanDate: formatDateInput(today),
      dueDate: formatDateInput(tomorrow),
    })
    setModalState({ type: 'loan-create', payload: null })
  }

  const openDeleteModal = (entityType, entityId) => {
    setModalState({ type: 'confirm-delete', payload: { entityType, entityId } })
  }

  const openReturnModal = (loanId) => {
    setModalState({ type: 'loan-return', payload: loanId })
  }

  const openTicketModal = (loanId) => {
    setTicketLoanId(loanId)
    setModalState({ type: 'ticket-preview', payload: loanId })
  }

  const handleLogin = async ({ username, password }) => {
    try {
      const user = await api.login({ username, password })
      setIsLoggedIn(true)
      setLoginError('')
      setCurrentUser(user.username)
      addToast('Bienvenido a LudiGest', 'ok')
    } catch (error) {
      setLoginError(error.message ?? 'Usuario o contrasena incorrectos')
    }
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
    setCurrentUser('')
    setLoginError('')
    setModalState({ type: null, payload: null })
  }

  const handleStudentSubmit = async () => {
    const payload = {
      enrollment: studentForm.enrollment,
      name: studentForm.name,
      grade: studentForm.grade,
      group: studentForm.group,
    }

    try {
      if (modalState.type === 'student-edit') {
        const updatedStudent = await api.updateStudent(studentForm.id, payload)
        setStudents((current) =>
          current.map((student) =>
            student.id === studentForm.id ? updatedStudent : student,
          ),
        )
        addToast('Alumno actualizado exitosamente', 'ok')
        closeModal()
        return
      }

      const createdStudent = await api.createStudent(payload)
      setStudents((current) => [...current, createdStudent])
      addToast('Alumno registrado exitosamente', 'ok')
      closeModal()
    } catch (error) {
      addToast(error.message ?? 'No se pudo guardar el alumno', 'delete')
    }
  }

  const handleGameSubmit = async () => {
    const payload = {
      code: gameForm.code,
      name: gameForm.name,
      category: gameForm.category,
      ageRange: gameForm.ageRange,
      stock: Number(gameForm.stock),
      condition: gameForm.condition,
    }

    try {
      if (modalState.type === 'game-edit') {
        const updatedGame = await api.updateGame(gameForm.id, payload)
        setGames((current) =>
          current.map((game) => (game.id === gameForm.id ? updatedGame : game)),
        )
        addToast('Juego actualizado exitosamente', 'ok')
        closeModal()
        return
      }

      const createdGame = await api.createGame(payload)
      setGames((current) => [...current, createdGame])
      addToast('Juego agregado al inventario', 'ok')
      closeModal()
    } catch (error) {
      addToast(error.message ?? 'No se pudo guardar el juego', 'delete')
    }
  }

  const createLoan = async (withTicket = false) => {
    const selectedGame = gameMap[loanForm.gameId]
    const selectedStudent = studentMap[loanForm.studentId]
    if (!selectedGame) {
      addToast('Selecciona un juego valido', 'delete')
      return
    }
    if (!selectedStudent) {
      addToast('Selecciona un alumno valido para registrar el prestamo', 'delete')
      return
    }

    if (selectedGame.condition === 'Dañado' || selectedGame.condition === 'Danado') {
      addToast('No se puede prestar un juego danado', 'delete')
      return
    }

    const available = selectedGame.stock - (loansPerGame[selectedGame.id] ?? 0)
    if (available <= 0) {
      addToast('Ese juego no tiene unidades disponibles', 'delete')
      return
    }

    try {
      const newLoan = await api.createLoan({
        folio: loanForm.folio,
        studentId: loanForm.studentId,
        gameId: loanForm.gameId,
        loanDate: loanForm.loanDate,
        dueDate: loanForm.dueDate,
      })

      setLoans((current) => [newLoan, ...current])
      setGames((current) =>
        current.map((game) =>
          game.id === selectedGame.id
            ? { ...game, borrowedCount: game.borrowedCount + 1 }
            : game,
        ),
      )
      addToast(
        withTicket
          ? 'Prestamo registrado. Preparando ticket.'
          : 'Prestamo registrado exitosamente',
        withTicket ? 'pdf' : 'ok',
      )

      if (withTicket) {
        setTicketLoanId(newLoan.id)
        setModalState({ type: 'ticket-preview', payload: newLoan.id })
        return
      }

      closeModal()
    } catch (error) {
      addToast(error.message ?? 'No se pudo registrar el prestamo', 'delete')
    }
  }

  const handleReturnSubmit = async () => {
    const loanId = modalState.payload

    try {
      const updatedLoan = await api.returnLoan(loanId)
      setLoans((current) =>
        current.map((loan) => (loan.id === loanId ? updatedLoan : loan)),
      )
      setGames((current) =>
        current.map((game) =>
          game.id === updatedLoan.gameId
            ? { ...game, borrowedCount: Math.max((game.borrowedCount ?? 0) - 1, 0) }
            : game,
        ),
      )

      addToast('Devolucion registrada exitosamente', 'ok')
      closeModal()
    } catch (error) {
      addToast(error.message ?? 'No se pudo registrar la devolucion', 'delete')
    }
  }

  const handleDelete = async () => {
    const { entityType, entityId } = modalState.payload ?? {}

    try {
      if (entityType === 'student') {
        if ((loansPerStudent[entityId] ?? 0) > 0) {
          addToast('No se puede eliminar el alumno porque tiene prestamos activos o no devueltos', 'delete')
          closeModal()
          return
        }

        await api.deleteStudent(entityId)
        setStudents((current) => current.filter((student) => student.id !== entityId))
        setLoans((current) => current.filter((loan) => loan.studentId !== entityId))
      }
      if (entityType === 'game') {
        if ((loansPerGame[entityId] ?? 0) > 0) {
          addToast('No se puede eliminar el juego porque esta prestado o no ha sido devuelto', 'delete')
          closeModal()
          return
        }

        await api.deleteGame(entityId)
        setGames((current) => current.filter((game) => game.id !== entityId))
        setLoans((current) => current.filter((loan) => loan.gameId !== entityId))
      }
      if (entityType === 'loan') {
        const loan = loans.find((item) => item.id === entityId)
        if (loan?.status !== 'DEVUELTO') {
          addToast('No se puede eliminar un prestamo que no ha sido devuelto', 'delete')
          closeModal()
          return
        }

        await api.deleteLoan(entityId)
        setLoans((current) => current.filter((loan) => loan.id !== entityId))
      }

      addToast('Registro eliminado correctamente', 'delete')
      closeModal()
    } catch (error) {
      addToast(error.message ?? 'No se pudo eliminar el registro', 'delete')
    }
  }

  const currentNav = navigation
    .flatMap((section) => section.items)
    .find((item) => item.id === activePage)

  return (
    <>
      {isBootstrapping ? <div className="sr-only">Cargando base de datos...</div> : null}
      {!isLoggedIn ? <LoginScreen error={loginError} onSubmit={handleLogin} /> : null}

      <div className={`app-shell${!isLoggedIn ? ' app-shell--locked' : ''}`}>
        <Sidebar
          activePage={activePage}
          counts={{
            students: students.length,
            games: activeGames.length,
            loans: activeLoans.length,
          }}
          items={navigation}
          onNavigate={setActivePage}
          userName={currentUser}
        />

        <main className="main">
          <Topbar
            onLogout={handleLogout}
            title={currentNav?.title ?? 'LudiGest'}
            userName={currentUser}
          />

          <div className="page-content">
            {activePage === 'dashboard' ? (
              <DashboardPage
                alerts={alerts}
                chartData={chartData}
                recentActivity={recentActivity}
                stats={stats}
                topGames={topGames}
              />
            ) : null}

            {activePage === 'alumnos' ? (
              <StudentsPage
                filters={studentFilters}
                loansPerStudent={loansPerStudent}
                onAddStudent={openStudentModal}
                onDeleteStudent={(studentId) => openDeleteModal('student', studentId)}
                onEditStudent={(studentId) =>
                  openStudentModal(students.find((student) => student.id === studentId))
                }
                onExportExcel={() =>
                  runExport('excel', 'Listado de Alumnos', exportSections.students())
                }
                onExportPdf={() =>
                  runExport('pdf', 'Listado de Alumnos', exportSections.students())
                }
                onFilterChange={setStudentFilters}
                students={filteredStudents}
                total={students.length}
              />
            ) : null}

            {activePage === 'juegos' ? (
              <GamesPage
                filters={gameFilters}
                games={filteredGames}
                loansPerGame={loansPerGame}
                onAddGame={openGameModal}
                onDeleteGame={(gameId) => {
                  if ((loansPerGame[gameId] ?? 0) > 0) {
                    addToast('No se puede eliminar el juego porque esta prestado o no ha sido devuelto', 'delete')
                    return
                  }
                  openDeleteModal('game', gameId)
                }}
                onEditGame={(gameId) =>
                  openGameModal(activeGames.find((game) => game.id === gameId))
                }
                onExportExcel={() =>
                  runExport('excel', 'Inventario de Juegos', exportSections.games())
                }
                onExportPdf={() =>
                  runExport('pdf', 'Inventario de Juegos', exportSections.games())
                }
                onFilterChange={setGameFilters}
                total={activeGames.length}
              />
            ) : null}

            {activePage === 'prestamos' ? (
              <LoansPage
                filters={loanFilters}
                gameMap={gameMap}
                loans={filteredLoans}
                onAddLoan={openLoanModal}
                onDeleteLoan={(loanId) => openDeleteModal('loan', loanId)}
                onExportExcel={() =>
                  runExport('excel', 'Registro de Prestamos', exportSections.loans())
                }
                onExportPdf={() =>
                  runExport('pdf', 'Registro de Prestamos', exportSections.loans())
                }
                onFilterChange={setLoanFilters}
                onReturnLoan={openReturnModal}
                onShowTicket={openTicketModal}
                studentMap={studentMap}
                total={loans.length}
              />
            ) : null}

            {activePage === 'reportes' ? (
              <ReportsPage
                cards={reportCards}
                onExport={handleReportExport}
              />
            ) : null}
          </div>
        </main>
      </div>

      <StudentModal
        form={studentForm}
        isOpen={modalState.type === 'student-create' || modalState.type === 'student-edit'}
        mode={modalState.type}
        onChange={setStudentForm}
        onClose={closeModal}
        onSubmit={handleStudentSubmit}
      />

      <GameModal
        form={gameForm}
        isOpen={modalState.type === 'game-create' || modalState.type === 'game-edit'}
        mode={modalState.type}
        onChange={setGameForm}
        onClose={closeModal}
        onSubmit={handleGameSubmit}
      />

      <LoanModal
        form={loanForm}
        games={activeGames}
        isOpen={modalState.type === 'loan-create'}
        loansPerGame={loansPerGame}
        onChange={setLoanForm}
        onClose={closeModal}
        onCreateLoan={createLoan}
        studentFilter={loanStudentFilter}
        onStudentFilterChange={setLoanStudentFilter}
        students={students}
      />

      <TicketModal
        game={ticketLoan ? gameMap[ticketLoan.gameId] : null}
        isOpen={modalState.type === 'ticket-preview'}
        loan={ticketLoan}
        onClose={closeModal}
        onDownload={() => {
          runExport(
            'pdf',
            `Ticket ${ticketLoan?.folio ?? ''}`.trim(),
            exportSections.loans(ticketLoan ? [ticketLoan] : []),
          )
          closeModal()
        }}
        student={ticketLoan ? studentMap[ticketLoan.studentId] : null}
      />

      <ConfirmDeleteModal
        entityType={modalState.payload?.entityType}
        isOpen={modalState.type === 'confirm-delete'}
        onClose={closeModal}
        onConfirm={handleDelete}
      />

      <ReturnModal
        game={returnLoan ? gameMap[returnLoan.gameId] : null}
        isOpen={modalState.type === 'loan-return'}
        loan={returnLoan}
        onClose={closeModal}
        onSubmit={handleReturnSubmit}
        student={returnLoan ? studentMap[returnLoan.studentId] : null}
      />

      <ToastStack toasts={toasts} />
    </>
  )
}

function StudentModal({ form, isOpen, mode, onChange, onClose, onSubmit }) {
  const isEditing = mode === 'student-edit'

  return (
    <Modal
      isOpen={isOpen}
      title={mode === 'student-edit' ? 'Modificar Alumno' : 'Anadir Alumno'}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn btn-primary" onClick={onSubmit}>
            {mode === 'student-edit' ? 'Guardar Cambios' : 'Guardar Alumno'}
          </button>
        </>
      }
    >
      <div className="form-grid">
        <Field label="Matricula">
          <input
            className="form-input"
            readOnly={isEditing}
            value={form.enrollment}
            onChange={(event) =>
              onChange((current) => ({ ...current, enrollment: event.target.value }))
            }
          />
        </Field>
        <Field label="Nombre del Alumno">
          <input
            className="form-input"
            value={form.name}
            onChange={(event) =>
              onChange((current) => ({ ...current, name: event.target.value }))
            }
          />
        </Field>
        <Field label="Grado">
          <select
            className="form-input"
            value={form.grade}
            onChange={(event) =>
              onChange((current) => ({ ...current, grade: event.target.value }))
            }
          >
            {['1', '2', '3', '4', '5', '6'].map((grade) => (
              <option key={grade} value={grade}>
                {grade}° Grado
              </option>
            ))}
          </select>
        </Field>
        <Field label="Grupo">
          <select
            className="form-input"
            value={form.group}
            onChange={(event) =>
              onChange((current) => ({ ...current, group: event.target.value }))
            }
          >
            {['A', 'B', 'C'].map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </Field>
      </div>
    </Modal>
  )
}

function GameModal({ form, isOpen, mode, onChange, onClose, onSubmit }) {
  return (
    <Modal
      isOpen={isOpen}
      title={mode === 'game-edit' ? 'Modificar Juego' : 'Anadir Juego'}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn btn-primary" onClick={onSubmit}>
            {mode === 'game-edit' ? 'Guardar Cambios' : 'Guardar Juego'}
          </button>
        </>
      }
    >
      <div className="form-grid">
        <Field label="Codigo">
          <input
            className="form-input"
            readOnly
            value={form.code}
          />
        </Field>
        <Field label="Nombre del Juego">
          <input
            className="form-input"
            value={form.name}
            onChange={(event) =>
              onChange((current) => ({ ...current, name: event.target.value }))
            }
          />
        </Field>
        <Field label="Categoria">
          <select
            className="form-input"
            value={form.category}
            onChange={(event) =>
              onChange((current) => ({ ...current, category: event.target.value }))
            }
          >
            {['Construccion', 'Deportivo', 'Juego de Mesa', 'Didactico'].map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Estado Fisico">
          <select
            className="form-input"
            value={form.condition}
            onChange={(event) =>
              onChange((current) => ({ ...current, condition: event.target.value }))
            }
          >
            {gameConditions.map((condition) => (
              <option key={condition} value={condition}>
                {condition}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Edad Recomendada">
          <input
            className="form-input"
            value={form.ageRange}
            onChange={(event) =>
              onChange((current) => ({ ...current, ageRange: event.target.value }))
            }
          />
        </Field>
        <Field label="Unidades en Stock">
          <input
            className="form-input"
            min="0"
            type="number"
            value={form.stock}
            onChange={(event) =>
              onChange((current) => ({ ...current, stock: event.target.value }))
            }
          />
        </Field>
      </div>
    </Modal>
  )
}

function LoanModal({
  form,
  games,
  isOpen,
  loansPerGame,
  onChange,
  onClose,
  onCreateLoan,
  onStudentFilterChange,
  studentFilter,
  students,
}) {
  const filteredStudents = students.filter((student) => {
    const matchesGrade = studentFilter.grade
      ? student.grade === studentFilter.grade
      : true
    const matchesGroup = studentFilter.group
      ? student.group === studentFilter.group
      : true
    return matchesGrade && matchesGroup
  })

  const availableStudents = filteredStudents
  const availableGames = games.filter(
    (game) => game.condition === 'Bueno' && game.stock - (loansPerGame[game.id] ?? 0) > 0,
  )

  useEffect(() => {
    const currentStudentStillVisible = availableStudents.some(
      (student) => student.id === form.studentId,
    )

    if (!currentStudentStillVisible && availableStudents[0]) {
      onChange((current) => ({ ...current, studentId: availableStudents[0].id }))
    }
    if (availableStudents.length === 0 && form.studentId !== '') {
      onChange((current) => ({ ...current, studentId: '' }))
    }
  }, [availableStudents, form.studentId, onChange])

  useEffect(() => {
    const currentGameStillAvailable = availableGames.some((game) => game.id === form.gameId)

    if (!currentGameStillAvailable && availableGames[0]) {
      onChange((current) => ({ ...current, gameId: availableGames[0].id }))
    }
    if (availableGames.length === 0 && form.gameId !== '') {
      onChange((current) => ({ ...current, gameId: '' }))
    }
  }, [availableGames, form.gameId, onChange])

  return (
    <Modal
      isOpen={isOpen}
      title="Anadir Prestamo"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn btn-yellow" onClick={() => onCreateLoan(true)}>
            Guardar + Ticket
          </button>
          <button className="btn btn-primary" onClick={() => onCreateLoan(false)}>
            Guardar
          </button>
        </>
      }
    >
      <div className="form-grid">
        <Field label="Folio">
          <input className="form-input" readOnly value={form.folio} />
        </Field>
        <Field label="Filtrar Grado">
          <select
            className="form-input"
            value={studentFilter.grade}
            onChange={(event) =>
              onStudentFilterChange((current) => ({
                ...current,
                grade: event.target.value,
              }))
            }
          >
            <option value="">Todos</option>
            {['1', '2', '3', '4', '5', '6'].map((grade) => (
              <option key={grade} value={grade}>
                {grade}° grado
              </option>
            ))}
          </select>
        </Field>
        <Field label="Filtrar Grupo">
          <select
            className="form-input"
            value={studentFilter.group}
            onChange={(event) =>
              onStudentFilterChange((current) => ({
                ...current,
                group: event.target.value,
              }))
            }
          >
            <option value="">Todos</option>
            {['A', 'B', 'C'].map((group) => (
              <option key={group} value={group}>
                Grupo {group}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Alumno">
          <select
            className="form-input"
            value={form.studentId}
            disabled={availableStudents.length === 0}
            onChange={(event) =>
              onChange((current) => ({ ...current, studentId: event.target.value }))
            }
          >
            {availableStudents.length > 0 ? (
              availableStudents.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} — {student.gradeLabel}
                </option>
              ))
            ) : (
              <option value="">No hay alumnos para ese filtro</option>
            )}
          </select>
        </Field>
        <Field className="col-span" label="Juego">
          <select
            className="form-input"
            value={form.gameId}
            disabled={availableGames.length === 0}
            onChange={(event) =>
              onChange((current) => ({ ...current, gameId: event.target.value }))
            }
          >
            {availableGames.length > 0 ? (
              availableGames.map((game) => (
                <option key={game.id} value={game.id}>
                  {game.name} ({game.stock - (loansPerGame[game.id] ?? 0)} disp.)
                </option>
              ))
            ) : (
              <option value="">No hay juegos disponibles para prestar</option>
            )}
          </select>
        </Field>
        <Field label="Fecha de Prestamo">
          <input
            className="form-input"
            type="date"
            value={form.loanDate}
            onChange={(event) =>
              onChange((current) => ({ ...current, loanDate: event.target.value }))
            }
          />
        </Field>
        <Field label="Fecha Limite">
          <input
            className="form-input"
            type="date"
            value={form.dueDate}
            onChange={(event) =>
              onChange((current) => ({ ...current, dueDate: event.target.value }))
            }
          />
        </Field>
      </div>
    </Modal>
  )
}

function TicketModal({ game, isOpen, loan, onClose, onDownload, student }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="small"
      title="Vista Previa del Ticket"
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>
            Cerrar
          </button>
          <button className="btn btn-primary" onClick={onDownload}>
            Descargar PDF
          </button>
        </>
      }
    >
      {loan && game && student ? (
        <div className="ticket-preview">
          <h2>LUDOTECA ESCOLAR</h2>
          <div className="tp-sub">Escuela Primaria - Comprobante de Prestamo</div>
          {loan.status === 'DEVUELTO' ? (
            <div className="ticket-status ticket-status--returned">
              DEVUELTO{loan.returnedAt ? ` - ${formatDate(loan.returnedAt)}` : ''}
            </div>
          ) : null}
          <hr className="tp-divider" />
          <TicketRow label="Folio" value={loan.folio} />
          <TicketRow label="Alumno" value={student.name} />
          <TicketRow label="Grado" value={student.gradeLabel} />
          <TicketRow label="Juego" value={game.name} />
          <hr className="tp-divider" />
          <TicketRow label="Fecha prestamo" value={formatDate(loan.loanDate)} />
          <TicketRow label="Fecha limite" value={formatDate(loan.dueDate)} />
          <TicketRow label="Dias" value={`${loan.durationDays} dia(s)`} />
          <TicketRow label="Estado" value={loan.status} />
          <hr className="tp-divider" />
          <div className="tp-folio">
            <div className="ticket-preview__helper">FOLIO UNICO</div>
            <span>{loan.folio}</span>
          </div>
          <div className="ticket-preview__date">
            Generado: {formatDate(loan.loanDate)} 10:24 hrs
          </div>
        </div>
      ) : null}
    </Modal>
  )
}

function ConfirmDeleteModal({ entityType, isOpen, onClose, onConfirm }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="small"
      title="Confirmar Eliminacion"
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn btn-red" onClick={onConfirm}>
            Si, Eliminar
          </button>
        </>
      }
    >
      <p className="confirm-copy">{getDeleteMessage(entityType)}</p>
    </Modal>
  )
}

function ReturnModal({ game, isOpen, loan, onClose, onSubmit, student }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="small"
      title="Registrar Devolucion"
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn btn-green" onClick={onSubmit}>
            Confirmar Devolucion
          </button>
        </>
      }
    >
      {loan && student && game ? (
        <>
          <div className="return-summary">
            <strong>{loan.folio}</strong> - {student.name}
            <br />
            <span>{game.name}</span>
          </div>
          <p className="confirm-copy">
            Se marcara este prestamo como devuelto y volvera a estar disponible en el sistema.
          </p>
        </>
      ) : null}
    </Modal>
  )
}

function Field({ children, className = '', label }) {
  return (
    <div className={`form-group ${className}`.trim()}>
      <label className="form-label">{label}</label>
      {children}
    </div>
  )
}

function TicketRow({ label, value }) {
  return (
    <div className="tp-row">
      <span className="tp-label">{label}:</span>
      <span className="tp-val">{value}</span>
    </div>
  )
}

function formatDate(value) {
  const [year, month, day] = value.split('-')
  return `${day}/${month}/${year}`
}

function getDeleteMessage(entityType) {
  const messages = {
    student: 'Deseas eliminar este alumno?',
    game: 'Deseas eliminar este juego del inventario?',
    loan: 'Deseas eliminar este registro de prestamo?',
  }

  return messages[entityType] ?? 'Esta accion no se puede deshacer.'
}

export default App
