<template>
  <AppLayout titulo="Gestión de Mesas">
    <!-- Barra de búsqueda y filtros -->
    <div class="flex flex-col sm:flex-row gap-4 mb-6">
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
          placeholder="Buscar por mesa..."
          class="w-full bg-dark-700 border border-dark-600 text-white pl-12 pr-4 py-3 rounded-lg focus:ring-2 focus:ring-rime-500 focus:border-transparent placeholder-gray-500"
        />
      </div>

      <!-- Filtros -->
      <div class="flex gap-2">
        <button
          v-for="filtro in filtros"
          :key="filtro.valor"
          @click="filtroActivo = filtro.valor"
          class="px-4 py-2 rounded-lg font-medium transition-colors"
          :class="filtroActivo === filtro.valor 
            ? 'bg-rime-500 text-white' 
            : 'bg-dark-700 text-gray-400 hover:bg-dark-600'"
        >
          {{ filtro.label }}
        </button>
      </div>
    </div>

    <!-- Grid de mesas -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-6">
      <div
        v-for="mesa in mesasPaginadas"
        :key="mesa.id"
        class="bg-dark-700 rounded-xl p-4 cursor-pointer transition-all hover:ring-2 hover:ring-rime-500"
        :class="getBorderClass(mesa.estado)"
        @click="mesa.estado === 'ocupada' ? abrirMesa(mesa) : null"
      >
        <!-- Header de la tarjeta -->
        <div class="flex items-start justify-between mb-2">
          <span class="text-2xl font-bold text-white">M{{ mesa.numero }}</span>
          <span class="text-xs text-gray-400">
            {{ getInfoEstado(mesa) }}
          </span>
        </div>

        <!-- Capacidad -->
        <p class="text-sm text-gray-400 mb-2">Capacidad: {{ mesa.capacidad }}</p>

        <!-- Estado -->
        <div class="flex items-center gap-2 mb-3">
          <span 
            class="w-2 h-2 rounded-full"
            :class="getColorEstado(mesa.estado)"
          ></span>
          <span 
            class="text-sm font-medium uppercase"
            :class="getTextColorEstado(mesa.estado)"
          >
            {{ mesa.estado }}
          </span>
        </div>

        <!-- Monto o botón según estado -->
        <div v-if="mesa.estado === 'ocupada'" class="flex items-center justify-between">
          <span class="text-xl font-bold text-white">${{ formatMonto(getPedidoMesa(mesa.id)?.total || 0) }}</span>
          <button class="w-8 h-8 rounded-full bg-dark-600 flex items-center justify-center text-gray-400 hover:bg-dark-500">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <path d="M12 8v8M8 12h8"/>
            </svg>
          </button>
        </div>

        <button 
          v-else-if="mesa.estado === 'libre'"
          @click.stop="abrirOrden(mesa)"
          class="w-full py-2 bg-transparent border border-rime-500 text-rime-500 rounded-lg hover:bg-rime-500 hover:text-white transition-colors"
        >
          Abrir Orden
        </button>

        <!-- Botones para mesa reservada -->
        <div v-else-if="mesa.estado === 'reservada'" class="flex gap-2">
          <button 
            @click.stop="verInfoReserva(mesa)"
            class="flex-1 py-2 bg-dark-600 text-gray-300 rounded-lg hover:bg-dark-500 transition-colors text-sm"
          >
            Ver Info
          </button>
          <button 
            @click.stop="abrirMesaReservada(mesa)"
            class="flex-1 py-2 bg-rime-500 text-white rounded-lg hover:bg-rime-600 transition-colors text-sm"
          >
            Abrir Orden
          </button>
        </div>
      </div>
    </div>

    <!-- Footer con paginación -->
    <div class="flex items-center justify-between text-sm text-gray-400">
      <span>Mostrando {{ mesasPaginadas.length }} de {{ mesasFiltradas.length }} mesas</span>
      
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
        
        <template v-for="pagina in totalPaginas" :key="pagina">
          <button 
            @click="paginaActual = pagina"
            class="w-8 h-8 rounded-lg flex items-center justify-center"
            :class="paginaActual === pagina ? 'bg-rime-500 text-white' : 'bg-dark-700 hover:bg-dark-600'"
          >
            {{ pagina }}
          </button>
        </template>
        
        <button 
          @click="paginaActual++"
          :disabled="paginaActual >= totalPaginas"
          class="w-8 h-8 rounded-lg bg-dark-700 flex items-center justify-center hover:bg-dark-600 disabled:opacity-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="m9 18 6-6-6-6"/>
          </svg>
        </button>
      </div>

      <span>Página {{ paginaActual }} de {{ totalPaginas }}</span>
    </div>

    <!-- Botones flotantes -->
    <div class="fixed bottom-6 right-6 flex flex-col gap-3">
      <button 
        @click="mostrarModalMesa = true"
        class="bg-dark-700 text-white px-4 py-3 rounded-full flex items-center gap-2 shadow-lg hover:bg-dark-600 transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <path d="M12 8v8M8 12h8"/>
        </svg>
        Añadir Mesa
      </button>
      <button 
        @click="mostrarModalReserva = true"
        class="bg-rime-500 text-white px-4 py-3 rounded-full flex items-center gap-2 shadow-lg hover:bg-rime-600 transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <path d="M12 8v8M8 12h8"/>
        </svg>
        Añadir Reservación
      </button>
    </div>

    <!-- Modal Nueva Reserva -->
    <div 
      v-if="mostrarModalReserva" 
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      @click.self="cerrarModalReserva"
    >
      <div class="bg-dark-700 rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-2">
          <h3 class="text-xl font-semibold text-white">Nueva Reserva</h3>
          <button @click="cerrarModalReserva" class="text-gray-400 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <p class="text-gray-400 text-sm mb-6">Complete los detalles de la reserva. La mesa se asignará desde la sección Reservaciones.</p>

        <form @submit.prevent="crearReserva" class="space-y-4">
          <!-- Nombre del cliente -->
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Nombre del Cliente *</label>
            <input
              v-model="formReserva.cliente_nombre"
              type="text"
              placeholder="Ej: Juan Pérez"
              class="w-full bg-dark-600 border border-dark-500 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-rime-500 focus:border-transparent placeholder-gray-500"
              required
            />
          </div>

          <!-- Teléfono y Email -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Teléfono (WhatsApp)</label>
              <input
                v-model="formReserva.telefono"
                type="tel"
                placeholder="Ej: 3515551234"
                class="w-full bg-dark-600 border border-dark-500 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-rime-500 focus:border-transparent placeholder-gray-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Email</label>
              <input
                v-model="formReserva.email"
                type="email"
                placeholder="cliente@email.com"
                class="w-full bg-dark-600 border border-dark-500 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-rime-500 focus:border-transparent placeholder-gray-500"
              />
            </div>
          </div>

          <!-- Fecha y Hora -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Fecha *</label>
              <input
                v-model="formReserva.fecha"
                type="date"
                class="w-full bg-dark-600 border border-dark-500 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-rime-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Hora *</label>
              <div class="relative">
                <input
                  v-model="formReserva.hora"
                  type="text"
                  placeholder="00:00"
                  maxlength="5"
                  @input="formatearHora"
                  class="w-full bg-dark-600 border border-dark-500 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-rime-500 focus:border-transparent placeholder-gray-500"
                  required
                />
                <span class="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="12 6 12 12 16 14"/>
                  </svg>
                </span>
              </div>
            </div>
          </div>

          <!-- Número de personas y Tolerancia -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Número de Personas *</label>
              <input
                v-model.number="formReserva.personas"
                type="number"
                min="1"
                placeholder="Ej: 4"
                class="w-full bg-dark-600 border border-dark-500 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-rime-500 focus:border-transparent placeholder-gray-500"
                required
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Tolerancia (opcional)</label>
              <select
                v-model="formReserva.tolerancia_min"
                class="w-full bg-dark-600 border border-dark-500 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-rime-500 focus:border-transparent"
              >
                <option value="">Sin tolerancia</option>
                <option value="5">5 minutos</option>
                <option value="10">10 minutos</option>
                <option value="15">15 minutos</option>
                <option value="20">20 minutos</option>
                <option value="30">30 minutos</option>
              </select>
            </div>
          </div>

          <!-- Botones -->
          <div class="flex gap-4 pt-4">
            <button
              type="button"
              @click="cerrarModalReserva"
              class="flex-1 py-3 bg-dark-600 text-gray-300 rounded-lg hover:bg-dark-500 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              class="flex-1 py-3 bg-rime-500 text-white rounded-lg hover:bg-rime-600 transition-colors"
            >
              Confirmar Reserva
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Reserva Creada -->
    <div 
      v-if="mostrarModalExito" 
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    >
      <div class="bg-dark-700 rounded-xl p-6 w-full max-w-md text-center">
        <div class="w-16 h-16 bg-rime-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-rime-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        
        <h3 class="text-xl font-semibold text-white mb-2">Reserva creada!</h3>
        <p class="text-gray-400 mb-4">Reserva para {{ reservaCreada?.cliente_nombre }}</p>
        
        <div class="bg-dark-600 rounded-lg p-4 mb-4 text-left">
          <p class="text-gray-300 text-sm"><strong>Fecha:</strong> {{ formatFechaLarga(reservaCreada?.fecha) }}</p>
          <p class="text-gray-300 text-sm"><strong>Hora:</strong> {{ reservaCreada?.hora }}</p>
          <p class="text-gray-300 text-sm"><strong>Personas:</strong> {{ reservaCreada?.personas }}</p>
          <p v-if="reservaCreada?.tolerancia_min" class="text-gray-300 text-sm"><strong>Tolerancia:</strong> {{ reservaCreada?.tolerancia_min }} minutos</p>
        </div>

        <p class="text-gray-500 text-sm mb-4">Asigna la mesa desde la seccion Reservaciones</p>

        <!-- Botón WhatsApp -->
        <div v-if="reservaCreada?.telefono" class="mb-4">
          <a
            :href="linkWhatsApp"
            target="_blank"
            class="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
            </svg>
            Enviar confirmacion por WhatsApp
          </a>
        </div>

        <button
          @click="cerrarModalExito"
          class="w-full py-3 bg-rime-500 text-white rounded-lg hover:bg-rime-600 transition-colors"
        >
          Cerrar
        </button>
      </div>
    </div>

   <!-- Modal Ver Info Reserva -->
    <div 
      v-if="mostrarModalInfo" 
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      @click.self="mostrarModalInfo = false"
    >
      <div class="bg-dark-700 rounded-xl p-6 w-full max-w-sm">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-xl font-semibold text-white">Info de Reserva</h3>
          <button @click="mostrarModalInfo = false" class="text-gray-400 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <div class="bg-dark-600 rounded-lg p-4 mb-4">
          <div class="flex items-center gap-3 mb-3">
            <div class="w-12 h-12 bg-rime-500/20 rounded-full flex items-center justify-center">
              <span class="text-rime-500 font-bold text-lg">{{ infoReserva?.cliente_nombre?.charAt(0) }}</span>
            </div>
            <div>
              <p class="text-white font-medium">{{ infoReserva?.cliente_nombre }}</p>
              <p class="text-gray-400 text-sm">{{ infoReserva?.personas }} personas</p>
            </div>
          </div>
          
          <div class="space-y-2 text-sm">
            <div class="flex justify-between">
              <span class="text-gray-400">Fecha:</span>
              <span class="text-white">{{ formatFechaLarga(infoReserva?.fecha) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">Hora:</span>
              <span class="text-white">{{ infoReserva?.hora }}</span>
            </div>
            <div v-if="infoReserva?.tolerancia_min" class="flex justify-between">
              <span class="text-gray-400">Tolerancia:</span>
              <span class="text-white">{{ infoReserva?.tolerancia_min }} min</span>
            </div>
            <div v-if="infoReserva?.telefono" class="flex justify-between">
              <span class="text-gray-400">Telefono:</span>
              <span class="text-white">{{ infoReserva?.telefono }}</span>
            </div>
          </div>
        </div>

        <div class="flex gap-2">
          <button
            @click="mostrarModalInfo = false"
            class="flex-1 py-3 bg-dark-600 text-gray-300 rounded-lg hover:bg-dark-500 transition-colors"
          >
            Cerrar
          </button>
          <button
            @click="cancelarReservaDesdeInfo"
            class="flex-1 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            Cancelar Reserva
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Confirmar Cancelacion desde Info -->
    <div 
      v-if="mostrarConfirmarCancelacion" 
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    >
      <div class="bg-dark-700 rounded-xl p-6 w-full max-w-sm text-center">
        <div class="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 8v4M12 16h.01"/>
          </svg>
        </div>
        
        <h3 class="text-xl font-semibold text-white mb-2">Cancelar reserva?</h3>
        <p class="text-gray-400 mb-2">Reserva de <strong class="text-white">{{ infoReserva?.cliente_nombre }}</strong></p>
        <p class="text-gray-500 text-sm mb-6">La mesa volvera a estar libre</p>

        <div class="flex gap-3">
          <button
            @click="mostrarConfirmarCancelacion = false"
            class="flex-1 py-3 bg-dark-600 text-gray-300 rounded-lg hover:bg-dark-500 transition-colors"
          >
            No, volver
          </button>
          <button
            @click="confirmarCancelacionReserva"
            class="flex-1 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            Si, cancelar
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Nueva Mesa -->
    <div 
      v-if="mostrarModalMesa" 
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      @click.self="mostrarModalMesa = false"
    >
      <div class="bg-dark-700 rounded-xl p-6 w-full max-w-sm">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-xl font-semibold text-white">Nueva Mesa</h3>
          <button @click="mostrarModalMesa = false" class="text-gray-400 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <form @submit.prevent="crearMesa" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Numero de Mesa</label>
            <input
              v-model.number="formMesa.numero"
              type="number"
              min="1"
              placeholder="Ej: 21"
              class="w-full bg-dark-600 border border-dark-500 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-rime-500 focus:border-transparent placeholder-gray-500"
              required
            />
            <p v-if="errorNuevaMesa" class="text-red-500 text-xs mt-1">{{ errorNuevaMesa }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Capacidad (personas)</label>
            <input
              v-model.number="formMesa.capacidad"
              type="number"
              min="1"
              placeholder="Ej: 4"
              class="w-full bg-dark-600 border border-dark-500 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-rime-500 focus:border-transparent placeholder-gray-500"
              required
            />
          </div>

          <div class="flex gap-4 pt-2">
            <button
              type="button"
              @click="mostrarModalMesa = false"
              class="flex-1 py-3 bg-dark-600 text-gray-300 rounded-lg hover:bg-dark-500 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              class="flex-1 py-3 bg-rime-500 text-white rounded-lg hover:bg-rime-600 transition-colors"
            >
              Crear Mesa
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Alerta Tolerancia Vencida -->
    <div 
      v-if="mostrarAlertaTolerancia" 
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    >
      <div class="bg-dark-700 rounded-xl p-6 w-full max-w-sm text-center">
        <div class="w-16 h-16 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-yellow-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
        </div>
        
        <h3 class="text-xl font-semibold text-white mb-2">Tolerancia vencida</h3>
        <p class="text-gray-400 mb-2">La reserva de <strong class="text-white">{{ reservaVencida?.cliente_nombre }}</strong> en la <strong class="text-white">Mesa {{ mesaVencida?.numero }}</strong> ha excedido su tiempo de tolerancia.</p>
        <p class="text-gray-500 text-sm mb-6">Reserva: {{ reservaVencida?.hora }} + {{ reservaVencida?.tolerancia_min }} min</p>

        <div class="flex flex-col gap-2">
          <button
            @click="ampliarTolerancia"
            class="w-full py-3 bg-rime-500 text-white rounded-lg hover:bg-rime-600 transition-colors"
          >
            Ampliar 15 minutos mas
          </button>
          <button
            @click="liberarMesaVencida"
            class="w-full py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            Liberar mesa
          </button>
        </div>
      </div>
    </div>

    <!-- Modal WhatsApp Cancelacion por Tolerancia -->
    <div 
      v-if="mostrarModalWhatsAppCancelacion" 
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    >
      <div class="bg-dark-700 rounded-xl p-6 w-full max-w-md text-center">
        <div class="w-16 h-16 bg-rime-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-rime-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        
        <h3 class="text-xl font-semibold text-white mb-2">Mesa liberada</h3>
        <p class="text-gray-400 mb-4">Deseas notificar al cliente por WhatsApp?</p>

        <div v-if="reservaCancelada?.telefono" class="mb-4">
          <a
            :href="linkWhatsAppCancelacion"
            target="_blank"
            class="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
            </svg>
            Enviar mensaje de cancelacion
          </a>
        </div>

        <button
          @click="cerrarModalWhatsAppCancelacion"
          class="w-full py-3 bg-dark-600 text-gray-300 rounded-lg hover:bg-dark-500 transition-colors"
        >
          Cerrar
        </button>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'
import AppLayout from '../components/AppLayout.vue'
import type { Mesa, Pedido, Reservacion } from '../types'

const router = useRouter()
const mesas = ref<Mesa[]>([])
const pedidos = ref<Pedido[]>([])
const reservaciones = ref<Reservacion[]>([])
const busqueda = ref('')
const filtroActivo = ref('todas')
const paginaActual = ref(1)
const itemsPorPagina = 15

const mostrarModalReserva = ref(false)
const mostrarModalExito = ref(false)
const mostrarModalMesa = ref(false)
const mostrarModalInfo = ref(false)
const mostrarAlertaTolerancia = ref(false)
const mostrarModalWhatsAppCancelacion = ref(false)
const mostrarConfirmarCancelacion = ref(false)

const errorNuevaMesa = ref('')
const reservaCreada = ref<any>(null)
const infoReserva = ref<Reservacion | null>(null)
const reservaVencida = ref<Reservacion | null>(null)
const mesaVencida = ref<Mesa | null>(null)
const reservaCancelada = ref<Reservacion | null>(null)

let intervaloTolerancia: number | null = null

const formReserva = ref({
  cliente_nombre: '',
  telefono: '',
  email: '',
  fecha: '',
  hora: '',
  personas: null as number | null,
  tolerancia_min: ''
})

const formMesa = ref({
  numero: null as number | null,
  capacidad: 4
})

const filtros = [
  { label: 'Todas', valor: 'todas' },
  { label: 'Libres', valor: 'libre' },
  { label: 'Ocupadas', valor: 'ocupada' },
  { label: 'Reservadas', valor: 'reservada' },
]

const mesasFiltradas = computed(() => {
  let resultado = mesas.value

  if (filtroActivo.value !== 'todas') {
    resultado = resultado.filter(m => m.estado === filtroActivo.value)
  }

  if (busqueda.value) {
    const search = busqueda.value.toLowerCase()
    resultado = resultado.filter(m => 
      `m${m.numero}`.toLowerCase().includes(search) ||
      m.numero.toString().includes(search)
    )
  }

  return resultado
})

const totalPaginas = computed(() => {
  return Math.ceil(mesasFiltradas.value.length / itemsPorPagina) || 1
})

const mesasPaginadas = computed(() => {
  const inicio = (paginaActual.value - 1) * itemsPorPagina
  return mesasFiltradas.value.slice(inicio, inicio + itemsPorPagina)
})

const linkWhatsApp = computed(() => {
  if (!reservaCreada.value?.telefono) return ''
  
  const telefono = reservaCreada.value.telefono.replace(/\D/g, '')
  const fecha = formatFechaLarga(reservaCreada.value.fecha)
  const hora = reservaCreada.value.hora
  const tolerancia = reservaCreada.value.tolerancia_min 
    ? `\n- Tolerancia: ${reservaCreada.value.tolerancia_min} minutos` 
    : ''
  
  const mensaje = encodeURIComponent(
    `Hola ${reservaCreada.value.cliente_nombre}!\n\n` +
    `Tu reserva en Marnos Pub esta confirmada:\n\n` +
    `- Fecha: ${fecha}\n` +
    `- Hora: ${hora}\n` +
    `- Personas: ${reservaCreada.value.personas}${tolerancia}\n\n` +
    `Te esperamos!`
  )
  
  return `https://wa.me/549${telefono}?text=${mensaje}`
})

const linkWhatsAppCancelacion = computed(() => {
  if (!reservaCancelada.value?.telefono) return ''
  
  const telefono = reservaCancelada.value.telefono.replace(/\D/g, '')
  const mensaje = encodeURIComponent(
    `Hola ${reservaCancelada.value.cliente_nombre},\n\n` +
    `Lamentamos informarte que tu reserva ha sido cancelada por exceder el tiempo de tolerancia.\n\n` +
    `Esperamos recibirte pronto.\n\n` +
    `Saludos,\nMarnos Pub`
  )
  
  return `https://wa.me/549${telefono}?text=${mensaje}`
})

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

const cargarPedidos = async () => {
  const { data } = await supabase
    .from('pedidos')
    .select('*')
    .eq('estado', 'abierto')

  if (data) {
    pedidos.value = data
  }
}

const cargarReservaciones = async () => {
  const { data } = await supabase
    .from('reservaciones')
    .select('*')
    .eq('mesa_asignada', true)

  if (data) {
    reservaciones.value = data
  }
}

const getPedidoMesa = (mesaId: string) => {
  return pedidos.value.find(p => p.mesa_id === mesaId)
}

const getReservaMesa = (mesaId: string) => {
  return reservaciones.value.find(r => r.mesa_id === mesaId)
}

const getInfoEstado = (mesa: Mesa) => {
  if (mesa.estado === 'ocupada') {
    const pedido = getPedidoMesa(mesa.id)
    if (pedido) {
      const minutos = Math.floor((Date.now() - new Date(pedido.abierto_at).getTime()) / 60000)
      return `${minutos} min`
    }
  }
  if (mesa.estado === 'reservada') {
    const reserva = getReservaMesa(mesa.id)
    if (reserva) {
      return reserva.hora.slice(0, 5)
    }
  }
  return 'disponible'
}

const getBorderClass = (estado: string) => {
  switch (estado) {
    case 'libre': return 'border-l-4 border-l-green-500'
    case 'ocupada': return 'border-l-4 border-l-red-500'
    case 'reservada': return 'border-l-4 border-l-yellow-500'
    default: return ''
  }
}

const getColorEstado = (estado: string) => {
  switch (estado) {
    case 'libre': return 'bg-green-500'
    case 'ocupada': return 'bg-red-500'
    case 'reservada': return 'bg-yellow-500'
    default: return 'bg-gray-500'
  }
}

const getTextColorEstado = (estado: string) => {
  switch (estado) {
    case 'libre': return 'text-green-500'
    case 'ocupada': return 'text-red-500'
    case 'reservada': return 'text-yellow-500'
    default: return 'text-gray-500'
  }
}

const formatMonto = (monto: number) => {
  return monto.toLocaleString('es-AR')
}

const formatFechaLarga = (fecha: string) => {
  if (!fecha) return ''
  return new Date(fecha + 'T00:00:00').toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

const formatearHora = (e: Event) => {
  const input = e.target as HTMLInputElement
  let valor = input.value.replace(/\D/g, '')
  
  if (valor.length >= 2) {
    let horas = parseInt(valor.slice(0, 2))
    if (horas > 23) horas = 23
    valor = horas.toString().padStart(2, '0') + ':' + valor.slice(2, 4)
  }
  
  if (valor.length > 5) {
    valor = valor.slice(0, 5)
  }
  
  if (valor.length === 5) {
    let minutos = parseInt(valor.slice(3, 5))
    if (minutos > 59) minutos = 59
    valor = valor.slice(0, 3) + minutos.toString().padStart(2, '0')
  }
  
  formReserva.value.hora = valor
}

const verificarTolerancias = () => {
  const ahora = new Date()
  const hoy = ahora.toISOString().split('T')[0]
  
  for (const mesa of mesas.value.filter(m => m.estado === 'reservada')) {
    const reserva = getReservaMesa(mesa.id)
    if (!reserva || !reserva.tolerancia_min) continue
    if (reserva.fecha !== hoy) continue
    
    const [horas, minutos] = reserva.hora.split(':').map(Number)
    const fechaReserva = new Date()
    fechaReserva.setHours(horas, minutos, 0, 0)
    
    const fechaLimite = new Date(fechaReserva.getTime() + reserva.tolerancia_min * 60000)
    
    if (ahora > fechaLimite && !mostrarAlertaTolerancia.value) {
      reservaVencida.value = reserva
      mesaVencida.value = mesa
      mostrarAlertaTolerancia.value = true
      break
    }
  }
}

const ampliarTolerancia = async () => {
  if (!reservaVencida.value) return
  
  const nuevaTolerancia = (reservaVencida.value.tolerancia_min || 0) + 15
  
  await supabase
    .from('reservaciones')
    .update({ tolerancia_min: nuevaTolerancia })
    .eq('id', reservaVencida.value.id)
  
  mostrarAlertaTolerancia.value = false
  reservaVencida.value = null
  mesaVencida.value = null
  
  cargarReservaciones()
}

const liberarMesaVencida = async () => {
  if (!mesaVencida.value || !reservaVencida.value) return
  
  await supabase
    .from('mesas')
    .update({ estado: 'libre' })
    .eq('id', mesaVencida.value.id)
  
  await supabase
    .from('reservaciones')
    .delete()
    .eq('id', reservaVencida.value.id)
  
  mostrarAlertaTolerancia.value = false
  
  if (reservaVencida.value.telefono) {
    reservaCancelada.value = { ...reservaVencida.value }
    mostrarModalWhatsAppCancelacion.value = true
  }
  
  reservaVencida.value = null
  mesaVencida.value = null
  
  cargarMesas()
  cargarReservaciones()
}

const cerrarModalWhatsAppCancelacion = () => {
  mostrarModalWhatsAppCancelacion.value = false
  reservaCancelada.value = null
}

const abrirMesa = (mesa: Mesa) => {
  router.push(`/mesa/${mesa.id}`)
}

const abrirOrden = async (mesa: Mesa) => {
  await supabase
    .from('mesas')
    .update({ estado: 'ocupada' })
    .eq('id', mesa.id)
  
  router.push(`/mesa/${mesa.id}`)
}

const abrirMesaReservada = async (mesa: Mesa) => {
  await supabase
    .from('mesas')
    .update({ estado: 'ocupada' })
    .eq('id', mesa.id)
  
  router.push(`/mesa/${mesa.id}`)
}

const verInfoReserva = (mesa: Mesa) => {
  const reserva = getReservaMesa(mesa.id)
  if (reserva) {
    infoReserva.value = reserva
    mostrarModalInfo.value = true
  }
}

const cerrarModalReserva = () => {
  mostrarModalReserva.value = false
  formReserva.value = {
    cliente_nombre: '',
    telefono: '',
    email: '',
    fecha: '',
    hora: '',
    personas: null,
    tolerancia_min: ''
  }
}

const cerrarModalExito = () => {
  mostrarModalExito.value = false
  reservaCreada.value = null
}

const crearReserva = async () => {
  const { error: reservaError } = await supabase
    .from('reservaciones')
    .insert({
      cliente_nombre: formReserva.value.cliente_nombre,
      personas: formReserva.value.personas,
      fecha: formReserva.value.fecha,
      hora: formReserva.value.hora,
      tolerancia_min: formReserva.value.tolerancia_min ? parseInt(formReserva.value.tolerancia_min) : null,
      email: formReserva.value.email || null,
      telefono: formReserva.value.telefono || null,
      mesa_asignada: false
    })

  if (reservaError) {
    console.error('Error creando reserva:', reservaError)
    return
  }

  reservaCreada.value = { ...formReserva.value }

  cerrarModalReserva()
  mostrarModalExito.value = true
}

const crearMesa = async () => {
  errorNuevaMesa.value = ''
  
  const existe = mesas.value.find(m => m.numero === formMesa.value.numero)
  if (existe) {
    errorNuevaMesa.value = 'Ya existe una mesa con ese numero'
    return
  }

  const { error } = await supabase
    .from('mesas')
    .insert({
      numero: formMesa.value.numero,
      capacidad: formMesa.value.capacidad,
      estado: 'libre'
    })

  if (error) {
    console.error('Error creando mesa:', error)
    return
  }

  mostrarModalMesa.value = false
  formMesa.value = { numero: null, capacidad: 4 }
  cargarMesas()
}

const cancelarReservaDesdeInfo = () => {
  mostrarModalInfo.value = false
  mostrarConfirmarCancelacion.value = true
}

const confirmarCancelacionReserva = async () => {
  if (!infoReserva.value) return
  
  // Buscar la mesa de esta reserva
  const mesa = mesas.value.find(m => m.id === infoReserva.value?.mesa_id)
  
  // Liberar la mesa
  if (mesa) {
    await supabase
      .from('mesas')
      .update({ estado: 'libre' })
      .eq('id', mesa.id)
  }
  
  // Guardar para WhatsApp
  if (infoReserva.value.telefono) {
    reservaCancelada.value = { ...infoReserva.value }
  }
  
  // Eliminar reserva
  await supabase
    .from('reservaciones')
    .delete()
    .eq('id', infoReserva.value.id)
  
  mostrarConfirmarCancelacion.value = false
  infoReserva.value = null
  
  // Mostrar opcion de WhatsApp si tiene telefono
  if (reservaCancelada.value?.telefono) {
    mostrarModalWhatsAppCancelacion.value = true
  }
  
  cargarMesas()
  cargarReservaciones()
}

onMounted(() => {
  cargarMesas()
  cargarPedidos()
  cargarReservaciones()
  
  // Verificar tolerancias cada 30 segundos
  intervaloTolerancia = window.setInterval(() => {
    verificarTolerancias()
  }, 30000)
  
  // Verificar al cargar (con delay para que carguen los datos)
  setTimeout(verificarTolerancias, 2000)
})

onUnmounted(() => {
  if (intervaloTolerancia) {
    clearInterval(intervaloTolerancia)
  }
})
</script>