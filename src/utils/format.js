const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']
const DIAS = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado']

const pad = (n) => String(n).padStart(2, '0')

export const money = (n) =>
  Number(n || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 2 })

export const moneyShort = (n) =>
  Number(n || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 })

export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const todayISO = () => toISO(new Date())

export const parseISO = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const monthKey = (iso) => iso.slice(0, 7)

export const monthLabel = (key) => {
  const [y, m] = key.split('-').map(Number)
  const name = MESES[m - 1]
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${y}`
}

export const shiftMonth = (key, delta) => {
  const [y, m] = key.split('-').map(Number)
  const d = new Date(y, m - 1 + delta, 1)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

// Meses transcurridos de la clave "a" a la clave "b" (a y b: 'YYYY-MM')
export const diffMonths = (a, b) => {
  const [ya, ma] = a.split('-').map(Number)
  const [yb, mb] = b.split('-').map(Number)
  return (yb - ya) * 12 + (mb - ma)
}

export const dayLabel = (iso) => {
  const d = parseISO(iso)
  if (iso === todayISO()) return 'Hoy'
  const ayer = new Date()
  ayer.setDate(ayer.getDate() - 1)
  if (iso === toISO(ayer)) return 'Ayer'
  const n = DIAS[d.getDay()]
  return `${n.charAt(0).toUpperCase()}${n.slice(1)} ${d.getDate()} de ${MESES[d.getMonth()]}`
}

export const daysAgoISO = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return toISO(d)
}

export const diasDelMes = (key) => {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m, 0).getDate()
}

// Próxima fecha en que cae un día del mes (hoy cuenta si coincide)
export const proximaFecha = (dia, hoy = new Date()) => {
  const base = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
  let f = new Date(base.getFullYear(), base.getMonth(), Math.min(dia, diasDelMes(toISO(base).slice(0, 7))))
  if (f < base) {
    const sig = new Date(base.getFullYear(), base.getMonth() + 1, 1)
    f = new Date(sig.getFullYear(), sig.getMonth(), Math.min(dia, diasDelMes(toISO(sig).slice(0, 7))))
  }
  return f
}

export const diasPara = (dia, hoy = new Date()) => {
  const base = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
  return Math.round((proximaFecha(dia, hoy) - base) / 86400000)
}

export const textoDias = (n) => (n === 0 ? 'hoy' : n === 1 ? 'mañana' : `en ${n} días`)
