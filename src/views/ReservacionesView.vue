<template>
  <AppLayout titulo="Reservaciones">
    <!-- Info -->
    <div class="mb-6">
      <p class="text-gray-400">Lista de reservas pendientes de asignar mesa. Ordenadas por fecha más próxima.</p>
    </div>

    <!-- Lista de reservaciones -->
    <div class="bg-dark-700 rounded-xl overflow-hidden">
      <table class="w-full">
        <thead>
          <tr class="border-b border-dark-600">
            <th class="text-left text-gray-400 font-medium px-6 py-4">CLIENTE</th>
            <th class="text-left text-gray-400 font-medium px-6 py-4">FECHA</th>
            <th class="text-left text-gray-400 font-medium px-6 py-4">HORA</th>
            <th class="text-left text-gray-400 font-medium px-6 py-4">PERSONAS</th>
            <th class="text-left text-gray-400 font-medium px-6 py-4">TELÉFONO</th>
            <th class="text-left text-gray-400 font-medium px-6 py-4">ACCIONES</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="reserva in reservacionesPendientes"
            :key="reserva.id"
            class="border-b border-dark-600 hover:bg-dark-600 transition-colors"
          >
            <td class="px-6 py-4 text-white font-medium">{{ reserva.cliente_nombre }}</td>
            <td class="px-6 py-4 text-gray-300">{{ formatFecha(reserva.fecha) }}</td>
            <td class="px-6 py-4 text-gray-300">{{ reserva.hora }}</td>
            <td class="px-6 py-4 text-gray-300">{{ reserva.personas }}</td>
            <td class="px-6 py-4 text-gray-300">{{ reserva.telefono || '-' }}</td>
            <td class="px-6 py-4">
              <div class="flex items-center gap-2">
                <button
                  @click="abrirModalAsignar(reserva)"
                  class="px-3 py-2 bg-rime-500 text-white text-sm rounded-lg hover:bg-rime-600 transition-colors"
                >
                  Asignar Mesa
                </button>
                <button
                  @click="confirmarCancelar(reserva)"
                  class="px-3 py-2 bg-red-500/20 text-red-500 text-sm rounded-lg hover:bg-red-500/30 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="reservacionesPendientes.length === 0">
            <td colspan="6" class="px-6 py-12 text-center text-gray-500">
              No hay reservaciones pendientes
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal Asignar Mesa -->
    <div 
      v-if="mostrarModalAsignar" 
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    >
      <div class="bg-dark-700 rounded-xl p-6 w-full max-w-md">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-xl font-semibold text-white">Asignar Mesa</h3>
          <button @click="mostrarModalAsignar = false" class="text-gray-400 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <div class="bg-dark-600 rounded-lg p-4 mb-4">
          <p class="text-white font-medium">{{ reservaSeleccionada?.cliente_nombre }}</p>
          <p class="text-gray-400 text-sm">{{ formatFecha(reservaSeleccionada?.fecha) }} a las {{ reservaSeleccionada?.hora }}</p>
          <p class="text-gray-400 text-sm">{{ reservaSeleccionada?.personas }} personas</p>
        </div>

        <p class="text-gray-400 text-sm mb-3">Seleccionar mesa disponible:</p>

        <div class="grid grid-cols-4 gap-2 max-h-64 overflow-y-auto mb-4">
          <button
            v-for="mesa in mesasLibres"
            :key="mesa.id"
            @click="mesaSeleccionada = mesa"
            class="p-3 rounded-lg text-center transition-colors"
            :class="mesaSeleccionada?.id === mesa.id 
              ? 'bg-rime-500 text-white' 
              : 'bg-dark-600 text-gray-300 hover:bg-dark-500'"
          >
            <span class="font-bold">M{{ mesa.numero }}</span>
            <span class="text-xs block">{{ mesa.capacidad }} pers.</span>
          </button>
        </div>

        <div v-if="mesasLibres.length === 0" class="text-center py-4 text-gray-500">
          No hay mesas disponibles
        </div>

        <div class="flex gap-3">
          <button
            @click="mostrarModalAsignar = false"
            class="flex-1 py-3 bg-dark-600 text-gray-300 rounded-lg hover:bg-dark-500 transition-colors"
          >
            Cancelar
          </button>
          <button
            @click="asignarMesa"
            :disabled="!mesaSeleccionada"
            class="flex-1 py-3 bg-rime-500 text-white rounded-lg hover:bg-rime-600 transition-colors disabled:opacity-50"
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Confirmar Cancelación -->
    <div 
      v-if="mostrarModalCancelar" 
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    >
      <div class="bg-dark-700 rounded-xl p-6 w-full max-w-sm text-center">
        <div class="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 8v4M12 16h.01"/>
          </svg>
        </div>
        
        <h3 class="text-xl font-semibold text-white mb-2">¿Cancelar reserva?</h3>
        <p class="text-gray-400 mb-2">Reserva de <strong>{{ reservaSeleccionada?.cliente_nombre }}</strong></p>
        <p class="text-gray-500 text-sm mb-6">{{ formatFecha(reservaSeleccionada?.fecha) }} a las {{ reservaSeleccionada?.hora }}</p>

        <div class="flex gap-3">
          <button
            @click="mostrarModalCancelar = false"
            class="flex-1 py-3 bg-dark-600 text-gray-300 rounded-lg hover:bg-dark-500 transition-colors"
          >
            No, volver
          </button>
          <button
            @click="cancelarReserva"
            class="flex-1 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            Sí, cancelar
          </button>
        </div>
      </div>
    </div>

    <!-- Modal WhatsApp Cancelación -->
    <div 
      v-if="mostrarModalWhatsApp" 
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    >
      <div class="bg-dark-700 rounded-xl p-6 w-full max-w-md text-center">
        <div class="w-16 h-16 bg-rime-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-rime-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        
        <h3 class="text-xl font-semibold text-white mb-2">Reserva cancelada</h3>
        <p class="text-gray-400 mb-4">¿Deseas notificar al cliente por WhatsApp?</p>

        <div v-if="reservaCancelada?.telefono" class="mb-4">
          <a
            :href="linkWhatsAppCancelacion"
            target="_blank"
            class="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
            </svg>
            Enviar mensaje de cancelación
          </a>
        </div>

        <button
          @click="cerrarModalWhatsApp"
          class="w-full py-3 bg-dark-600 text-gray-300 rounded-lg hover:bg-dark-500 transition-colors"
        >
          Cerrar
        </button>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { supabase } from '../lib/supabase'
import AppLayout from '../components/AppLayout.vue'
import type { Mesa, Reservacion } from '../types'

const reservaciones = ref<Reservacion[]>([])
const mesas = ref<Mesa[]>([])
const mostrarModalAsignar = ref(false)
const mostrarModalCancelar = ref(false)
const mostrarModalWhatsApp = ref(false)
const reservaSeleccionada = ref<Reservacion | null>(null)
const reservaCancelada = ref<Reservacion | null>(null)
const mesaSeleccionada = ref<Mesa | null>(null)

const reservacionesPendientes = computed(() => {
  return reservaciones.value
    .filter(r => !r.mesa_asignada)
    .sort((a, b) => {
      const fechaA = new Date(`${a.fecha}T${a.hora}`)
      const fechaB = new Date(`${b.fecha}T${b.hora}`)
      return fechaA.getTime() - fechaB.getTime()
    })
})

const mesasLibres = computed(() => {
  return mesas.value.filter(m => m.estado === 'libre')
})

const linkWhatsAppCancelacion = computed(() => {
  if (!reservaCancelada.value?.telefono) return ''
  
  const telefono = reservaCancelada.value.telefono.replace(/\D/g, '')
  const mensaje = encodeURIComponent(
    `Hola ${reservaCancelada.value.cliente_nombre},\n\n` +
    `Lamentamos informarte que tu reserva ha sido cancelada.\n\n` +
    `Esperamos recibirte pronto.\n\n` +
    `Saludos,\nMarnos Pub`
  )
  
  return `https://wa.me/549${telefono}?text=${mensaje}`
})

const cargarReservaciones = async () => {
  const { data, error } = await supabase
    .from('reservaciones')
    .select('*')
    .order('fecha')
    .order('hora')

  if (data) {
    reservaciones.value = data
  }
  if (error) {
    console.error('Error cargando reservaciones:', error)
  }
}

const cargarMesas = async () => {
  const { data, error } = await supabase
    .from('mesas')
    .select('*')
    .order('numero')

  if (data) {
    mesas.value = data
  }
  if (error) {
    console.error('Error cargando mesas:', error)
  }
}

const formatFecha = (fecha: string) => {
  if (!fecha) return ''
  return new Date(fecha + 'T00:00:00').toLocaleDateString('es-AR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  })
}

const abrirModalAsignar = (reserva: Reservacion) => {
  reservaSeleccionada.value = reserva
  mesaSeleccionada.value = null
  mostrarModalAsignar.value = true
}

const confirmarCancelar = (reserva: Reservacion) => {
  reservaSeleccionada.value = reserva
  mostrarModalCancelar.value = true
}

const asignarMesa = async () => {
  if (!reservaSeleccionada.value || !mesaSeleccionada.value) return

  await supabase
    .from('reservaciones')
    .update({ 
      mesa_id: mesaSeleccionada.value.id,
      mesa_asignada: true,
      asignada_at: new Date().toISOString()
    })
    .eq('id', reservaSeleccionada.value.id)

  await supabase
    .from('mesas')
    .update({ estado: 'reservada' })
    .eq('id', mesaSeleccionada.value.id)

  mostrarModalAsignar.value = false
  reservaSeleccionada.value = null
  mesaSeleccionada.value = null
  
  cargarReservaciones()
  cargarMesas()
}

const cancelarReserva = async () => {
  if (!reservaSeleccionada.value) return

  reservaCancelada.value = { ...reservaSeleccionada.value }

  await supabase
    .from('reservaciones')
    .delete()
    .eq('id', reservaSeleccionada.value.id)

  mostrarModalCancelar.value = false
  reservaSeleccionada.value = null
  
  if (reservaCancelada.value.telefono) {
    mostrarModalWhatsApp.value = true
  }
  
  cargarReservaciones()
}

const cerrarModalWhatsApp = () => {
  mostrarModalWhatsApp.value = false
  reservaCancelada.value = null
}

onMounted(() => {
  cargarReservaciones()
  cargarMesas()
})
</script>