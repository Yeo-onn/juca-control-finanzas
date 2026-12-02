import { useCallback, useEffect, useState } from 'react'
import { crearSeed } from '../data/seed'
import { uid } from '../utils/finanzas'

const KEY = 'juca-v1'

const cargar = () => {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...crearSeed(), ...JSON.parse(raw) }
  } catch (e) {
    /* si falla la lectura se usan los datos de ejemplo */
  }
  return crearSeed()
}

export default function useStore() {
  const [state, setState] = useState(cargar)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch (e) {
      /* almacenamiento no disponible */
    }
  }, [state])

  const set = (fn) => setState((s) => ({ ...s, ...fn(s) }))

  /* Movimientos */
  const agregarMovimiento = useCallback((m) => set((s) => ({ movimientos: [{ ...m, id: uid() }, ...s.movimientos] })), [])
  const actualizarMovimiento = useCallback(
    (id, m) => set((s) => ({ movimientos: s.movimientos.map((x) => (x.id === id ? { ...m, id } : x)) })), [])
  const eliminarMovimiento = useCallback(
    (id) => set((s) => ({ movimientos: s.movimientos.filter((x) => x.id !== id) })), [])

  // Un cierre por día: si ya había uno en esa fecha, se reemplaza junto con sus ingresos
  const agregarCierre = useCallback(({ cierre, movimientos }) => set((s) => {
    const previos = s.cierres.filter((c) => c.fecha === cierre.fecha).map((c) => c.id)
    return {
      cierres: [cierre, ...s.cierres.filter((c) => c.fecha !== cierre.fecha)],
      movimientos: [...movimientos, ...s.movimientos.filter((m) => !previos.includes(m.cierreId))],
    }
  }), [])

  /* Cuentas (efectivo y débito) */
  // Las funciones de guardar regresan el id para poder seleccionar lo recién creado
  const guardarCuenta = useCallback((c) => {
    const id = c.id || uid('cta')
    set((s) => ({ cuentas: c.id ? s.cuentas.map((x) => (x.id === c.id ? c : x)) : [...s.cuentas, { ...c, id }] }))
    return id
  }, [])
  const eliminarCuenta = useCallback((id) => set((s) => ({ cuentas: s.cuentas.filter((c) => c.id !== id) })), [])

  /* Tarjetas de crédito */
  const guardarTarjeta = useCallback((t) => {
    const id = t.id || uid('tc')
    set((s) => ({ tarjetas: t.id ? s.tarjetas.map((x) => (x.id === t.id ? t : x)) : [...s.tarjetas, { ...t, id }] }))
    return id
  }, [])
  const eliminarTarjeta = useCallback((id) => set((s) => ({ tarjetas: s.tarjetas.filter((t) => t.id !== id) })), [])

  const setTope = useCallback((n) => set(() => ({ topeMensual: n })), [])
  /* Bolsas de dinero (las 3 base se pueden renombrar, pero no eliminar: las usa el cierre del día) */
  const guardarBolsa = useCallback((b) => {
    const id = b.id || uid('bol')
    set((s) => ({ bolsas: b.id ? s.bolsas.map((x) => (x.id === b.id ? { ...x, ...b } : x)) : [...s.bolsas, { saldoInicial: 0, ...b, id }] }))
    return id
  }, [])
  const eliminarBolsa = useCallback((id) => set((s) => ({ bolsas: s.bolsas.filter((b) => b.id !== id) })), [])
  const setSaldoBolsa = useCallback(
    (id, n) => set((s) => ({ bolsas: s.bolsas.map((b) => (b.id === id ? { ...b, saldoInicial: n } : b)) })), [])

  /* Categorías y subcategorías */
  // Regresa el id de la categoría (nueva o editada) para poder seleccionarla enseguida
  const guardarCategoria = useCallback((tipo, cat) => {
    const id = cat.id || uid('cat')
    set((s) => {
      const lista = s.categorias[tipo]
      const existe = lista.some((c) => c.id === id)
      const nueva = existe ? lista.map((c) => (c.id === id ? { ...c, ...cat, id } : c)) : [...lista, { subs: [], ...cat, id }]
      return { categorias: { ...s.categorias, [tipo]: nueva } }
    })
    return id
  }, [])

  const eliminarCategoria = useCallback((tipo, id) => set((s) => {
    const respaldo = tipo === 'egreso' ? 'otros-e' : 'otros-i'
    return {
      categorias: { ...s.categorias, [tipo]: s.categorias[tipo].filter((c) => c.id !== id) },
      movimientos: s.movimientos.map((m) => (m.tipo === tipo && m.categoriaId === id ? { ...m, categoriaId: respaldo, sub: '' } : m)),
    }
  }), [])

  const agregarSub = useCallback((tipo, catId, nombre) => set((s) => ({
    categorias: {
      ...s.categorias,
      [tipo]: s.categorias[tipo].map((c) => (c.id === catId && !c.subs.includes(nombre) ? { ...c, subs: [...c.subs, nombre] } : c)),
    },
  })), [])

  const quitarSub = useCallback((tipo, catId, nombre) => set((s) => ({
    categorias: {
      ...s.categorias,
      [tipo]: s.categorias[tipo].map((c) => (c.id === catId ? { ...c, subs: c.subs.filter((x) => x !== nombre) } : c)),
    },
  })), [])

  /* Personal del negocio */
  const guardarPersona = useCallback((p) => {
    const id = p.id || uid('per')
    set((s) => ({ personal: p.id ? s.personal.map((x) => (x.id === p.id ? p : x)) : [...s.personal, { ...p, id }] }))
    return id
  }, [])
  const eliminarPersona = useCallback((id) => set((s) => ({ personal: s.personal.filter((p) => p.id !== id) })), [])

  const restaurar = useCallback(() => setState(crearSeed()), [])

  return {
    state, agregarMovimiento, actualizarMovimiento, eliminarMovimiento, agregarCierre,
    guardarCuenta, eliminarCuenta, guardarTarjeta, eliminarTarjeta, setTope, setSaldoBolsa, guardarBolsa, eliminarBolsa,
    guardarCategoria, eliminarCategoria, agregarSub, quitarSub, guardarPersona, eliminarPersona, restaurar,
  }
}
