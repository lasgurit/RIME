<template>
  <AppLayout titulo="Gestión de Menú">
    <!-- Barra de búsqueda y filtros -->
    <div class="flex flex-col sm:flex-row gap-4 mb-6 items-start sm:items-center justify-between">
      <div class="flex flex-col sm:flex-row gap-4 flex-1">
        <!-- Buscador -->
        <div class="relative flex-1 max-w-md">
          <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/>
              <path d="m21 21-4.35-4.35"/>
            </svg>
          </span>
          <input
            v-model="busqueda"
            type="text"
            placeholder="Buscar por producto o código..."
            class="w-full bg-dark-700 border border-dark-600 text-white pl-12 pr-4 py-3 rounded-lg focus:ring-2 focus:ring-rime-500 focus:border-transparent placeholder-gray-500"
          />
        </div>

        <!-- Filtros -->
        <div class="flex gap-2">
          <button
            v-for="cat in categorias"
            :key="cat.valor"
            @click="categoriaActiva = cat.valor"
            class="px-4 py-2 rounded-lg font-medium transition-colors"
            :class="categoriaActiva === cat.valor 
              ? 'bg-rime-500 text-white' 
              : 'bg-dark-700 text-gray-400 hover:bg-dark-600'"
          >
            {{ cat.label }}
          </button>
        </div>
      </div>

      <!-- Botón añadir -->
      <button
        @click="abrirModalProducto()"
        class="flex items-center gap-2 bg-rime-500 text-white px-4 py-2 rounded-lg hover:bg-rime-600 transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <path d="M12 8v8M8 12h8"/>
        </svg>
        Añadir Producto
      </button>
    </div>

    <!-- Tabla de productos -->
    <div class="bg-dark-700 rounded-xl overflow-hidden">
      <table class="w-full">
        <thead>
          <tr class="border-b border-dark-600">
            <th class="text-left text-gray-400 font-medium px-6 py-4">PRODUCTO</th>
            <th class="text-left text-gray-400 font-medium px-6 py-4">CATEGORÍA</th>
            <th class="text-left text-gray-400 font-medium px-6 py-4">CÓDIGO</th>
            <th class="text-left text-gray-400 font-medium px-6 py-4">PRECIO UNITARIO</th>
            <th class="text-left text-gray-400 font-medium px-6 py-4">ACTUALIZADO</th>
            <th class="text-left text-gray-400 font-medium px-6 py-4">ACCIONES</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="producto in productosPaginados"
            :key="producto.id"
            class="border-b border-dark-600 hover:bg-dark-600 transition-colors"
          >
            <td class="px-6 py-4 text-white">{{ producto.nombre }}</td>
            <td class="px-6 py-4 text-gray-400 capitalize">{{ producto.categoria }}s</td>
            <td class="px-6 py-4 text-gray-400">{{ producto.codigo }}</td>
            <td class="px-6 py-4 text-white">${{ formatMonto(producto.precio) }}</td>
            <td class="px-6 py-4 text-gray-400">{{ formatFecha(producto.updated_at) }}</td>
            <td class="px-6 py-4">
              <div class="flex items-center gap-2">
                <button
                  @click="abrirModalProducto(producto)"
                  class="p-2 text-gray-400 hover:text-white transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                </button>
                <button
                  @click="eliminarProducto(producto)"
                  class="p-2 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Footer con paginación -->
    <div class="flex items-center justify-between text-sm text-gray-400 mt-4">
      <span>Mostrando {{ productosPaginados.length }} de {{ productosFiltrados.length }} productos</span>
      
      <div class="flex items-center gap-2">
        <button 
          @click="paginaActual--" 
          :disabled="paginaActual === 1"
          class="w-8 h-8 rounded-lg bg-dark-700 flex items-center justify-center hover:bg-dark-600 disabled:opacity-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="m15 18-6-6 6-6"/>
          </svg>
        </button>
        
        <button
          v-for="pagina in totalPaginas"
          :key="pagina"
          @click="paginaActual = pagina"
          class="w-8 h-8 rounded-lg flex items-center justify-center"
          :class="paginaActual === pagina ? 'bg-rime-500 text-white' : 'bg-dark-700 hover:bg-dark-600'"
        >
          {{ pagina }}
        </button>
        
        <button 
          @click="paginaActual++" 
          :disabled="paginaActual === totalPaginas"
          class="w-8 h-8 rounded-lg bg-dark-700 flex items-center justify-center hover:bg-dark-600 disabled:opacity-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="m9 18 6-6-6-6"/>
          </svg>
        </button>
      </div>

      <span>Página {{ paginaActual }} de {{ totalPaginas }}</span>
    </div>

    <!-- Modal Nuevo/Editar Producto -->
    <div 
      v-if="mostrarModal" 
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      @click.self="cerrarModal"
    >
      <div class="bg-dark-700 rounded-xl p-6 w-full max-w-md">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-xl font-semibold text-white">
            {{ productoEditando ? 'Editar Producto' : 'Nuevo Producto' }}
          </h3>
          <button @click="cerrarModal" class="text-gray-400 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <p class="text-gray-400 text-sm mb-6">Complete los detalles para añadir un nuevo ítem al menú</p>

        <form @submit.prevent="guardarProducto" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Nombre del Producto</label>
            <input
              v-model="formProducto.nombre"
              type="text"
              placeholder="Ej: Hamburguesa de la Casa"
              class="w-full bg-dark-600 border border-dark-500 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-rime-500 focus:border-transparent placeholder-gray-500"
              required
            />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Precio</label>
              <input
                v-model.number="formProducto.precio"
                type="number"
                placeholder="10.000"
                class="w-full bg-dark-600 border border-dark-500 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-rime-500 focus:border-transparent placeholder-gray-500"
                required
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Categoría</label>
              <select
                v-model="formProducto.categoria"
                class="w-full bg-dark-600 border border-dark-500 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-rime-500 focus:border-transparent"
                required
              >
                <option value="">Seleccionar...</option>
                <option value="comida">Comida</option>
                <option value="bebida">Bebida</option>
                <option value="postre">Postre</option>
              </select>
            </div>
          </div>

          <div class="flex gap-4 pt-4">
            <button
              type="button"
              @click="cerrarModal"
              class="flex-1 py-3 bg-dark-600 text-gray-300 rounded-lg hover:bg-dark-500 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              class="flex-1 py-3 bg-rime-500 text-white rounded-lg hover:bg-rime-600 transition-colors"
            >
              Guardar Producto
            </button>
          </div>
        </form>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { supabase } from '../lib/supabase'
import AppLayout from '../components/AppLayout.vue'
import type { Producto } from '../types'

const productos = ref<Producto[]>([])
const busqueda = ref('')
const categoriaActiva = ref('todos')
const paginaActual = ref(1)
const itemsPorPagina = 10
const mostrarModal = ref(false)
const productoEditando = ref<Producto | null>(null)

const formProducto = ref({
  nombre: '',
  precio: 0,
  categoria: ''
})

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

  if (busqueda.value) {
    const search = busqueda.value.toLowerCase()
    resultado = resultado.filter(p => 
      p.nombre.toLowerCase().includes(search) ||
      p.codigo?.toLowerCase().includes(search)
    )
  }

  return resultado
})

const totalPaginas = computed(() => {
  return Math.ceil(productosFiltrados.value.length / itemsPorPagina) || 1
})

const productosPaginados = computed(() => {
  const inicio = (paginaActual.value - 1) * itemsPorPagina
  return productosFiltrados.value.slice(inicio, inicio + itemsPorPagina)
})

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

const formatMonto = (monto: number) => {
  return monto.toLocaleString('es-AR')
}

const formatFecha = (fecha: string) => {
  return new Date(fecha).toLocaleDateString('es-AR')
}

const abrirModalProducto = (producto?: Producto) => {
  if (producto) {
    productoEditando.value = producto
    formProducto.value = {
      nombre: producto.nombre,
      precio: producto.precio,
      categoria: producto.categoria
    }
  } else {
    productoEditando.value = null
    formProducto.value = {
      nombre: '',
      precio: 0,
      categoria: ''
    }
  }
  mostrarModal.value = true
}

const cerrarModal = () => {
  mostrarModal.value = false
  productoEditando.value = null
}

const guardarProducto = async () => {
  if (productoEditando.value) {
    // Editar existente
    await supabase
      .from('productos')
      .update({
        nombre: formProducto.value.nombre,
        precio: formProducto.value.precio,
        categoria: formProducto.value.categoria,
        updated_at: new Date().toISOString()
      })
      .eq('id', productoEditando.value.id)
  } else {
    // Crear nuevo
    const codigo = String(productos.value.length + 1).padStart(3, '0')
    await supabase
      .from('productos')
      .insert({
        nombre: formProducto.value.nombre,
        precio: formProducto.value.precio,
        categoria: formProducto.value.categoria,
        codigo: codigo
      })
  }

  cerrarModal()
  cargarProductos()
}

const eliminarProducto = async (producto: Producto) => {
  if (confirm(`¿Eliminar "${producto.nombre}"?`)) {
    await supabase
      .from('productos')
      .delete()
      .eq('id', producto.id)
    
    cargarProductos()
  }
}

onMounted(() => {
  cargarProductos()
})
</script>