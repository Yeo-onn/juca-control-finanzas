// Datos de ejemplo de Botanas Cuenca (todo relativo a la fecha de hoy)
import { CATEGORIAS_INICIALES } from './categorias.js'
import { toISO } from '../utils/format.js'
import { crearCierre } from '../utils/finanzas.js'

const hace = (hoy, n) => {
  const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - n)
  return toISO(d)
}

export const CUENTAS_INICIALES = [
  { id: 'efectivo', nombre: 'Efectivo (caja)', tipo: 'efectivo', saldoInicial: 2500 },
  { id: 'debito', nombre: 'Débito del negocio', tipo: 'debito', saldoInicial: 12000 },
]

export const TARJETAS_INICIALES = [
  { id: 'tc-a', nombre: 'Crédito A', limite: 40000, diaCorte: 5, diaPago: 25, saldoInicial: 0 },
  { id: 'tc-b', nombre: 'Crédito B', limite: 30000, diaCorte: 15, diaPago: 5, saldoInicial: 0 },
  { id: 'tc-c', nombre: 'Crédito C', limite: 30000, diaCorte: 25, diaPago: 15, saldoInicial: 0 },
]

export const BOLSAS_INICIALES = [
  { id: 'resurtido', nombre: 'Dinero separado (resurtido)', saldoInicial: 3000 },
  { id: 'ganancias', nombre: 'Ganancias', saldoInicial: 1000 },
  { id: 'fondo', nombre: 'Fondo de caja', saldoInicial: 500 },
]

export const PERSONAL_INICIAL = [
  { id: 'p-paola', nombre: 'Paola', puesto: 'Trabajadora' },
  { id: 'p-cinthia', nombre: 'Cinthia', puesto: 'Trabajadora' },
  { id: 'p-ana', nombre: 'Ana', puesto: 'Trabajadora' },
  { id: 'p-judith', nombre: 'Judith', puesto: 'Trabajadora' },
]

export const TOPE_INICIAL = 60000

const eg = (id, fecha, monto, categoriaId, sub, medio, bolsa, nota, extra = {}) => ({
  id, tipo: 'egreso', fecha, monto, categoriaId, sub, medio, asig: [{ bolsa, monto }], nota, ...extra,
})

export const crearSeed = (hoy = new Date()) => {
  const movimientos = []
  const cierres = []

  const ventas = [5200, 6000, 4300, 7100, 3800, 6500, 5900, 4800, 6200, 5500, 7400, 4100]
  ventas.forEach((venta, i) => {
    const dias = i + 1
    const efectivo = Math.round((venta * 0.65) / 10) * 10
    const { cierre, movimientos: ms } = crearCierre({
      fecha: hace(hoy, dias),
      ventaEfectivo: efectivo,
      ventaTarjeta: venta - efectivo,
      ganancia: Math.round((venta * 0.28) / 10) * 10,
      separado: Math.round((venta * 0.65) / 100) * 100,
      cuentaEfectivo: 'efectivo',
      cuentaTarjeta: 'debito',
    })
    cierres.push(cierre)
    movimientos.push(...ms)
  })

  movimientos.push(
    eg('s1', hace(hoy, 2), 1500, 'trabajadoras', '', 'cuenta:efectivo', 'ganancias', 'Pago semanal', { personalId: 'p-paola' }),
    eg('s2', hace(hoy, 2), 1500, 'trabajadoras', '', 'cuenta:efectivo', 'ganancias', 'Pago semanal', { personalId: 'p-cinthia' }),
    eg('s3', hace(hoy, 9), 1500, 'trabajadoras', '', 'cuenta:efectivo', 'ganancias', 'Pago semanal', { personalId: 'p-judith' }),
    eg('s4', hace(hoy, 3), 180, 'herramientas', 'Limpieza', 'cuenta:efectivo', 'fondo', 'Fabuloso y escoba'),
    eg('s5', hace(hoy, 4), 2300, 'surtido', 'Mercado de abastos', 'cuenta:efectivo', 'resurtido', 'Viaje de surtido'),
    eg('s6', hace(hoy, 8), 3500, 'renta', '', 'cuenta:debito', 'ganancias', 'Renta del local'),
    eg('s7', hace(hoy, 10), 420, 'luz', '', 'cuenta:debito', 'ganancias', 'Recibo de luz'),
    eg('s8', hace(hoy, 10), 389, 'internet', '', 'cuenta:debito', 'ganancias', 'Internet'),
    // Crédito A: 10,000 usados
    eg('s9', hace(hoy, 4), 1850, 'surtido', 'Centro', 'tarjeta:tc-a', 'resurtido', 'Surtido de dulces'),
    eg('s10', hace(hoy, 6), 4200, 'surtido', 'Mayorista', 'tarjeta:tc-a', 'resurtido', 'Surtido mayorista'),
    eg('s11', hace(hoy, 11), 3950, 'surtido', 'Centro', 'tarjeta:tc-a', 'resurtido', 'Surtido de botanas'),
    // Crédito B: 5,000 usados
    eg('s12', hace(hoy, 5), 2900, 'surtido', 'Mercado de abastos', 'tarjeta:tc-b', 'resurtido', 'Surtido de fruta'),
    eg('s13', hace(hoy, 7), 2100, 'herramientas', 'Mostrador', 'tarjeta:tc-b', 'fondo', 'Vitrina'),
    // Crédito C: 5,000 pendientes en compras a meses
    eg('s14', hace(hoy, 20), 3000, 'surtido', 'Mayorista', 'tarjeta:tc-c', 'resurtido', 'Mercancía a 6 meses', { msi: { meses: 6, mensualidad: 500 } }),
    eg('s15', hace(hoy, 5), 2000, 'herramientas', 'Mostrador', 'tarjeta:tc-c', 'fondo', 'Refrigerador a 3 meses', { msi: { meses: 3, mensualidad: 666.67 } })
  )

  movimientos.push({
    id: 's16', tipo: 'transferencia', subtipo: 'cuentas', monto: 25000, fecha: hace(hoy, 6),
    origen: 'cuenta:efectivo', destino: 'cuenta:debito', nota: 'Depósito al banco',
  })

  return {
    cuentas: CUENTAS_INICIALES,
    tarjetas: TARJETAS_INICIALES,
    bolsas: BOLSAS_INICIALES,
    categorias: CATEGORIAS_INICIALES,
    personal: PERSONAL_INICIAL,
    movimientos,
    cierres,
    topeMensual: TOPE_INICIAL,
  }
}
