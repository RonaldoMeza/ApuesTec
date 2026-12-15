# Arquitectura de ApuesTec

ApuesTec es un monolito modular: un frontend Next.js, una API en Go, PostgreSQL, Redis y Nginx como única puerta de entrada. El código se organiza **por funcionalidad** (feature-based) y, dentro de cada funcionalidad, **por capas**.

```text
Navegador ──> Nginx :8081 ──┬─> /api/*  ──> API Go/Gin :8080 ──┬─> PostgreSQL (fuente de verdad)
                            │                                  └─> Redis (datos temporales)
                            └─> /*      ──> Next.js :3000
```

## 1. Capa de acceso (Nginx)

Archivo: `nginx/nginx.conf`.

- Único puerto publicado de la aplicación (8081). Backend y frontend solo existen en la red interna.
- Frontend y API comparten origen, así que la cookie de sesión funciona sin configuración de dominios cruzados.
- Sobrescribe `X-Forwarded-For` con la IP real. El cliente no puede falsificarla para saltarse el límite de intentos.
- Resuelve los nombres de los contenedores periódicamente, para no responder 502 cuando uno se recrea.

## 2. Backend (`backend/`)

```text
cmd/api/            arranque: configuración, conexiones, migraciones, recálculo
internal/<modulo>/  handler → service → repository, más dto y model
internal/routes/    composición: crea dependencias y declara rutas
internal/middleware/ CORS, logs, límite de peticiones
migrations/         SQL versionado, se aplica al arrancar
```

Módulos: `auth`, `users`, `roles`, `audit`, `teams`, `matches`, `predictions`, `scoring`, `leaderboard`, `userstats`, `rooms`, `roommembers`, `roominvites`, `ratelimit`, `health`.

### Responsabilidad de cada capa

| Capa | Hace | No hace |
|------|------|---------|
| Handler | Lee y valida la petición, llama al servicio, arma la respuesta | Reglas de negocio, SQL |
| Service | Reglas de negocio y permisos | Conocer HTTP o SQL |
| Repository | SQL parametrizado | Decidir reglas |
| DTO | Contrato de entrada y salida | Exponer columnas internas |

### Patrones aplicados

| Patrón | Dónde | Para qué |
|--------|-------|----------|
| Repository | `*/repository.go` | Aislar PostgreSQL |
| Service Layer | `*/service.go` | Concentrar las reglas |
| DTO | `*/dto.go` | No filtrar datos (por ejemplo, correos en rankings) |
| Middleware | `auth`, `middleware/` | JWT, roles y límites sin repetir código |
| Interfaz sustituible | `auth.GoogleVerifier`, `ratelimit.Limiter` | Cambiar la implementación y probar sin servicios externos |
| Función pura de dominio | `scoring.Evaluate` | Puntuación determinista y testeable |
| Unidad de trabajo | `scoring.InTransaction` | Recalcular todo o nada, con candado para evitar cruces |
| Inyección de dependencias manual | `routes/router.go` | Dependencias explícitas, sin framework |

### Puntuación

`scoring.Evaluate` recibe el historial completo de un usuario, ordenado por fecha de partido, y devuelve puntos, eventos y racha. Recalcular **reemplaza** los eventos, nunca los suma, por lo que repetirlo, corregir un resultado o cancelar un partido siempre deja el total correcto.

| Acierto | Puntos |
|---------|--------|
| Marcador exacto | +5 (además suma ganador y diferencia) |
| Ganador o empate | +3 |
| Diferencia de goles | +2 |
| Pronóstico con más de 24 h | +1 |
| Cada 3 ganadores seguidos | +2 |

## 3. Frontend (`frontend/`)

```text
app/                      rutas (App Router): solo componen pantallas
features/<funcionalidad>/ components, services, types
shared/components/        piezas reutilizables sobre HeroUI
shared/hooks/             useForm, useAsync, useCountdown
shared/lib/               validaciones, mensajes de error, formato
shared/services/          cliente HTTP y sesión
```

- **Componentes:** HeroUI (accesibles por teclado y lector de pantalla). No se usan `confirm()`, `select` ni campos numéricos nativos.
- **Móvil primero:** barra inferior de navegación, filas en lugar de tablas, botones grandes para el marcador.
- **Iconos:** `lucide-react`; sin emojis.
- **Estados:** siluetas al cargar, estado vacío con acción, error con reintento.
- **Validación:** `shared/lib/validation.ts` refleja las reglas del backend. El backend es quien decide.

## 4. Sesión y seguridad

```text
login ──> access token (JWT, 1 h) en memoria de la pestaña
      └─> refresh token en cookie HttpOnly (30 días, rota en cada uso)
```

- Ningún token se guarda en `localStorage`.
- Al recargar, el frontend llama a `/auth/refresh`; las llamadas simultáneas comparten una sola petición.
- Contraseñas con bcrypt; bloqueo tras 5 intentos fallidos; límite de peticiones en Redis.
- El ID token de Google se verifica (firma, emisor, audiencia, expiración, correo verificado) antes de crear la sesión.
- Si alguien entra con Google a un correo que ya tenía cuenta con contraseña, **la contraseña se borra y las sesiones se cierran**. Evita que un tercero que registró ese correo antes conserve el acceso.
- Los códigos de invitación se guardan como hash SHA-256.

## 5. Datos (PostgreSQL y Redis)

Tablas principales: `users`, `auth_accounts`, `refresh_tokens`, `roles`, `user_roles`, `teams`, `matches`, `predictions`, `score_events`, `user_scores`, `rooms`, `room_members`, `room_invites`, `audit_logs`.

Las migraciones (`backend/migrations/`) se aplican en orden al arrancar la API, cada una en una transacción y bajo un candado, para que varias instancias no choquen.

### Qué es Redis

Redis es una base de datos **en memoria que corre en el servidor** (aquí, en su propio contenedor). No está en el navegador ni es la caché del navegador. Guarda pares clave-valor muy rápidos que pueden caducar solos.

Uso actual: contar intentos para el límite de peticiones (`rate_limit:*`). Si Redis se cae, la aplicación sigue funcionando sin ese límite. Pendiente: rankings con *sorted sets* y caché de próximos partidos (ver `PLAN_MEJORAS.md`).

Para mirarlo:

```powershell
docker compose exec redis redis-cli --scan
```

No hay que configurar nada más: `docker compose` lo levanta y la API se conecta con `REDIS_URL`.

## 6. Pruebas

```powershell
cd backend; go test ./...
```

```powershell
cd frontend; npm run lint; npm run build
```

Hay pruebas unitarias de puntuación, códigos de invitación, verificación de Google, contraseñas y validación de equipos. Faltan pruebas de integración en el repositorio, de interfaz, de carga (k6) e integración continua.
