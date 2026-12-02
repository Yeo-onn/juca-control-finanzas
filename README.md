# JuCa: Control de finanzas

Aplicación web para llevar el control del dinero de un negocio pequeño. Se hizo para **Botanas Cuenca**, la tienda de botanas, dulces y desechables de la autora, y resuelve algo que hoy se hace en un cuaderno y con cuentas a mano: saber **cuánto dinero hay ahorita** en efectivo, en tarjetas de débito y en tarjetas de crédito.

- **Proyecto final** de la materia *Desarrollo de Aplicaciones Web en la Nube y Móviles* (CUCEI, Universidad de Guadalajara), calendario 2026B.
- **Profesor:** Mtro. Zeus Cobián.
- **Demo en línea:** https://juca-control-finanzas.vercel.app
- **Repositorio:** https://github.com/Yeo-onn/juca-control-finanzas

## Integrante

| Integrante | Código | Rol |
|---|---|---|
| Ana Yoseline Acosta Arreola | 218682273 | Proyecto individual: diseño, desarrollo, pruebas, documentación y evidencias |

El proyecto lo realizó una sola persona (el reglamento permite equipos de máximo 4 integrantes). Por eso el historial de commits es de un solo autor.

## Problema que resuelve

En el negocio, al terminar el día se registra todo en un cuaderno: la venta, lo que se separó para resurtir, los pagos a proveedores y trabajadoras. Después hay que sumar y restar para saber:

- cuánto dinero se tiene en efectivo y en débito,
- cuánto crédito queda disponible en cada tarjeta,
- cuánto se puede gastar este mes en tarjetas (contando las compras a meses),
- cuánto queda en el dinero separado para resurtir.

Hacer esas cuentas antes de ir a surtir quita mucho tiempo. JuCa las hace automáticamente a partir de los movimientos que se registran.

## Objetivo

Registrar ingresos, egresos y transferencias para que la aplicación muestre en todo momento el dinero real disponible, el crédito disponible y el estado de cada bolsa de dinero, con un cierre del día rápido y alertas cuando un gasto se pasa de lo separado.

## Funcionalidades

- **Inicio ("¿Cuánto tengo?")**: dinero disponible (efectivo + débito), crédito disponible por tarjeta y total, tope mensual restante, bolsas de dinero, resumen de 30 días y últimos movimientos.
- **Movimientos**: egresos, ingresos y transferencias con categorías y subcategorías, medio de pago y bolsa. Historial por día, búsqueda, filtros, **vista de calendario**, detalle, edición y eliminación.
- **Cierre del día**: se captura venta (efectivo y tarjeta), ganancia y dinero separado. Ejemplo: venta de $6,000, se separan $4,000 y el resto queda como ganancia y fondo de caja.
- **Bolsas de dinero**: *Dinero separado (resurtido)*, *Ganancias* y *Fondo de caja*. Cada egreso sale de una bolsa.
- **Alerta de resurtido**: si un gasto se pasa de lo que hay en su bolsa, la app avisa y da a elegir: descontar la diferencia de otra bolsa o guardarlo tal cual.
- **Tarjetas de crédito configurables**: se agregan, editan o quitan las que se tengan, con límite, día de corte y día de pago. Muestra los días que faltan para el próximo corte y pago.
- **Compras a meses**: el total reduce el crédito disponible de la tarjeta y, al tope mensual, solo se le resta la **mensualidad**.
- **Pago de tarjeta**: es una transferencia que libera crédito.
- **Tope mensual en tarjetas**: editable. Descuenta lo gastado y las mensualidades activas.
- **Categorías y subcategorías personalizables**: se crean, editan y eliminan para ingresos y egresos, incluso desde el formulario de un movimiento.
- **Iconos en las categorías**: cada categoría tiene un icono de una sola tinta que se elige al crearla o editarla (sin emojis).
- **Modo oscuro**: botón en el encabezado; recuerda tu elección y, la primera vez, sigue el modo del teléfono.
- **Guía de uso**: al abrir la app por primera vez aparece una guía de 5 pantallas, y se puede volver a ver con el botón «?». El inicio avisa si falta el cierre del día.
- **Agregar o quitar opciones sin salir del formulario**: en un movimiento se pueden crear bolsas, personas, cuentas y tarjetas nuevas, y quitar las que no tengan movimientos. Las bolsas base (resurtido, ganancias y fondo) se pueden renombrar pero no quitar.
- **Personal del negocio** (Paola, Cinthia, Ana y Judith): editable. Al pagar a una trabajadora se elige a quién, y el resumen muestra el total pagado a cada una.
- **Resumen**: gráfica de egresos por categoría, ingresos contra egresos por semana, ventas y ganancia del mes.
- **Ajustes**: cuentas de efectivo y débito, saldo inicial de las bolsas, exportar CSV y restaurar datos de ejemplo.

## Instalar en el celular

JuCa es una aplicación web instalable (PWA): se abre en pantalla completa, con su icono, y funciona sin internet.

- **Android (Chrome):** abre el enlace de la demo, toca el menú de los tres puntos y elige **Instalar aplicación** o **Agregar a la pantalla principal**.
- **iPhone (Safari):** abre el enlace, toca **Compartir** y elige **Agregar a inicio**.

Los datos se guardan en el celular donde se usa la app (no se sincronizan con otros dispositivos). En Ajustes se pueden exportar a CSV.

## Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| React 18 | Interfaz por componentes y estado |
| Vite 5 | Servidor de desarrollo y empaquetado |
| JavaScript (módulos ES) | Lógica de la aplicación |
| CSS (sin librerías) | Diseño móvil, gráficas en SVG hechas a mano |
| localStorage | Los datos se guardan en el navegador, sin servidor |
| Node test runner | Pruebas de la lógica de dinero |
| PWA (manifest y service worker) | Instalación en el celular y uso sin internet |
| GitHub y Vercel | Control de versiones y despliegue |

## Herramientas de IA utilizadas y cómo se usó

Se usó **Claude (Anthropic)** como asistente para diseñar, programar y documentar. Las decisiones de qué debía hacer la app las definió la autora a partir del funcionamiento real de su negocio. Resumen de las iteraciones principales:

1. **Tema y referencia.** Se eligió finanzas personales con enfoque de negocio y se tomó como referencia la app *Money Manager* (ingresos, gastos, transferencias, categorías, calendario y presupuesto).
2. **Requisitos reales del negocio.** Se explicó cómo se hace el cierre del día, el dinero separado, las bolsas, los pagos al personal, los viajes de surtido y el uso de tarjetas de crédito con compras a meses.
3. **Reglas de dinero.** Se decidió que las compras a meses restan el total del crédito pero solo la mensualidad del tope mensual, que los pagos de tarjeta se registran, y que al pasarse de lo separado la app avisa y deja elegir.
4. **Diagrama de pantallas.** Se diseñó y corrigió el diagrama antes de programar. Se dio al cierre del día una pestaña propia por ser de uso diario.
5. **Programación por pasos.** El código se construyó en 12 pasos y cada uno es un commit del repositorio.
6. **Pruebas.** La IA escribió pruebas de la lógica con los ejemplos de la autora (venta de $6,000 con $4,000 separados; $10,000 + $5,000 + $5,000 en compras a meses).
7. **Revisión.** Se probó el flujo completo en el navegador y se corrigieron detalles de diseño.

La IA no sustituye el entendimiento del proyecto: la autora define las reglas, revisa los resultados y es capaz de explicar cada módulo.

## Estructura del proyecto

```
juca-control-finanzas/
├── index.html
├── package.json
├── vite.config.js
├── docs/
│   ├── diagrama-pantallas.png      Diagrama de funcionamiento
│   └── capturas/                   Capturas de la aplicación
├── tests/
│   └── finanzas.test.mjs           Pruebas de la lógica de dinero
└── src/
    ├── main.jsx
    ├── App.jsx                     Navegación entre pantallas
    ├── screens/                    Inicio, Nuevo, Cierre, Tarjetas, Movimientos, Resumen, Ajustes
    ├── components/                 Encabezado, barra inferior, alerta de bolsa, gráficas...
    ├── hooks/useStore.js           Estado y guardado en localStorage
    ├── utils/finanzas.js           Saldos, crédito, compras a meses, bolsas y reportes
    ├── utils/format.js             Moneda y fechas
    ├── data/                       Datos de ejemplo, categorías y datos del proyecto
    └── styles/                     Hojas de estilo por módulo
```

## Instalación y ejecución

Requisitos: [Node.js](https://nodejs.org) 18 o superior.

```bash
git clone https://github.com/Yeo-onn/juca-control-finanzas.git
cd juca-control-finanzas
npm install
npm run dev
```

Se abre en `http://localhost:5173`. Para verla como celular, usa las herramientas de desarrollo del navegador (modo móvil).

Otros comandos:

```bash
npm test          # pruebas de la lógica de dinero
npm run build     # genera la versión de producción en dist/
npm run preview   # prueba la versión de producción
```

**Despliegue:** el repositorio se conecta a Vercel (Framework: Vite) y se publica con cada `git push`.

Los datos iniciales son de ejemplo y se generan a partir de la fecha de hoy. Se pueden restaurar desde *Ajustes → Datos → Restaurar demo*.

## Diagrama de funcionamiento de pantallas

![Diagrama de pantallas](docs/diagrama-pantallas.png)

## Capturas

| Inicio | Crédito disponible | Bolsas de dinero |
|---|---|---|
| ![Inicio](docs/capturas/01-inicio.png) | ![Crédito](docs/capturas/02-inicio-credito.png) | ![Bolsas](docs/capturas/03-inicio-bolsas.png) |

| Nuevo egreso | Bolsa de donde sale | Alerta de resurtido |
|---|---|---|
| ![Nuevo egreso](docs/capturas/04-nuevo-egreso.png) | ![Bolsa](docs/capturas/05-nuevo-bolsa.png) | ![Alerta](docs/capturas/06-alerta-bolsa.png) |

| Tarjetas | Compras a meses activas | Compra a meses |
|---|---|---|
| ![Tarjetas](docs/capturas/07-tarjetas.png) | ![Meses activos](docs/capturas/08-tarjetas-meses.png) | ![Compra a meses](docs/capturas/09-compra-a-meses.png) |

| Pago de tarjeta | Cierre del día | Inicio actualizado |
|---|---|---|
| ![Pago](docs/capturas/10-pago-tarjeta.png) | ![Cierre](docs/capturas/11-cierre-dia.png) | ![Inicio nuevo](docs/capturas/12-inicio-actualizado.png) |

| Movimientos | Calendario | Detalle |
|---|---|---|
| ![Movimientos](docs/capturas/13-movimientos.png) | ![Calendario](docs/capturas/14-calendario.png) | ![Detalle](docs/capturas/15-detalle.png) |

| Resumen | Gráficas | Ajustes: cuentas |
|---|---|---|
| ![Resumen](docs/capturas/16-resumen.png) | ![Gráficas](docs/capturas/17-resumen-graficas.png) | ![Cuentas](docs/capturas/18-ajustes-cuentas.png) |

| Ajustes: categorías | Ajustes: personal |
|---|---|
| ![Categorías](docs/capturas/19-ajustes-categorias.png) | ![Personal](docs/capturas/20-ajustes-personal.png) |

## Conclusiones

Este proyecto me sirvió para aplicar la inteligencia artificial en algo real: mi propio negocio. Lo más valioso no fue que la IA escribiera código, sino tener que explicarle con precisión cómo trabajo en la tienda (el cierre del día, el dinero separado, las bolsas y las compras a meses). Cuando una regla no estaba clara, la aplicación se comportaba mal, y eso me obligó a decidir cómo debían calcularse las cosas.

Aprendí a separar la lógica del dinero de la interfaz, a probar los cálculos con mis propios ejemplos y a documentar el funcionamiento con un diagrama antes de programar. También aprendí a usar Git de forma ordenada: un commit por cada avance real.

Como mejoras futuras, me gustaría guardar los datos en la nube para usar la app desde varios dispositivos, agregar recordatorios de fechas de pago y empaquetarla como aplicación móvil.
