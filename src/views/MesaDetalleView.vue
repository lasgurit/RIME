<template>
  <AppLayout :titulo="`Detalles MESA ${mesa?.numero || ''}`">
    <!-- Header con botón volver -->
    <div class="flex items-center gap-4 mb-6">
      <button 
        @click="volver"
        class="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <path d="m14 16-4-4 4-4"/>
        </svg>
        <span>Detalles</span>
      </button>
      <span class="text-2xl font-bold text-white">MESA {{ mesa?.numero }}</span>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Catálogo de Menú (2/3) -->
      <div class="lg:col-span-2">
        <div class="bg-dark-700 rounded-xl p-6">
          <h3 class="text-xl font-semibold text-white mb-2">Catalogo de Menu</h3>
          <p class="text-gray-400 text-sm mb-4">Seleccione productos para anadir a la orden</p>

          <!-- Buscador -->
          <div class="relative mb-4">
            <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.35-4.35"/>
              </svg>
            </span>
            <input
              v-model="busquedaProducto"
              type="text"
              placeholder="Buscar comidas, bebida o codigo..."
              class="w-full bg-dark-600 border border-dark-500 text-white pl-12 pr-4 py-3 rounded-lg focus:ring-2 focus:ring-rime-500 focus:border-transparent placeholder-gray-500"
            />
          </div>

          <!-- Filtros de categoría -->
          <div class="flex gap-2 mb-4">
            <button
              v-for="cat in categorias"
              :key="cat.valor"
              @click="categoriaActiva = cat.valor"
              class="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              :class="categoriaActiva === cat.valor 
                ? 'bg-rime-500 text-white' 
                : 'bg-dark-600 text-gray-400 hover:bg-dark-500'"
            >
              {{ cat.label }}
            </button>
          </div>

          <!-- Lista de productos -->
          <div class="space-y-2 max-h-96 overflow-y-auto">
            <div
              v-for="producto in productosFiltrados"
              :key="producto.id"
              class="flex items-center justify-between p-4 bg-dark-600 rounded-lg hover:bg-dark-500 transition-colors"
            >
              <span class="text-white">{{ producto.nombre }}</span>
              <div class="flex items-center gap-4">
                <span class="text-gray-400">${{ formatMonto(producto.precio) }}</span>
                <button
                  @click="agregarProducto(producto)"
                  class="w-8 h-8 rounded-lg bg-rime-500 text-white flex items-center justify-center hover:bg-rime-600 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 5v14M5 12h14"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Orden Actual (1/3) -->
      <div class="lg:col-span-1">
        <div class="bg-dark-700 rounded-xl p-6">
          <h3 class="text-xl font-semibold text-white mb-1">Orden Actual</h3>
          <p class="text-gray-400 text-sm mb-4">{{ ordenItems.length }} productos seleccionados</p>

          <!-- Lista de items en la orden -->
          <div class="space-y-3 mb-6 max-h-64 overflow-y-auto">
            <div
              v-for="item in ordenItems"
              :key="item.id"
              class="flex items-center justify-between p-3 bg-dark-600 rounded-lg"
            >
              <span class="text-white text-sm flex-1">{{ item.producto?.nombre }}</span>
              
              <div class="flex items-center gap-3">
                <button
                  @click="decrementarCantidad(item)"
                  class="w-6 h-6 rounded bg-dark-500 text-gray-400 flex items-center justify-center hover:bg-dark-400"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M5 12h14"/>
                  </svg>
                </button>
                <span class="text-white w-6 text-center">{{ item.cantidad }}</span>
                <button
                  @click="incrementarCantidad(item)"
                  class="w-6 h-6 rounded bg-rime-500 text-white flex items-center justify-center hover:bg-rime-600"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 5v14M5 12h14"/>
                  </svg>
                </button>
                
                <span class="text-white font-medium w-20 text-right">
                  ${{ formatMonto(item.cantidad * item.precio_unitario) }}
                </span>
              </div>
            </div>

            <div v-if="ordenItems.length === 0" class="text-center py-8 text-gray-500">
              No hay productos en la orden
            </div>
          </div>

          <!-- Total -->
          <div class="border-t border-dark-500 pt-4 mb-4">
            <div class="flex items-center justify-between">
              <span class="text-xl font-semibold text-white">Total</span>
              <span class="text-2xl font-bold text-white">${{ formatMonto(totalOrden) }}</span>
            </div>
          </div>

          <!-- Botones de acción -->
          <div class="grid grid-cols-3 gap-2">
            <button
              @click="abrirModalParcial"
              :disabled="ordenItems.length === 0"
              class="py-3 bg-dark-600 text-white rounded-lg hover:bg-dark-500 transition-colors text-sm disabled:opacity-50"
            >
              Cuenta Parcial
            </button>
            <button
              @click="abrirModalTotal"
              :disabled="ordenItems.length === 0"
              class="py-3 bg-rime-500 text-white rounded-lg hover:bg-rime-600 transition-colors text-sm disabled:opacity-50"
            >
              Cuenta Total
            </button>
            <button
              @click="mostrarModalCerrar = true"
              class="py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm"
            >
              Cerrar Mesa
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Cuenta Parcial -->
    <div 
      v-if="mostrarModalParcial" 
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      @click.self="mostrarModalParcial = false"
    >
      <div class="bg-dark-700 rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-xl font-semibold text-white">Pago Parcial</h3>
          <button @click="mostrarModalParcial = false" class="text-gray-400 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>
        
        <p class="text-gray-400 text-sm mb-4">Mesa {{ mesa?.numero }} - {{ mesa?.capacidad }} Comensales</p>
        <p class="text-gray-400 text-sm mb-4">Seleccionar los productos para el pago parcial</p>

        <div class="space-y-2 max-h-48 overflow-y-auto mb-4">
          <div
            v-for="item in ordenItems"
            :key="item.id"
            @click="toggleItemParcial(item)"
            class="flex items-center gap-3 p-3 bg-dark-600 rounded-lg cursor-pointer hover:bg-dark-500"
          >
            <div 
              class="w-5 h-5 rounded border-2 flex items-center justify-center"
              :class="itemsSeleccionados.includes(item.id) ? 'bg-rime-500 border-rime-500' : 'border-gray-500'"
            >
              <svg v-if="itemsSeleccionados.includes(item.id)" xmlns="http://www.w3.org/2000/svg" class="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </div>
            <div class="flex-1">
              <p class="text-white text-sm">{{ item.producto?.nombre }}</p>
              <p class="text-gray-500 text-xs">{{ item.cantidad }} unidades - ${{ formatMonto(item.precio_unitario) }} c/u</p>
            </div>
            <span class="text-white font-medium">${{ formatMonto(item.cantidad * item.precio_unitario) }}</span>
          </div>
        </div>

        <!-- Campo Alias -->
        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-300 mb-2">Alias para transferencia (opcional)</label>
          <input
            v-model="aliasPago"
            type="text"
            placeholder="Ej: marnos.pub.mp"
            class="w-full bg-dark-600 border border-dark-500 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-rime-500 focus:border-transparent placeholder-gray-500"
          />
        </div>

        <div class="bg-dark-600 rounded-lg p-4 mb-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-white font-medium">Total Parcial</span>
            <span class="text-xl font-bold text-white">${{ formatMonto(totalParcial) }}</span>
          </div>
          <div v-if="aliasPago" class="flex items-center justify-between text-sm">
            <span class="text-gray-400">Alias:</span>
            <span class="text-rime-500 font-medium">{{ aliasPago }}</span>
          </div>
        </div>

        <button
          @click="procesarPagoParcial"
          :disabled="itemsSeleccionados.length === 0"
          class="w-full py-3 bg-rime-500 text-white rounded-lg hover:bg-rime-600 transition-colors disabled:opacity-50"
        >
          Imprimir Ticket
        </button>
      </div>
    </div>

    <!-- Modal Cuenta Total -->
    <div 
      v-if="mostrarModalTotal" 
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      @click.self="mostrarModalTotal = false"
    >
      <div class="bg-dark-700 rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-xl font-semibold text-white">Resumen de Cuenta</h3>
          <button @click="mostrarModalTotal = false" class="text-gray-400 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>
        
        <p class="text-gray-400 text-sm mb-4">Mesa {{ mesa?.numero }} / {{ new Date().toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' }) }}</p>

        <table class="w-full mb-4">
          <thead>
            <tr class="text-gray-400 text-sm">
              <th class="text-left py-2">PRODUCTO</th>
              <th class="text-center py-2">CANT</th>
              <th class="text-right py-2">PRECIO</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in ordenItems" :key="item.id" class="border-t border-dark-600">
              <td class="text-white py-2 text-sm">{{ item.producto?.nombre }}</td>
              <td class="text-white text-center py-2">{{ item.cantidad }}</td>
              <td class="text-white text-right py-2">${{ formatMonto(item.cantidad * item.precio_unitario) }}</td>
            </tr>
          </tbody>
        </table>

        <!-- Campo Alias -->
        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-300 mb-2">Alias para transferencia (opcional)</label>
          <input
            v-model="aliasPago"
            type="text"
            placeholder="Ej: marnos.pub.mp"
            class="w-full bg-dark-600 border border-dark-500 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-rime-500 focus:border-transparent placeholder-gray-500"
          />
        </div>

        <div class="bg-dark-600 rounded-lg p-4 mb-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-white font-medium">Total a Pagar</span>
            <span class="text-xl font-bold text-white">${{ formatMonto(totalOrden) }}</span>
          </div>
          <div v-if="aliasPago" class="flex items-center justify-between text-sm">
            <span class="text-gray-400">Alias:</span>
            <span class="text-rime-500 font-medium">{{ aliasPago }}</span>
          </div>
        </div>

        <button
          @click="procesarPagoTotal"
          class="w-full py-3 bg-rime-500 text-white rounded-lg hover:bg-rime-600 transition-colors"
        >
          Imprimir Ticket
        </button>
      </div>
    </div>

    <!-- Modal Confirmar Cierre (después de Cuenta Total) -->
    <div 
      v-if="mostrarModalConfirmarCierre" 
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    >
      <div class="bg-dark-700 rounded-xl p-6 w-full max-w-sm text-center">
        <div class="w-16 h-16 bg-rime-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-rime-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        
        <h3 class="text-xl font-semibold text-white mb-2">Ticket generado</h3>
        <p class="text-gray-400 mb-6">Deseas cerrar la mesa?</p>

        <div class="flex gap-3">
          <button
            @click="confirmarCierreMesa(false)"
            class="flex-1 py-3 bg-dark-600 text-gray-300 rounded-lg hover:bg-dark-500 transition-colors"
          >
            No, mantener abierta
          </button>
          <button
            @click="confirmarCierreMesa(true)"
            class="flex-1 py-3 bg-rime-500 text-white rounded-lg hover:bg-rime-600 transition-colors"
          >
            Si, cerrar mesa
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Cerrar Mesa (forzado) -->
    <div 
      v-if="mostrarModalCerrar" 
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    >
      <div class="bg-dark-700 rounded-xl p-6 w-full max-w-sm text-center">
        <div class="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 8v4M12 16h.01"/>
          </svg>
        </div>
        
        <h3 class="text-xl font-semibold text-white mb-2">Cerrar Mesa</h3>
        <p class="text-gray-400 mb-2">Estas seguro de cerrar la mesa {{ mesa?.numero }}?</p>
        <p v-if="ordenItems.length > 0" class="text-yellow-500 text-sm mb-4">
          Hay {{ ordenItems.length }} productos sin pagar (${{ formatMonto(totalOrden) }})
        </p>
        <p v-else class="text-gray-500 text-sm mb-4">
          La mesa no tiene productos pendientes
        </p>

        <div class="flex gap-3">
          <button
            @click="mostrarModalCerrar = false"
            class="flex-1 py-3 bg-dark-600 text-gray-300 rounded-lg hover:bg-dark-500 transition-colors"
          >
            Cancelar
          </button>
          <button
            @click="cerrarMesaForzado"
            class="flex-1 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            Si, cerrar
          </button>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { supabase } from '../lib/supabase'
import AppLayout from '../components/AppLayout.vue'
import type { Mesa, Producto, PedidoItem, Pedido } from '../types'

const router = useRouter()
const route = useRoute()

const mesa = ref<Mesa | null>(null)
const pedido = ref<Pedido | null>(null)
const productos = ref<Producto[]>([])
const ordenItems = ref<PedidoItem[]>([])
const busquedaProducto = ref('')
const categoriaActiva = ref('todos')
const mostrarModalParcial = ref(false)
const mostrarModalTotal = ref(false)
const mostrarModalConfirmarCierre = ref(false)
const mostrarModalCerrar = ref(false)
const itemsSeleccionados = ref<string[]>([])
const aliasPago = ref('')

const categorias = [
  { label: 'Todos', valor: 'todos' },
  { label: 'Comidas', valor: 'comida' },
  { label: 'Bebidas', valor: 'bebida' },
  { label: 'Postres', valor: 'postre' },
]

const productosFiltrados = computed(() => {
  let resultado = productos.value

  if (categoriaActiva.value !== 'todos') {
    resultado = resultado.filter(p => p.categoria === categoriaActiva.value)
  }

  if (busquedaProducto.value) {
    const search = busquedaProducto.value.toLowerCase()
    resultado = resultado.filter(p => 
      p.nombre.toLowerCase().includes(search) ||
      p.codigo?.toLowerCase().includes(search)
    )
  }

  return resultado
})

const totalOrden = computed(() => {
  return ordenItems.value.reduce((sum, item) => sum + (item.cantidad * item.precio_unitario), 0)
})

const totalParcial = computed(() => {
  return ordenItems.value
    .filter(item => itemsSeleccionados.value.includes(item.id))
    .reduce((sum, item) => sum + (item.cantidad * item.precio_unitario), 0)
})

const cargarMesa = async () => {
  const { data, error } = await supabase
    .from('mesas')
    .select('*')
    .eq('id', route.params.id)
    .single()

  if (data) {
    mesa.value = data
  }
  if (error) {
    console.error('Error cargando mesa:', error)
  }
}

const cargarProductos = async () => {
  const { data, error } = await supabase
    .from('productos')
    .select('*')
    .order('nombre')

  if (data) {
    productos.value = data
  }
  if (error) {
    console.error('Error cargando productos:', error)
  }
}

const cargarPedidoActivo = async () => {
  const { data: pedidoData, error: pedidoError } = await supabase
    .from('pedidos')
    .select('*')
    .eq('mesa_id', route.params.id)
    .eq('estado', 'abierto')
    .single()

  if (pedidoData) {
    pedido.value = pedidoData

    const { data: itemsData } = await supabase
      .from('pedido_items')
      .select(`
        *,
        producto:productos(*)
      `)
      .eq('pedido_id', pedidoData.id)
      .eq('pagado', false)

    if (itemsData) {
      ordenItems.value = itemsData
    }
  } else {
    const { data: nuevoPedido } = await supabase
      .from('pedidos')
      .insert({
        mesa_id: route.params.id,
        estado: 'abierto',
        total: 0
      })
      .select()
      .single()

    if (nuevoPedido) {
      pedido.value = nuevoPedido
    }
  }
}

const formatMonto = (monto: number) => {
  return monto.toLocaleString('es-AR')
}

const agregarProducto = async (producto: Producto) => {
  if (!pedido.value) return

  const existente = ordenItems.value.find(item => item.producto_id === producto.id && !item.pagado)
  
  if (existente) {
    existente.cantidad++
    await supabase
      .from('pedido_items')
      .update({ cantidad: existente.cantidad })
      .eq('id', existente.id)
  } else {
    const { data: nuevoItem } = await supabase
      .from('pedido_items')
      .insert({
        pedido_id: pedido.value.id,
        producto_id: producto.id,
        cantidad: 1,
        precio_unitario: producto.precio,
        pagado: false
      })
      .select(`
        *,
        producto:productos(*)
      `)
      .single()

    if (nuevoItem) {
      ordenItems.value.push(nuevoItem)
    }
  }

  await actualizarTotalPedido()
}

const incrementarCantidad = async (item: PedidoItem) => {
  item.cantidad++
  await supabase
    .from('pedido_items')
    .update({ cantidad: item.cantidad })
    .eq('id', item.id)
  
  await actualizarTotalPedido()
}

const decrementarCantidad = async (item: PedidoItem) => {
  if (item.cantidad > 1) {
    item.cantidad--
    await supabase
      .from('pedido_items')
      .update({ cantidad: item.cantidad })
      .eq('id', item.id)
  } else {
    await supabase
      .from('pedido_items')
      .delete()
      .eq('id', item.id)
    
    ordenItems.value = ordenItems.value.filter(i => i.id !== item.id)
  }

  await actualizarTotalPedido()
}

const actualizarTotalPedido = async () => {
  if (!pedido.value) return

  const total = ordenItems.value.reduce((sum, item) => sum + (item.cantidad * item.precio_unitario), 0)
  
  await supabase
    .from('pedidos')
    .update({ total })
    .eq('id', pedido.value.id)

  await supabase
    .from('mesas')
    .update({ estado: 'ocupada' })
    .eq('id', mesa.value?.id)
}

const toggleItemParcial = (item: PedidoItem) => {
  const index = itemsSeleccionados.value.indexOf(item.id)
  if (index === -1) {
    itemsSeleccionados.value.push(item.id)
  } else {
    itemsSeleccionados.value.splice(index, 1)
  }
}

const abrirModalParcial = () => {
  aliasPago.value = ''
  itemsSeleccionados.value = []
  mostrarModalParcial.value = true
}

const abrirModalTotal = () => {
  aliasPago.value = ''
  mostrarModalTotal.value = true
}

const procesarPagoParcial = async () => {
  for (const itemId of itemsSeleccionados.value) {
    await supabase
      .from('pedido_items')
      .update({ pagado: true })
      .eq('id', itemId)
  }

  // Aqui iria la logica de impresion con el alias
  console.log('Imprimir ticket parcial con alias:', aliasPago.value)

  ordenItems.value = ordenItems.value.filter(item => !itemsSeleccionados.value.includes(item.id))
  itemsSeleccionados.value = []
  mostrarModalParcial.value = false

  await actualizarTotalPedido()

  alert('Ticket de pago parcial generado' + (aliasPago.value ? `\nAlias: ${aliasPago.value}` : ''))
}

const procesarPagoTotal = async () => {
  for (const item of ordenItems.value) {
    await supabase
      .from('pedido_items')
      .update({ pagado: true })
      .eq('id', item.id)
  }

  // Aqui iria la logica de impresion con el alias
  console.log('Imprimir ticket total con alias:', aliasPago.value)

  await supabase
    .from('pedidos')
    .update({ 
      estado: 'cerrado',
      cerrado_at: new Date().toISOString()
    })
    .eq('id', pedido.value?.id)

  mostrarModalTotal.value = false
  mostrarModalConfirmarCierre.value = true
}

const confirmarCierreMesa = async (cerrar: boolean) => {
  if (cerrar) {
    await supabase
      .from('mesas')
      .update({ estado: 'libre' })
      .eq('id', mesa.value?.id)
    
    mostrarModalConfirmarCierre.value = false
    router.push('/mesas')
  } else {
    mostrarModalConfirmarCierre.value = false
    ordenItems.value = []
    await cargarPedidoActivo()
  }
}

const cerrarMesaForzado = async () => {
  await supabase
    .from('mesas')
    .update({ estado: 'libre' })
    .eq('id', mesa.value?.id)

  if (pedido.value) {
    await supabase
      .from('pedidos')
      .update({ 
        estado: 'cerrado',
        cerrado_at: new Date().toISOString()
      })
      .eq('id', pedido.value.id)
  }

  mostrarModalCerrar.value = false
  router.push('/mesas')
}

const volver = () => {
  router.push('/mesas')
}

onMounted(() => {
  cargarMesa()
  cargarProductos()
  cargarPedidoActivo()
})
</script>