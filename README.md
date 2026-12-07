# Restaurante-App (SaborSync)

Sistema de gestión integral para un **único restaurante (single-tenant)** compuesto por un backend REST en Spring Boot y un frontend SPA en React + TypeScript + Tailwind CSS.

---

## 1. Descripción y alcance del sistema

La aplicación está diseñada para operar la carta digital y la administración operativa de **un solo restaurante** configurado mediante `VITE_RESTAURANTE_ID` (por defecto `1`).

### Flujos principales

1. **Autenticación (`/`)**
   - Inicio de sesión, registro de clientes, registro de administrador de restaurante y vista de recuperación de contraseña.
   - Emisión y validación de tokens JWT para proteger el acceso al panel administrativo.

2. **Vista de cliente y compra digital (`/menu`, redirección desde `/cliente`)**
   - Consulta pública de la carta del restaurante (categorías activas y platos disponibles).
   - Filtrado por categoría sincronizado con la URL (`?categoria=<id>`).
   - **Carrito y checkout digital**: agregado/ajuste de platos, modal de confirmación con nombre del cliente y método de pago, y seguimiento del último pedido realizado.

3. **Panel administrativo (`/admin/*`)**
   Acceso restringido a usuarios con rol `RESTAURANTE` o `ADMIN`, organizado en cinco áreas:
   - **Mi Restaurante** (`/admin/mi-restaurante`): edición de datos generales del establecimiento.
   - **Categorías** (`/admin/categorias`): creación, edición, activación/desactivación y eliminación de categorías de la carta.
   - **Menú / Carta** (`/admin/productos`): visualización de la carta, control rápido de disponibilidad y acceso a edición de platos.
   - **Productos** (`/admin/productos/nuevo` y `/admin/productos/editar`): formulario de alta y modificación de platos con carga/previsualización de imagen.
   - **Pedidos** (`/admin/pedidos`): bandeja de pedidos entrantes y actualización de estados (`Pendiente`, `En preparación`, `Listo`, `Entregado`, `Cancelado`).

---

## 2. Stack tecnológico

| Capa | Tecnologías principales |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4 (Light/Dark mode), React Router v7, TanStack Query v5, Zod, Lucide Icons, Sonner (toasts) |
| **Backend** | Java 21, Spring Boot 4.1, Spring Web MVC, Spring Data JPA, Spring Security, JWT (`jjwt`), Flyway, MySQL, Lombok |

---

## 3. Estructura del proyecto

```text
Restaurante-App/
├── backend/                 # API REST en Spring Boot + migraciones Flyway
│   ├── src/main/java/com/example/demo/
│   │   ├── carta/           # Controladores, servicios, DTOs y entidades de carta/categorías/productos
│   │   ├── restaurante/     # Gestión del restaurante único
│   │   ├── seguridad/       # Autenticación JWT, usuarios, roles y permisos
│   │   └── comun/           # Excepciones globales, paginación y seeder inicial
│   ├── src/main/resources/  # application.yml y migraciones db/migration/V1..V3
│   └── README.md
├── frontend/                # Aplicación SPA en React + TypeScript + Vite
│   ├── src/
│   │   ├── components/      # Componentes UI genéricos y reutilizables centralizados
│   │   ├── features/        # Módulos por dominio: auth, cliente y admin
│   │   ├── lib/             # Cliente HTTP, env (Zod), sesión, tema, formato y orderService
│   │   └── styles/          # Estilos globales unificados en Tailwind CSS v4 (tokens Light/Dark)
│   ├── .env.example
│   └── README.md
└── README.md                # Documentación principal del proyecto
```

---

## 4. Configuración e instalación rápida

### Prerrequisitos
- **Java 21** y **Maven** (o wrapper `./mvnw` / `mvnw.cmd`).
- **MySQL** en ejecución con la base de datos `restaurante_db`.
- **Node.js** (v20+ recomendado) y **npm**.

### 1) Levantar el Backend (`backend/`)
Configura las variables de entorno requeridas por `backend/src/main/resources/application.yml` (`DB_APACHE`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`) y ejecuta:

```bash
cd backend
./mvnw spring-boot:run
```
*(En Windows PowerShell/CMD: `mvnw.cmd spring-boot:run`)*

### 2) Configurar y levantar el Frontend (`frontend/`)
Crea `frontend/.env` tomando como base `frontend/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:8080/api
VITE_RESTAURANTE_ID=1
```

Instala dependencias e inicia el servidor de desarrollo:

```bash
cd frontend
npm install
npm run dev
```

---

## 5. Credenciales de prueba (perfil `local`)

Al iniciar el backend con el perfil `local` (activo por defecto en `application.yml`), `DatosPruebaSeeder` crea automáticamente usuarios de prueba con contraseña **`Test1234!`**:

| Rol | Correo | Contraseña | Redirección al iniciar sesión |
|---|---|---|---|
| `CLIENTE` | `cliente1@test.com` / `cliente2@test.com` | `Test1234!` | `/menu` (Carta y carrito) |
| `RESTAURANTE` | `rest1@test.com` (La Chalaca Criolla) | `Test1234!` | `/admin/mi-restaurante` |
| `RESTAURANTE` | `rest2@test.com` (Pizzeria Napoli) | `Test1234!` | `/admin/mi-restaurante` |
| `ADMIN` | `admin@test.com` | `Test1234!` | `/admin/mi-restaurante` |
| `REPARTIDOR` | `repartidor@test.com` | `Test1234!` | `/admin/mi-restaurante` |

> También es posible registrar una cuenta nueva desde la pantalla `/` o acceder directamente a `/menu` como cliente sin iniciar sesión.

---


## Documentación específica
- [Documentación del Frontend](frontend/README.md)
- [Documentación del Backend](backend/README.md)
