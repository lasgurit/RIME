# RIME - Sistema de Gestión para Restaurantes

## Descripción General

RIME es un sistema de gestión integral para restaurantes, bares y establecimientos gastronómicos. Permite administrar mesas, pedidos, menú y reservaciones de forma simple e intuitiva.

**Estado actual:** ✅ Listo para uso y pruebas

---

## Stack Tecnológico

| Capa | Tecnología | Propósito |
|------|------------|-----------|
| Frontend | Vue 3 + TypeScript | Interfaz de usuario reactiva |
| Estilos | Tailwind CSS | Diseño responsive y consistente |
| Desktop | Tauri (Rust) | Aplicación de escritorio multiplataforma |
| Base de datos | Supabase (PostgreSQL) | Almacenamiento en la nube |
| Estado | Pinia | Manejo de estado global |
| Routing | Vue Router | Navegación SPA |

---

## Estructura del Proyecto

```
rime/
├── src/
│   ├── components/
│   │   └── AppLayout.vue        # Layout principal con sidebar
│   ├── views/
│   │   ├── LoginView.vue        # Pantalla de inicio de sesión
│   │   ├── MesasView.vue        # Grid de mesas + reservaciones
│   │   ├── MesaDetalleView.vue  # Detalle de mesa + pedidos
│   │   ├── MenuView.vue         # Gestión de productos
│   │   └── ReservacionesView.vue # Lista de reservas pendientes
│   ├── stores/
│   │   └── auth.ts              # Store de autenticación
│   ├── lib/
│   │   └── supabase.ts          # Cliente Supabase
│   ├── types/
│   │   └── index.ts             # Tipos TypeScript
│   └── router/
│       └── index.ts             # Configuración de rutas
├── src-tauri/                   # Backend Rust (Tauri)
├── tailwind.config.js           # Configuración Tailwind
└── package.json
```

---

## Base de Datos (Supabase)

### Tablas

**usuarios**
| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | Identificador único |
| nombre | TEXT | Nombre del establecimiento |
| email | TEXT | Email de acceso |
| password_hash | TEXT | Contraseña encriptada |
| created_at | TIMESTAMP | Fecha de creación |

**mesas**
| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | Identificador único |
| numero | INTEGER | Número de mesa |
| capacidad | INTEGER | Cantidad de personas |
| estado | TEXT | 'libre', 'ocupada', 'reservada' |
| created_at | TIMESTAMP | Fecha de creación |

**productos**
| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | Identificador único |
| nombre | TEXT | Nombre del producto |
| precio | DECIMAL | Precio unitario |
| categoria | TEXT | 'comida', 'bebida', 'postre' |
| codigo | TEXT | Código interno (opcional) |
| disponible | BOOLEAN | Si está disponible |
| created_at | TIMESTAMP | Fecha de creación |

**pedidos**
| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | Identificador único |
| mesa_id | UUID | Referencia a mesa |
| estado | TEXT | 'abierto', 'cerrado' |
| total | DECIMAL | Total del pedido |
| abierto_at | TIMESTAMP | Fecha de apertura |
| cerrado_at | TIMESTAMP | Fecha de cierre |

**pedido_items**
| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | Identificador único |
| pedido_id | UUID | Referencia a pedido |
| producto_id | UUID | Referencia a producto |
| cantidad | INTEGER | Cantidad |
| precio_unitario | DECIMAL | Precio al momento |
| pagado | BOOLEAN | Si fue pagado |

**reservaciones**
| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID | Identificador único |
| mesa_id | UUID | Referencia a mesa (opcional) |
| cliente_nombre | TEXT | Nombre del cliente |
| personas | INTEGER | Cantidad de personas |
| fecha | DATE | Fecha de reserva |
| hora | TIME | Hora de reserva |
| tolerancia_min | INTEGER | Minutos de tolerancia |
| telefono | TEXT | WhatsApp del cliente |
| email | TEXT | Email del cliente |
| mesa_asignada | BOOLEAN | Si ya tiene mesa |
| asignada_at | TIMESTAMP | Cuándo se asignó |

---

## Funcionalidades del Sistema

### 1. Autenticación
- Login con usuario y contraseña
- Sesión persistente (localStorage)
- Rutas protegidas
- Logout desde cualquier pantalla

### 2. Gestión de Mesas

**Vista general:**
- Grid visual de todas las mesas
- Filtros: Todas, Libres, Ocupadas, Reservadas
- Buscador por número de mesa
- Paginación (15 mesas por página)
- Indicador de estado con colores:
  - 🟢 Verde: Libre
  - 🔴 Rojo: Ocupada
  - 🟡 Amarillo: Reservada

**Acciones por estado:**
| Estado | Acciones disponibles |
|--------|---------------------|
| Libre | "Abrir Orden" → pasa a ocupada |
| Ocupada | Click → ver detalle y pedido |
| Reservada | "Ver Info" / "Abrir Orden" |

**Crear mesas:**
- Botón "Añadir Mesa"
- Campos: número, capacidad
- Validación de número único

### 3. Detalle de Mesa y Pedidos

**Catálogo de productos:**
- Lista de productos disponibles
- Filtros por categoría
- Buscador por nombre o código
- Botón (+) para agregar a la orden

**Orden actual:**
- Lista de productos seleccionados
- Controles (+/-) para cantidad
- Total calculado en tiempo real

**Opciones de pago:**

| Acción | Descripción |
|--------|-------------|
| Cuenta Parcial | Seleccionar items específicos para pagar |
| Cuenta Total | Pagar todo y cerrar pedido |
| Cerrar Mesa | Forzar cierre (con advertencia si hay deuda) |

**Campo de Alias:**
- Al pedir cuenta, se puede agregar alias para transferencia
- Aparece en el resumen del ticket
- Es opcional

### 4. Gestión de Menú

- Lista de productos con búsqueda
- Crear, editar y eliminar productos
- Campos: nombre, precio, categoría, código
- Toggle de disponibilidad

### 5. Sistema de Reservaciones

**Flujo completo:**

```
1. CREAR RESERVA
   └─> Cliente llama/escribe al bar
   └─> Se cargan datos (nombre, fecha, hora, personas, teléfono)
   └─> Se envía WhatsApp de confirmación (opcional)
   └─> La reserva queda en lista "Reservaciones"

2. ASIGNAR MESA (día de la reserva)
   └─> Ir a sección "Reservaciones"
   └─> Ver lista ordenada por fecha más próxima
   └─> Click "Asignar Mesa" → elegir mesa libre
   └─> La mesa pasa a estado "Reservada"

3. CLIENTE LLEGA
   └─> En la mesa reservada, click "Abrir Orden"
   └─> La mesa pasa a "Ocupada"
   └─> Se toma el pedido normalmente

4. TOLERANCIA VENCIDA (automático)
   └─> Si pasa el tiempo de tolerancia, aparece alerta
   └─> Opciones: "Ampliar 15 min" o "Liberar mesa"
   └─> Si libera, opción de avisar por WhatsApp
```

**Mensajes de WhatsApp:**

Confirmación de reserva:
```
Hola [Nombre]!

Tu reserva en [Bar] esta confirmada:

- Fecha: [fecha]
- Hora: [hora]
- Personas: [cantidad]
- Tolerancia: [minutos] (si aplica)

Direccion: [direccion del bar]

Te esperamos!
```

Cancelación:
```
Hola [Nombre],

Lamentamos informarte que tu reserva ha sido cancelada.

Esperamos recibirte pronto.

Saludos,
[Bar]
```

### 6. Alertas Automáticas

**Tolerancia de reserva vencida:**
- El sistema revisa cada 30 segundos
- Si una reserva superó su tolerancia, muestra popup
- Opciones:
  - "Ampliar 15 minutos más"
  - "Liberar mesa" (con opción de WhatsApp)

---

## Impresión de Tickets (Futuro)

El sistema está preparado para integrar impresión térmica. El formato del ticket será:

```
================================
        [NOMBRE DEL BAR]
     [Dirección del bar]
================================
Mesa: 5          Fecha: 29/01/26
Hora: 21:45
--------------------------------
Producto              Cant  Precio
--------------------------------
Cerveza Artesanal        2  $7.000
Pizza Muzzarella         1 $12.000
Fernet con Coca          2  $8.000
Papas Fritas             1  $4.500
--------------------------------
SUBTOTAL:                  $31.500
--------------------------------
TOTAL:                     $31.500
================================
Alias: mipub.mp
================================
     Gracias por su visita!
================================
```

**Tecnología a usar:**
- Comunicación USB/Serial desde Rust (Tauri)
- Protocolo ESC/POS para impresoras térmicas
- Compatible con impresoras de 58mm y 80mm

---

## Paleta de Colores

| Nombre | Código | Uso |
|--------|--------|-----|
| dark-900 | #0f1219 | Fondo principal |
| dark-800 | #1a1f2e | Fondo secundario |
| dark-700 | #242936 | Tarjetas |
| dark-600 | #2e3446 | Inputs, bordes |
| rime-500 | #7CB342 | Color principal (verde lima) |
| rime-600 | #689F38 | Hover del principal |

---

## Instalación y Configuración

### Requisitos previos
- Node.js 18+
- npm o yarn
- Rust (para Tauri)

### Pasos de instalación

```bash
# 1. Clonar el repositorio
git clone https://github.com/[usuario]/rime.git
cd rime

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
# Crear archivo .env con:
VITE_SUPABASE_URL=https://qvpgcojpasjqrtbdtgxf.supabase.co
VITE_SUPABASE_ANON_KEY=[tu_anon_key]

# 4. Ejecutar en modo desarrollo
npm run dev

# 5. (Opcional) Compilar para producción
npm run build
```

### Credenciales de prueba
```
Usuario: Marnos Pub
Contraseña: marnos2026
```

---

## Guía de Uso Rápido

### Para el dueño/encargado

**Inicio del día:**
1. Abrir RIME e iniciar sesión
2. Revisar sección "Reservaciones" para ver reservas del día
3. Asignar mesas a las reservas según lleguen los clientes

**Durante el servicio:**
1. Click en mesa libre → "Abrir Orden"
2. Agregar productos desde el catálogo
3. Cuando pidan la cuenta → "Cuenta Total" o "Cuenta Parcial"
4. Agregar alias si pagan por transferencia
5. Confirmar si cerrar la mesa

**Reservas:**
1. Cliente llama → Click "Añadir Reservación"
2. Cargar datos del cliente
3. Enviar WhatsApp de confirmación
4. El día de la reserva, asignar mesa desde "Reservaciones"

**Gestión de menú:**
1. Ir a sección "Menú"
2. Agregar/editar productos con precios
3. Marcar como no disponible si se agota algo

---

## Funcionalidades Pendientes (Roadmap)

| Funcionalidad | Prioridad | Estado |
|---------------|-----------|--------|
| Impresión térmica ESC/POS | Alta | Pendiente |
| Modo offline (SQLite local) | Alta | Pendiente |
| Sincronización offline/online | Alta | Pendiente |
| Pantalla de configuración del bar | Media | Pendiente |
| Reportes de ventas | Media | Pendiente |
| Múltiples usuarios por local | Baja | Pendiente |
| División de cuenta por comensal | Baja | Pendiente |

---

## Soporte

Para consultas o reportar problemas:
- Crear issue en GitHub
- Contactar al equipo de desarrollo

---

**Versión:** 1.0.0-beta  
**Última actualización:** Enero 2026