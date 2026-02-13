import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/login'
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
      meta: { requiresAuth: false }
    },
    {
      path: '/mesas',
      name: 'mesas',
      component: () => import('../views/MesasView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/mesa/:id',
      name: 'mesa-detalle',
      component: () => import('../views/MesaDetalleView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/menu',
      name: 'menu',
      component: () => import('../views/MenuView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/reservaciones',
      name: 'reservaciones',
      component: () => import('../views/ReservacionesView.vue'),
      meta: { requiresAuth: true }
    },

  ]
})

// Guard de navegación
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  
  // Verificar sesión guardada
  if (!authStore.usuario) {
    authStore.verificarSesion()
  }

  const requiresAuth = to.meta.requiresAuth

  if (requiresAuth && !authStore.usuario) {
    // No está logueado, redirigir a login
    next('/login')
  } else if (to.path === '/login' && authStore.usuario) {
    // Ya está logueado, redirigir a mesas
    next('/mesas')
  } else {
    next()
  }
})

export default router