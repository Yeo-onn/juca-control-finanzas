// Pruebas de la lógica de dinero. Se ejecutan con: npm test
import assert from 'node:assert/strict'
import { crearSeed } from '../src/data/seed.js'
import {
  dineroDisponible, usoTarjeta, creditoTotal, disponibleTarjeta, gastoTarjetasMes, restanteTope,
  saldoBolsa, repartoCierre, faltanteBolsa, repartirEgreso, msiActivos,
} from '../src/utils/finanzas.js'
import { monthKey, toISO } from '../src/utils/format.js'

const hoy = new Date()
const mes = monthKey(toISO(hoy))
const s = crearSeed(hoy)

// 1. Ejemplo del cierre: venta 6,000, separo 4,000 y quedan 2,000
const r = repartoCierre({ ventaEfectivo: 6000, ventaTarjeta: 0, ganancia: 1500, separado: 4000 })
assert.equal(r.resurtido, 4000)
assert.equal(r.ganancias + r.fondo, 2000)

// 2. Crédito: 10,000 + 5,000 + 5,000 en compras a meses
const [a, b, c] = s.tarjetas
assert.equal(usoTarjeta(a, s.movimientos), 10000)
assert.equal(usoTarjeta(b, s.movimientos), 5000)
assert.equal(usoTarjeta(c, s.movimientos), 5000)
assert.equal(creditoTotal(s.tarjetas, s.movimientos).disponible, 100000 - 20000)
assert.equal(disponibleTarjeta(c, s.movimientos), 25000)

// 3. Compras a meses: solo la mensualidad cuenta al tope mensual
assert.equal(msiActivos('tc-c', s.movimientos, mes).length, 2)
const comprometido = gastoTarjetasMes(s.movimientos, mes, 'tc-c')
assert.equal(comprometido, 500 + 666.67)
assert.equal(restanteTope(60000, s.movimientos, mes), 60000 - gastoTarjetasMes(s.movimientos, mes))

// 4. Pagar la tarjeta libera crédito
const conPago = [...s.movimientos, { id: 'x', tipo: 'transferencia', subtipo: 'pagoTarjeta', monto: 4000, fecha: toISO(hoy), origen: 'cuenta:debito', destino: 'tarjeta:tc-a' }]
assert.equal(usoTarjeta(a, conPago), 6000)

// 5. Efectivo y débito
const d = dineroDisponible(s.cuentas, s.movimientos)
assert.equal(d.total, d.efectivo + d.debito)

// 6. Alerta de bolsa y reparto
assert.equal(faltanteBolsa(1000, 1500, null), 500)
assert.equal(faltanteBolsa(2000, 1500, null), 0)
const rep = repartirEgreso('resurtido', 1500, 1000, null, 'fondo')
assert.deepEqual(rep, [{ bolsa: 'resurtido', monto: 1000 }, { bolsa: 'fondo', monto: 500 }])

// 7. Las bolsas siguen la fecha
for (const bolsa of s.bolsas) assert.equal(typeof saldoBolsa(bolsa, s.movimientos, mes), 'number')

console.log('Todas las pruebas pasaron')
