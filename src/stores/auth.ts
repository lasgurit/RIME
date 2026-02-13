import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '../lib/supabase'
import type { Usuario } from '../types'

export const useAuthStore = defineStore('auth', () => {
  const usuario = ref<Usuario | null>(null)
  const cargando = ref(false)
  const error = ref<string | null>(null)

  const login = async (nombre: string, password: string): Promise<boolean> => {
    cargando.value = true
    error.value = null

    try {
      const { data, error: dbError } = await supabase
        .from('usuarios')
        .select('*')
        .eq('nombre', nombre)
        .eq('pin_hash', password)
        .eq('activo', true)
        .single()

      if (dbError || !data) {
        error.value = 'Usuario o contraseña incorrectos'
        return false
      }

      usuario.value = data
      // Guardar en localStorage para persistir sesión
      localStorage.setItem('rime_usuario', JSON.stringify(data))
      return true

    } catch (e) {
      error.value = 'Error al conectar con el servidor'
      return false
    } finally {
      cargando.value = false
    }
  }

  const logout = () => {
    usuario.value = null
    localStorage.removeItem('rime_usuario')
  }

  const verificarSesion = () => {
    const guardado = localStorage.getItem('rime_usuario')
    if (guardado) {
      usuario.value = JSON.parse(guardado)
    }
  }

  return {
    usuario,
    cargando,
    error,
    login,
    logout,
    verificarSesion
  }
})