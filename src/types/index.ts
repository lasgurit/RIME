// Estados posibles de una mesa
export type EstadoMesa = 'libre' | 'ocupada' | 'reservada'

// Categorías de productos
export type CategoriaProducto = 'comida' | 'bebida' | 'postre'

// Roles de usuario
export type RolUsuario = 'admin' | 'mozo' | 'cocina'

// Mesa
export interface Mesa {
  id: string
  numero: number
  capacidad: number
  estado: EstadoMesa
  created_at: string
}

// Producto del menú
export interface Producto {
  id: string
  nombre: string
  precio: number
  categoria: CategoriaProducto
  codigo: string
  updated_at: string
}

// Pedido (cuenta abierta de una mesa)
export interface Pedido {
  id: string
  mesa_id: string
  estado: 'abierto' | 'cerrado'
  total: number
  abierto_at: string
  cerrado_at: string | null
}

// Item dentro de un pedido
export interface PedidoItem {
  id: string
  pedido_id: string
  producto_id: string
  cantidad: number
  precio_unitario: number
  pagado: boolean
  // Relación opcional para cuando traemos el producto
  producto?: Producto
}

// Reservación
export interface Reservacion {
  id: string
  mesa_id: string
  cliente_nombre: string
  personas: number
  fecha: string
  hora: string
}

// Usuario
export interface Usuario {
  id: string
  nombre: string
  pin_hash: string
  rol: RolUsuario
  activo: boolean
}

// Para la cola de sincronización offline
export interface SyncQueue {
  id: string
  tabla: string
  operacion: 'insert' | 'update' | 'delete'
  datos: Record<string, unknown>
  created_at: string
  sincronizado: boolean
}