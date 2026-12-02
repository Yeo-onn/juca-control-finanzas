import { useState } from 'react'
import CatDot from '../components/CatDot'
import AlertaBolsa from '../components/AlertaBolsa'
import { NuevaCategoria, NuevaSub } from '../components/CategoriaInline'
import { BOLSAS_BASE, NuevaBolsa, NuevaPersona, NuevoMedio } from '../components/OpcionesInline'
import { disponibleTarjeta, faltanteBolsa, repartirEgreso, saldoBolsa, saldoCuenta } from '../utils/finanzas'
import { money, monthKey, todayISO } from '../utils/format'

const SUGERIDA = { surtido: 'resurtido', herramientas: 'fondo' }

export default function Nuevo({ state, init = {}, onGuardar, actions }) {
  const { cuentas, tarjetas, bolsas, categorias, personal, movimientos } = state
  const m0 = init.mov || {}
  const editando = Boolean(m0.id)
  const mesActual = monthKey(todayISO())

  const primeraCuenta = (t) => cuentas.find((c) => c.tipo === t)?.id || cuentas[0]?.id || ''
  const defTransfer = (sub) => {
    if (sub === 'pagoTarjeta') return { origen: `cuenta:${primeraCuenta('debito')}`, destino: tarjetas[0] ? `tarjeta:${tarjetas[0].id}` : '' }
    if (sub === 'bolsas') return { origen: 'bolsa:resurtido', destino: 'bolsa:fondo' }
    return { origen: `cuenta:${primeraCuenta('efectivo')}`, destino: `cuenta:${primeraCuenta('debito')}` }
  }

  const subInicial = m0.subtipo || init.subtipo || 'cuentas'
  const [tipo, setTipo] = useState(m0.tipo || init.tipo || 'egreso')
  const [monto, setMonto] = useState(m0.monto != null ? String(m0.monto) : '')
  const [fecha, setFecha] = useState(m0.fecha || todayISO())
  const [nota, setNota] = useState(m0.nota || '')
  const [categoriaId, setCategoriaId] = useState(m0.categoriaId || '')
  const [sub, setSub] = useState(m0.sub || '')
  const [medio, setMedio] = useState(m0.medio || init.medio || `cuenta:${primeraCuenta('efectivo')}`)
  const [bolsa, setBolsa] = useState(m0.asig?.[0]?.bolsa || '')
  const [personalId, setPersonalId] = useState(m0.personalId || '')
  const [aMeses, setAMeses] = useState(Boolean(m0.msi || init.aMeses))
  const [meses, setMeses] = useState(m0.msi ? String(m0.msi.meses) : '6')
  const [mensualidad, setMensualidad] = useState(m0.msi ? String(m0.msi.mensualidad) : '')
  const [subtipo, setSubtipo] = useState(subInicial)
  const [origen, setOrigen] = useState(m0.origen || init.origen || defTransfer(subInicial).origen)
  const [destino, setDestino] = useState(m0.destino || init.destino || defTransfer(subInicial).destino)
  const [errores, setErrores] = useState({})
  const [altaCat, setAltaCat] = useState(false)
  const [altaSub, setAltaSub] = useState(false)
  const [alerta, setAlerta] = useState(null)
  const [altaBolsa, setAltaBolsa] = useState(false)
  const [altaPers, setAltaPers] = useState(false)
  const [altaMedio, setAltaMedio] = useState(false)
  const [aviso, setAviso] = useState('')

  const n = Number(monto)
  const cats = categorias[tipo] || []
  const cat = cats.find((c) => c.id === categoriaId)
  const esTarjeta = medio.startsWith('tarjeta:')
  const resto = movimientos.filter((x) => x.id !== m0.id)
  const mensualidadAuto = n > 0 && Number(meses) > 0 ? Math.round((n / Number(meses)) * 100) / 100 : 0
  const mensualidadFinal = Number(mensualidad) > 0 ? Number(mensualidad) : mensualidadAuto

  const cambiarTipo = (t) => { setTipo(t); setCategoriaId(''); setSub(''); setPersonalId(''); setMedio(`cuenta:${primeraCuenta('efectivo')}`); setAMeses(false); setErrores({}) }
  const cambiarSubtipo = (s) => { setSubtipo(s); const d = defTransfer(s); setOrigen(d.origen); setDestino(d.destino) }
  const elegirCategoria = (id) => {
    setCategoriaId(id); setSub(''); setAltaSub(false)
    if (tipo === 'egreso' && !bolsa) setBolsa(SUGERIDA[id] || 'ganancias')
  }

  const textoMedio = (ref) => {
    const [k, id] = ref.split(':')
    if (k === 'cuenta') { const c = cuentas.find((x) => x.id === id); return c ? `Saldo: ${money(saldoCuenta(c, resto))}` : '' }
    if (k === 'tarjeta') { const t = tarjetas.find((x) => x.id === id); return t ? `Crédito disponible: ${money(disponibleTarjeta(t, resto))}` : '' }
    if (k === 'bolsa') { const b = bolsas.find((x) => x.id === id); return b ? `En la bolsa: ${money(saldoBolsa(b, resto, mesActual))}` : '' }
    return ''
  }

  const bolsaSel = bolsas.find((b) => b.id === bolsa)
  const saldoSel = bolsaSel ? saldoBolsa(bolsaSel, resto, mesActual) : 0
  const faltaLive = tipo === 'egreso' && bolsaSel && n > 0 ? faltanteBolsa(saldoSel, n, aMeses ? { meses: Number(meses) || 1 } : null) : 0

  const construir = (asigEgreso) => {
    const base = { tipo, monto: Math.round(n * 100) / 100, fecha, nota: nota.trim() }
    if (tipo === 'egreso') {
      return {
        ...base, categoriaId, sub, medio, asig: asigEgreso,
        ...(aMeses && esTarjeta ? { msi: { meses: Number(meses), mensualidad: mensualidadFinal } } : {}),
        ...(categoriaId === 'trabajadoras' && personalId ? { personalId } : {}),
      }
    }
    if (tipo === 'ingreso') return { ...base, categoriaId, sub: '', medio, asig: bolsa ? [{ bolsa, monto: base.monto }] : [] }
    return { ...base, subtipo, origen, destino }
  }

  const guardar = (m) => { onGuardar(m, editando ? m0.id : null) }

  const enviar = (e) => {
    e.preventDefault()
    const err = {}
    if (!monto || isNaN(n) || n <= 0) err.monto = 'Escribe un monto mayor a 0.'
    if (!fecha) err.fecha = 'Elige una fecha.'
    if (tipo !== 'transferencia' && !categoriaId) err.categoria = 'Elige una categoría.'
    if (tipo !== 'transferencia' && !medio) err.medio = 'Elige cómo se pagó o dónde entró.'
    if (tipo === 'egreso' && !bolsa) err.bolsa = 'Elige de qué bolsa sale este gasto.'
    if (tipo === 'egreso' && categoriaId === 'trabajadoras' && !personalId) err.personal = 'Elige a quién se le pagó.'
    if (tipo === 'egreso' && aMeses && esTarjeta && (!(Number(meses) >= 2) || !(mensualidadFinal > 0))) err.meses = 'Escribe 2 meses o más.'
    if (tipo === 'transferencia' && (!origen || !destino)) err.destino = 'Elige origen y destino.'
    if (tipo === 'transferencia' && origen === destino) err.destino = 'El origen y el destino no pueden ser el mismo.'
    setErrores(err)
    if (Object.keys(err).length) return

    if (tipo === 'egreso') {
      const msi = aMeses && esTarjeta ? { meses: Number(meses) } : null
      const falta = faltanteBolsa(saldoSel, n, msi)
      if (falta > 0) {
        setAlerta({ saldo: saldoSel, falta, cargo: msi ? n / msi.meses : n, msi })
        return
      }
      return guardar(construir([{ bolsa, monto: Math.round(n * 100) / 100 }]))
    }
    guardar(construir())
  }

  const resolverAlerta = (opcion) => {
    const asig = repartirEgreso(bolsa, Math.round(n * 100) / 100, alerta.saldo, alerta.msi, opcion)
    setAlerta(null)
    guardar(construir(asig))
  }

  const usado = (ref) => movimientos.some((m) => m.medio === ref || m.origen === ref || m.destino === ref)
  const quitarBolsa = () => {
    if (BOLSAS_BASE.includes(bolsa)) return setAviso('Las bolsas de resurtido, ganancias y fondo no se pueden quitar porque las usa el cierre del día. Sí puedes renombrarlas en Ajustes.')
    const enUso = movimientos.some((m) => m.asig?.some((a) => a.bolsa === bolsa) || usado(`bolsa:${bolsa}`))
    if (enUso) return setAviso(`«${bolsaSel.nombre}» tiene movimientos y no se puede quitar.`)
    actions.eliminarBolsa(bolsa); setBolsa(''); setAviso('Bolsa quitada.')
  }
  const quitarPersona = () => {
    const p = personal.find((x) => x.id === personalId)
    actions.eliminarPersona(personalId); setPersonalId(''); setAviso(`«${p?.nombre}» ya no aparece en la lista.`)
  }
  const quitarMedio = () => {
    if (!usadoMedio) return
    const [k, id] = medio.split(':')
    if (usado(medio)) return setAviso('Ese medio de pago tiene movimientos y no se puede quitar.')
    if (k === 'cuenta') actions.eliminarCuenta(id); else actions.eliminarTarjeta(id)
    setMedio(`cuenta:${cuentas.find((c) => c.id !== id)?.id || ''}`); setAviso('Medio de pago quitado.')
  }
  const usadoMedio = Boolean(medio)

  const opcionesMedio = (soloCuentas) => (
    <>
      <optgroup label="Efectivo y débito">
        {cuentas.map((c) => <option key={c.id} value={`cuenta:${c.id}`}>{c.nombre}</option>)}
      </optgroup>
      {!soloCuentas && tarjetas.length > 0 && (
        <optgroup label="Tarjetas de crédito">
          {tarjetas.map((t) => <option key={t.id} value={`tarjeta:${t.id}`}>{t.nombre}</option>)}
        </optgroup>
      )}
    </>
  )

  return (
    <form className="card form" onSubmit={enviar} noValidate>
      {!editando && (
        <div className="segmentos grande">
          {['egreso', 'ingreso', 'transferencia'].map((t) => (
            <button type="button" key={t} className={tipo === t ? `on ${t}` : ''} onClick={() => cambiarTipo(t)}>
              {t === 'egreso' ? 'Gasto' : t === 'ingreso' ? 'Ingreso' : 'Transferencia'}
            </button>
          ))}
        </div>
      )}

      <label className="campo">
        <span>¿Cuánto fue? (MXN)</span>
        <input type="number" inputMode="decimal" step="0.01" min="0" placeholder="0.00" value={monto} onChange={(e) => setMonto(e.target.value)} className="monto-input" />
        {errores.monto && <em className="error">{errores.monto}</em>}
      </label>

      {tipo === 'transferencia' && (
        <>
          <div className="segmentos">
            {[['cuentas', 'Entre cuentas'], ['pagoTarjeta', 'Pagar tarjeta'], ['bolsas', 'Entre bolsas']].map(([id, label]) => (
              <button type="button" key={id} className={subtipo === id ? 'on' : ''} onClick={() => cambiarSubtipo(id)}>{label}</button>
            ))}
          </div>
          <label className="campo">
            <span>{subtipo === 'bolsas' ? 'Sale de la bolsa' : 'Sale de'}</span>
            <select value={origen} onChange={(e) => setOrigen(e.target.value)}>
              {subtipo === 'bolsas'
                ? bolsas.map((b) => <option key={b.id} value={`bolsa:${b.id}`}>{b.nombre}</option>)
                : opcionesMedio(true)}
            </select>
            <span className="ayuda">{textoMedio(origen)}</span>
          </label>
          <label className="campo">
            <span>{subtipo === 'pagoTarjeta' ? 'Tarjeta que se paga' : subtipo === 'bolsas' ? 'Entra a la bolsa' : 'Entra a'}</span>
            <select value={destino} onChange={(e) => setDestino(e.target.value)}>
              {subtipo === 'bolsas' && bolsas.map((b) => <option key={b.id} value={`bolsa:${b.id}`}>{b.nombre}</option>)}
              {subtipo === 'pagoTarjeta' && tarjetas.map((t) => <option key={t.id} value={`tarjeta:${t.id}`}>{t.nombre}</option>)}
              {subtipo === 'cuentas' && opcionesMedio(true)}
            </select>
            <span className="ayuda">{textoMedio(destino)}</span>
            {errores.destino && <em className="error">{errores.destino}</em>}
          </label>
          <span className="opc-acciones">
            <button type="button" className="link" onClick={() => setAltaMedio((v) => !v)}>
              {subtipo === 'bolsas' ? '+ Nueva bolsa' : '+ Agregar cuenta o tarjeta'}
            </button>
          </span>
          {altaMedio && (subtipo === 'bolsas'
            ? <NuevaBolsa onCrear={(b) => actions.guardarBolsa(b)} onCerrar={() => setAltaMedio(false)} />
            : <NuevoMedio soloCuentas={subtipo === 'cuentas'} onCrearCuenta={(c) => actions.guardarCuenta(c)} onCrearTarjeta={(t) => actions.guardarTarjeta(t)} onCerrar={() => setAltaMedio(false)} />)}
          {subtipo === 'pagoTarjeta' && <p className="ayuda">Al pagar la tarjeta se libera ese monto de tu crédito disponible.</p>}
        </>
      )}

      {tipo !== 'transferencia' && (
        <>
          <div className="campo">
            <span>¿En qué fue? (categoría)</span>
            <div className="cat-grid">
              {cats.map((c) => (
                <button type="button" key={c.id} className={`cat-op ${categoriaId === c.id ? 'on' : ''}`} onClick={() => elegirCategoria(c.id)}>
                  <CatDot color={c.color} nombre={c.nombre} size={38} />
                  <small>{c.nombre}</small>
                </button>
              ))}
              <button type="button" className="cat-op nueva" onClick={() => setAltaCat((v) => !v)}>
                <CatDot color="#e6eeee" nombre="+" size={38} />
                <small>Nueva</small>
              </button>
            </div>
            {errores.categoria && <em className="error">{errores.categoria}</em>}
            {altaCat && (
              <NuevaCategoria
                tipo={tipo}
                onCrear={(t, c) => { const id = actions.guardarCategoria(t, c); elegirCategoria(id) }}
                onCerrar={() => setAltaCat(false)}
              />
            )}
          </div>

          {cat && (
            <div className="campo">
              <span>{categoriaId === 'surtido' ? 'Tienda o lugar del surtido' : 'Subcategoría (opcional)'}</span>
              <select value={sub} onChange={(e) => setSub(e.target.value)}>
                <option value="">Ninguna</option>
                {cat.subs.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <button type="button" className="link" style={{ textAlign: 'left' }} onClick={() => setAltaSub((v) => !v)}>+ Agregar subcategoría</button>
              {altaSub && <NuevaSub onCrear={(nombre) => { actions.agregarSub(tipo, cat.id, nombre); setSub(nombre) }} onCerrar={() => setAltaSub(false)} />}
            </div>
          )}

          {tipo === 'egreso' && categoriaId === 'trabajadoras' && (
            <label className="campo">
              <span>¿A quién se le pagó?</span>
              <select value={personalId} onChange={(e) => setPersonalId(e.target.value)}>
                <option value="">Elige a una persona</option>
                {personal.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
              {errores.personal && <em className="error">{errores.personal}</em>}
              <span className="opc-acciones">
                <button type="button" className="link" onClick={() => setAltaPers((v) => !v)}>+ Agregar persona</button>
                {personalId && <button type="button" className="link quitar" onClick={quitarPersona}>Quitar esta persona</button>}
              </span>
              {altaPers && <NuevaPersona onCrear={(p) => setPersonalId(actions.guardarPersona(p))} onCerrar={() => setAltaPers(false)} />}
            </label>
          )}

          <label className="campo">
            <span>{tipo === 'egreso' ? '¿Con qué pagaste?' : '¿Dónde entró el dinero?'}</span>
            <select value={medio} onChange={(e) => { setMedio(e.target.value); if (!e.target.value.startsWith('tarjeta:')) setAMeses(false) }}>
              {opcionesMedio(tipo === 'ingreso')}
            </select>
            <span className="ayuda">{textoMedio(medio)}</span>
            {errores.medio && <em className="error">{errores.medio}</em>}
            <span className="opc-acciones">
              <button type="button" className="link" onClick={() => setAltaMedio((v) => !v)}>+ Agregar cuenta o tarjeta</button>
              <button type="button" className="link quitar" onClick={quitarMedio}>Quitar este medio</button>
            </span>
            {altaMedio && (
              <NuevoMedio
                soloCuentas={tipo === 'ingreso'}
                onCrearCuenta={(c) => setMedio(`cuenta:${actions.guardarCuenta(c)}`)}
                onCrearTarjeta={(t) => setMedio(`tarjeta:${actions.guardarTarjeta(t)}`)}
                onCerrar={() => setAltaMedio(false)}
              />
            )}
          </label>

          {tipo === 'egreso' && esTarjeta && (
            <>
              <div className="switch-fila">
                <span>Compra a meses</span>
                <button type="button" className={`switch ${aMeses ? 'on' : ''}`} onClick={() => setAMeses((v) => !v)} aria-pressed={aMeses} aria-label="Compra a meses" />
              </div>
              {aMeses && (
                <div className="fila2">
                  <label className="campo"><span>Meses</span>
                    <input type="number" min="2" max="48" value={meses} onChange={(e) => setMeses(e.target.value)} />
                  </label>
                  <label className="campo"><span>Mensualidad</span>
                    <input type="number" step="0.01" min="0" placeholder={mensualidadAuto ? String(mensualidadAuto) : '0.00'} value={mensualidad} onChange={(e) => setMensualidad(e.target.value)} />
                  </label>
                  <p className="ayuda" style={{ gridColumn: '1 / -1' }}>
                    El total ({money(n)}) baja tu crédito disponible. Al tope mensual solo se le resta la mensualidad ({money(mensualidadFinal)}).
                  </p>
                  {errores.meses && <em className="error">{errores.meses}</em>}
                </div>
              )}
            </>
          )}

          <label className="campo">
            <span>{tipo === 'egreso' ? '¿De qué bolsa sale este gasto?' : '¿A qué bolsa entra? (opcional)'}</span>
            <select value={bolsa} onChange={(e) => setBolsa(e.target.value)}>
              <option value="">{tipo === 'egreso' ? 'Elige una bolsa' : 'Sin bolsa'}</option>
              {bolsas.map((b) => <option key={b.id} value={b.id}>{b.nombre}</option>)}
            </select>
            {!bolsaSel && tipo === 'egreso' && <span className="ayuda">La bolsa es el dinero separado para algo: resurtido, ganancias o fondo de caja.</span>}
            {bolsaSel && <span className={`ayuda ${faltaLive > 0 ? 'alerta' : ''}`}>
              {faltaLive > 0 ? `Ojo: en esta bolsa hay ${money(Math.max(saldoSel, 0))} y faltan ${money(faltaLive)}.` : `Disponible en la bolsa: ${money(saldoSel)}`}
            </span>}
            {errores.bolsa && <em className="error">{errores.bolsa}</em>}
            <span className="opc-acciones">
              <button type="button" className="link" onClick={() => setAltaBolsa((v) => !v)}>+ Nueva bolsa</button>
              {bolsaSel && <button type="button" className="link quitar" onClick={quitarBolsa}>Quitar esta bolsa</button>}
            </span>
            {altaBolsa && <NuevaBolsa onCrear={(b) => setBolsa(actions.guardarBolsa(b))} onCerrar={() => setAltaBolsa(false)} />}
          </label>
          {aviso && <p className="aviso" role="status">{aviso}</p>}
        </>
      )}

      <label className="campo">
        <span>Fecha</span>
        <input type="date" value={fecha} max={todayISO()} onChange={(e) => setFecha(e.target.value)} />
        {errores.fecha && <em className="error">{errores.fecha}</em>}
      </label>

      <label className="campo">
        <span>Nota (opcional)</span>
        <input type="text" maxLength={60} placeholder="Ej. Fabuloso y escoba" value={nota} onChange={(e) => setNota(e.target.value)} />
      </label>

      <button type="submit" className={`btn grande ${tipo === 'transferencia' ? '' : tipo}`}>
        {editando ? 'Guardar cambios' : tipo === 'egreso' ? 'Guardar gasto' : tipo === 'ingreso' ? 'Guardar ingreso' : 'Guardar transferencia'}
      </button>

      {alerta && (
        <AlertaBolsa
          bolsa={bolsaSel}
          saldo={alerta.saldo}
          cargo={alerta.cargo}
          faltante={alerta.falta}
          otras={bolsas.filter((b) => b.id !== bolsa)}
          onElegir={resolverAlerta}
          onCancelar={() => setAlerta(null)}
        />
      )}
    </form>
  )
}
