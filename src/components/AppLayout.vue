<template>
  <div class="min-h-screen bg-dark-800 flex">
    <!-- Sidebar -->
    <aside class="w-56 bg-dark-800 p-4 flex flex-col">
      <!-- Logo -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-white">
          RI<span class="text-rime-500">M</span>E
        </h1>
      </div>

      <!-- Navegación -->
      <nav class="flex flex-col gap-2">
        <router-link
          to="/mesas"
          class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors"
          :class="isActive('/mesas') ? 'bg-rime-500 text-white' : 'text-gray-400 hover:bg-dark-700'"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="7" height="7" rx="1"/>
            <rect x="14" y="3" width="7" height="7" rx="1"/>
            <rect x="3" y="14" width="7" height="7" rx="1"/>
            <rect x="14" y="14" width="7" height="7" rx="1"/>
          </svg>
          Mesas
        </router-link>

        <router-link
          to="/menu"
          class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors"
          :class="isActive('/menu') ? 'bg-rime-500 text-white' : 'text-gray-400 hover:bg-dark-700'"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 6h18M3 12h18M3 18h18"/>
          </svg>
          Menú
        </router-link>

        <router-link
          to="/reservaciones"
          class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors"
          :class="isActive('/reservaciones') ? 'bg-rime-500 text-white' : 'text-gray-400 hover:bg-dark-700'"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          Reservaciones
        </router-link>
      </nav>
    </aside>

    <!-- Contenido principal -->
    <main class="flex-1 flex flex-col">
      <!-- Header -->
      <header class="h-16 bg-dark-800 border-b border-dark-700 flex items-center justify-between px-6">
        <h2 class="text-xl font-semibold text-white">{{ titulo }}</h2>
        
        <div class="flex items-center gap-3">
          <span class="text-gray-400 text-sm">{{ authStore.usuario?.nombre }}</span>
          <div class="w-10 h-10 rounded-full bg-rime-500 flex items-center justify-center text-white font-semibold">
            {{ iniciales }}
          </div>
          <button 
            @click="handleLogout"
            class="text-gray-400 hover:text-white ml-2"
            title="Cerrar sesión"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
      </header>

      <!-- Contenido -->
      <div class="flex-1 p-6 overflow-auto">
        <slot />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

defineProps<{
  titulo: string
}>()

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const iniciales = computed(() => {
  const nombre = authStore.usuario?.nombre || ''
  return nombre.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
})

const isActive = (path: string) => {
  return route.path.startsWith(path)
}

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}
</script>