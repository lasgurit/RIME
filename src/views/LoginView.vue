<template>
  <div class="min-h-screen flex">
    <!-- Panel izquierdo - Formulario -->
    <div class="w-full lg:w-1/2 bg-dark-900 flex flex-col justify-center px-8 lg:px-20">
      <div class="max-w-md mx-auto w-full">
        <!-- Logo -->
        <div class="mb-8">
          <h1 class="text-5xl font-bold text-white">
            RI<span class="text-rime-500">M</span>E
          </h1>
          <p class="text-gray-400 mt-2 text-lg">SISTEMA DE GESTIÓN DE MESAS</p>
        </div>

        <!-- Formulario -->
        <form @submit.prevent="handleLogin" class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              USUARIO / EMAIL
            </label>
            <div class="relative">
              <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
              </span>
              <input
                v-model="nombre"
                type="text"
                class="w-full bg-dark-700 border border-dark-600 text-white pl-12 pr-4 py-4 rounded-lg focus:ring-2 focus:ring-rime-500 focus:border-transparent placeholder-gray-500"
                placeholder="Nombre de usuario"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              CONTRASEÑA
            </label>
            <div class="relative">
              <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </span>
              <input
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                class="w-full bg-dark-700 border border-dark-600 text-white pl-12 pr-12 py-4 rounded-lg focus:ring-2 focus:ring-rime-500 focus:border-transparent placeholder-gray-500"
                placeholder="••••••••"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
              >
                <svg v-if="!showPassword" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              </button>
            </div>
          </div>

          <!-- Mensaje de error -->
          <div v-if="authStore.error" class="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded-lg text-sm">
            {{ authStore.error }}
          </div>

          <button
            type="submit"
            :disabled="authStore.cargando"
            class="w-full bg-gradient-to-r from-rime-600 to-rime-400 text-white py-4 rounded-lg font-semibold hover:from-rime-700 hover:to-rime-500 transition-all disabled:opacity-50"
          >
            {{ authStore.cargando ? 'Ingresando...' : 'Iniciar Sesión' }}
          </button>
        </form>

        <p class="text-center mt-6 text-gray-500">
          ¿Necesitas una cuenta? 
          <a href="#" class="text-white hover:text-rime-400">Contactar a soporte</a>
        </p>

        <!-- Footer -->
        <p class="text-center mt-12 text-gray-600 text-sm">
          © 2026 GURIT GESTIÓN
        </p>
      </div>
    </div>

    <!-- Panel derecho - Imagen -->
    <div 
      class="hidden lg:block lg:w-1/2 bg-cover bg-center"
      style="background-image: url('https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=1974&auto=format&fit=crop')"
    >
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const nombre = ref('')
const password = ref('')
const showPassword = ref(false)

const handleLogin = async () => {
  const exito = await authStore.login(nombre.value, password.value)
  if (exito) {
    router.push('/mesas')
  }
}
</script>