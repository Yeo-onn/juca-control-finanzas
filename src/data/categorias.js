export const CATEGORIAS_INICIALES = {
  egreso: [
    { id: 'herramientas', icono: 'wrench', nombre: 'Herramientas tienda', color: '#0e8f8a', subs: ['Limpieza', 'Mostrador', 'Papelería'] },
    { id: 'trabajadoras', icono: 'users', nombre: 'Pago de trabajadoras', color: '#e84393', subs: [] },
    { id: 'surtido', icono: 'truck', nombre: 'Viaje de surtido', color: '#f26a2e', subs: ['Mercado de abastos', 'Centro', 'Mayorista'] },
    { id: 'renta', icono: 'building', nombre: 'Renta', color: '#6c5ce7', subs: [] },
    { id: 'luz', icono: 'bolt', nombre: 'Luz', color: '#fdb92b', subs: [] },
    { id: 'internet', icono: 'wifi', nombre: 'Internet', color: '#3b82f6', subs: [] },
    { id: 'sueldo', icono: 'briefcase', nombre: 'Sueldo personal', color: '#16a34a', subs: [] },
    { id: 'otros-e', icono: 'tag', nombre: 'Otros', color: '#94a3b8', subs: [] },
  ],
  ingreso: [
    { id: 'ventas', icono: 'cash', nombre: 'Ventas del día', color: '#16a34a', subs: [] },
    { id: 'pedidos', icono: 'box', nombre: 'Pedidos y mayoreo', color: '#0e8f8a', subs: [] },
    { id: 'otros-i', icono: 'tag', nombre: 'Otros ingresos', color: '#94a3b8', subs: [] },
  ],
}

export const COLORES = ['#0e8f8a', '#e84393', '#f26a2e', '#fdb92b', '#6c5ce7', '#3b82f6', '#16a34a', '#64748b', '#dc2626', '#0891b2']

export const getCategoria = (categorias, tipo, id) =>
  (categorias[tipo] || []).find((c) => c.id === id) || { id, nombre: 'Sin categoría', color: '#94a3b8', subs: [] }

// Las categorías guardadas antes de que existieran los iconos usan el icono por defecto de su id
const ICONO_POR_ID = { herramientas: 'wrench', trabajadoras: 'users', surtido: 'truck', renta: 'building', luz: 'bolt', internet: 'wifi', sueldo: 'briefcase', ventas: 'cash', pedidos: 'box' }
export const iconoDe = (cat) => (cat && (cat.icono || ICONO_POR_ID[cat.id])) || 'tag'
