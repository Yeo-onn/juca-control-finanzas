// Lógica de dinero de JuCa. Son funciones puras: reciben datos y regresan números.
import { monthKey, diffMonths } from './format.js'

export const uid = (p = 'm') => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

const redondea = (n) => Math.round(n * 100) / 100

/* ---------- Saldos de efectivo y débito ---------- */

export const saldoCuenta = (cuenta, movs) => {
  const ref = `cuenta:${cuenta.id}`
  let s = cuenta.saldoInicial
  for (const m of movs) {
    if (m.tipo === 'ingreso' && m.medio === ref) s += m.monto
    else if (m.tipo === 'egreso' && m.medio === ref) s -= m.monto
    else if (m.tipo === 'transferencia') {
      if (m.subtipo === 'cuentas') {
        if (m.origen === ref) s -= m.monto
        if (m.destino === ref) s += m.monto
      }
      if (m.subtipo === 'pagoTarjeta' && m.origen === ref) s -= m.monto
    }
  }
  return redondea(s)
}

export const dineroDisponible = (cuentas, movs) => {
  const efectivo = cuentas.filter((c) => c.tipo === 'efectivo').reduce((a, c) => a + saldoCuenta(c, movs), 0)
  const debito = cuentas.filter((c) => c.tipo === 'debito').reduce((a, c) => a + saldoCuenta(c, movs), 0)
  return { efectivo: redondea(efectivo), debito: redondea(debito), total: redondea(efectivo + debito) }
}

/* ---------- Tarjetas de crédito ---------- */

// Lo usado de la tarjeta: compras (el total, también las de meses) menos los pagos hechos.
export const usoTarjeta = (tarjeta, movs) => {
  const ref = `tarjeta:${tarjeta.id}`
  let uso = tarjeta.saldoInicial || 0
  for (const m of movs) {
    if (m.tipo === 'egreso' && m.medio === ref) uso += m.monto
    if (m.tipo === 'transferencia' && m.subtipo === 'pagoTarjeta' && m.destino === ref) uso -= m.monto
  }
  return redondea(Math.max(0, uso))
}

export const disponibleTarjeta = (tarjeta, movs) => redondea(tarjeta.limite - usoTarjeta(tarjeta, movs))

export const creditoTotal = (tarjetas, movs) => {
  const limite = tarjetas.reduce((a, t) => a + t.limite, 0)
  const usado = tarjetas.reduce((a, t) => a + usoTarjeta(t, movs), 0)
  return { limite, usado: redondea(usado), disponible: redondea(limite - usado) }
}

// Compras a meses que todavía tienen mensualidades por pagar
export const msiActivos = (tarjetaId, movs, mesActual) =>
  movs
    .filter((m) => m.tipo === 'egreso' && m.msi && m.medio === `tarjeta:${tarjetaId}`)
    .map((m) => {
      const idx = diffMonths(monthKey(m.fecha), mesActual)
      return { mov: m, idx, restantes: m.msi.meses - idx, mensualidad: m.msi.mensualidad }
    })
    .filter((x) => x.idx >= 0 && x.idx < x.mov.msi.meses)

// Lo que se compromete en tarjetas en un mes: compras normales + mensualidades de las compras a meses
export const gastoTarjetasMes = (movs, mesKey, tarjetaId = null) => {
  let total = 0
  for (const m of movs) {
    if (m.tipo !== 'egreso' || !m.medio.startsWith('tarjeta:')) continue
    if (tarjetaId && m.medio !== `tarjeta:${tarjetaId}`) continue
    if (m.msi) {
      const idx = diffMonths(monthKey(m.fecha), mesKey)
      if (idx >= 0 && idx < m.msi.meses) total += m.msi.mensualidad
    } else if (monthKey(m.fecha) === mesKey) {
      total += m.monto
    }
  }
  return redondea(total)
}

export const restanteTope = (tope, movs, mesKey) => redondea(tope - gastoTarjetasMes(movs, mesKey))

/* ---------- Bolsas de dinero ---------- */

// Una compra a meses solo va quitando de la bolsa mes con mes.
export const asigVisible = (m, mesActual) => {
  const asig = m.asig || []
  if (!m.msi) return asig
  const idx = diffMonths(monthKey(m.fecha), mesActual)
  const f = idx + 1 >= m.msi.meses ? 1 : Math.max(0, (idx + 1) / m.msi.meses)
  return asig.map((a) => ({ ...a, monto: a.monto * f }))
}

export const saldoBolsa = (bolsa, movs, mesActual) => {
  let s = bolsa.saldoInicial
  const ref = `bolsa:${bolsa.id}`
  for (const m of movs) {
    if (m.tipo === 'ingreso') {
      for (const a of m.asig || []) if (a.bolsa === bolsa.id) s += a.monto
    } else if (m.tipo === 'egreso') {
      for (const a of asigVisible(m, mesActual)) if (a.bolsa === bolsa.id) s -= a.monto
    } else if (m.tipo === 'transferencia' && m.subtipo === 'bolsas') {
      if (m.origen === ref) s -= m.monto
      if (m.destino === ref) s += m.monto
    }
  }
  return redondea(s)
}

// ¿Cuánto falta en la bolsa para cubrir este gasto? (0 si alcanza)
export const faltanteBolsa = (saldo, monto, msi) => {
  const cargo = msi ? monto / msi.meses : monto
  return saldo >= cargo ? 0 : redondea(cargo - Math.max(saldo, 0))
}

// Reparte un egreso entre bolsas según la opción elegida al pasarse de lo separado:
// 'asi' (deja la bolsa en negativo), o el id de otra bolsa que cubre la diferencia.
export const repartirEgreso = (bolsaId, monto, saldo, msi, opcion) => {
  if (!opcion || opcion === 'asi') return [{ bolsa: bolsaId, monto }]
  const cargo = msi ? monto / msi.meses : monto
  const share = cargo > 0 ? Math.min(Math.max(saldo, 0), cargo) / cargo : 1
  const propio = redondea(monto * share)
  const resto = redondea(monto - propio)
  return [
    { bolsa: bolsaId, monto: propio },
    { bolsa: opcion, monto: resto },
  ].filter((a) => a.monto > 0)
}

/* ---------- Cierre del día ---------- */

// Del dinero que entró: lo separado va a Resurtido, la ganancia a Ganancias y lo que sobra a Fondo.
export const repartoCierre = ({ ventaEfectivo, ventaTarjeta, ganancia, separado }) => {
  const venta = (ventaEfectivo || 0) + (ventaTarjeta || 0)
  const sep = Math.min(Math.max(separado || 0, 0), venta)
  const gan = Math.min(Math.max(ganancia || 0, 0), venta - sep)
  const fondo = redondea(venta - sep - gan)
  return { venta, resurtido: redondea(sep), ganancias: redondea(gan), fondo }
}

export const crearCierre = ({ fecha, ventaEfectivo, ventaTarjeta, ganancia, separado, cuentaEfectivo, cuentaTarjeta }) => {
  const r = repartoCierre({ ventaEfectivo, ventaTarjeta, ganancia, separado })
  const cierreId = uid('c')
  const canales = [
    [ventaEfectivo || 0, cuentaEfectivo],
    [ventaTarjeta || 0, cuentaTarjeta],
  ].filter(([monto, cuenta]) => monto > 0 && cuenta)
  const movimientos = canales.map(([monto, cuenta]) => {
    const f = r.venta > 0 ? monto / r.venta : 0
    return {
      id: uid(),
      tipo: 'ingreso',
      monto: redondea(monto),
      fecha,
      categoriaId: 'ventas',
      sub: '',
      medio: `cuenta:${cuenta}`,
      asig: [
        { bolsa: 'resurtido', monto: redondea(r.resurtido * f) },
        { bolsa: 'ganancias', monto: redondea(r.ganancias * f) },
        { bolsa: 'fondo', monto: redondea(r.fondo * f) },
      ].filter((a) => a.monto > 0),
      nota: 'Cierre del día',
      cierreId,
    }
  })
  return {
    cierre: { id: cierreId, fecha, venta: r.venta, ganancia: ganancia || 0, separado: r.resurtido },
    movimientos,
  }
}

/* ---------- Totales y reportes ---------- */

// Cuánto cuenta un egreso dentro de un mes (las compras a meses cuentan su mensualidad)
export const egresoEnMes = (m, mesKey) => {
  if (m.tipo !== 'egreso') return 0
  if (m.msi) {
    const idx = diffMonths(monthKey(m.fecha), mesKey)
    return idx >= 0 && idx < m.msi.meses ? m.msi.mensualidad : 0
  }
  return monthKey(m.fecha) === mesKey ? m.monto : 0
}

export const egresoEnRango = (m, desde, hasta) => {
  if (m.tipo !== 'egreso' || m.fecha < desde || m.fecha > hasta) return 0
  return m.msi ? m.msi.mensualidad : m.monto
}

export const totalesRango = (movs, desde, hasta) => {
  let ingresos = 0
  let egresos = 0
  for (const m of movs) {
    if (m.tipo === 'ingreso' && m.fecha >= desde && m.fecha <= hasta) ingresos += m.monto
    egresos += egresoEnRango(m, desde, hasta)
  }
  return { ingresos: redondea(ingresos), egresos: redondea(egresos), balance: redondea(ingresos - egresos) }
}

export const egresosPorCategoria = (movs, mesKey) => {
  const mapa = {}
  for (const m of movs) {
    const v = egresoEnMes(m, mesKey)
    if (v > 0) mapa[m.categoriaId] = (mapa[m.categoriaId] || 0) + v
  }
  return Object.entries(mapa).map(([id, total]) => ({ id, total: redondea(total) })).sort((a, b) => b.total - a.total)
}

export const pagosPorPersona = (movs, mesKey) => {
  const mapa = {}
  for (const m of movs) {
    if (m.tipo === 'egreso' && m.personalId && monthKey(m.fecha) === mesKey) {
      mapa[m.personalId] = (mapa[m.personalId] || 0) + m.monto
    }
  }
  return mapa
}

export const porSemana = (movs, mesKey) => {
  const semanas = [0, 1, 2, 3, 4].map(() => ({ ingresos: 0, egresos: 0 }))
  for (const m of movs) {
    const dia = Number(m.fecha.slice(8, 10))
    const i = Math.min(Math.floor((dia - 1) / 7), 4)
    if (m.tipo === 'ingreso' && monthKey(m.fecha) === mesKey) semanas[i].ingresos += m.monto
    const e = egresoEnMes(m, mesKey)
    if (e > 0 && monthKey(m.fecha) === mesKey) semanas[i].egresos += e
  }
  return semanas
}

export const aCSV = (movs) => {
  const cab = 'fecha,tipo,monto,categoria,subcategoria,medio,nota'
  const filas = movs.map((m) =>
    [m.fecha, m.tipo, m.monto, m.categoriaId || m.subtipo || '', m.sub || '', m.medio || `${m.origen}>${m.destino}`, `"${(m.nota || '').replace(/"/g, '""')}"`].join(',')
  )
  return [cab, ...filas].join('\n')
}
