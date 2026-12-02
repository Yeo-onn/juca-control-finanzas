export const CATEGORIAS_INICIALES = {
  egreso: [
    { id: 'herramientas', nombre: 'Herramientas tienda', color: '#0e8f8a', subs: ['Limpieza', 'Mostrador', 'Papelería'] },
    { id: 'trabajadoras', nombre: 'Pago de trabajadoras', color: '#e84393', subs: [] },
    { id: 'surtido', nombre: 'Viaje de surtido', color: '#f26a2e', subs: ['Mercado de abastos', 'Centro', 'Mayorista'] },
    { id: 'renta', nombre: 'Renta', color: '#6c5ce7', subs: [] },
    { id: 'luz', nombre: 'Luz', color: '#fdb92b', subs: [] },
    { id: 'internet', nombre: 'Internet', color: '#3b82f6', subs: [] },
    { id: 'sueldo', nombre: 'Sueldo personal', color: '#16a34a', subs: [] },
    { id: 'otros-e', nombre: 'Otros', color: '#94a3b8', subs: [] },
  ],
  ingreso: [
    { id: 'ventas', nombre: 'Ventas del día', color: '#16a34a', subs: [] },
    { id: 'pedidos', nombre: 'Pedidos y mayoreo', color: '#0e8f8a', subs: [] },
    { id: 'otros-i', nombre: 'Otros ingresos', color: '#94a3b8', subs: [] },
  ],
}

export const COLORES = ['#0e8f8a', '#e84393', '#f26a2e', '#fdb92b', '#6c5ce7', '#3b82f6', '#16a34a', '#64748b', '#dc2626', '#0891b2']

export const getCategoria = (categorias, tipo, id) =>
  (categorias[tipo] || []).find((c) => c.id === id) || { id, nombre: 'Sin categoría', color: '#94a3b8', subs: [] }
