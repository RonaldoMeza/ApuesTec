# Configuración y variables de entorno

Los archivos reales (`backend/.env`, `database/.env`, `frontend/.env.local`) no se suben al repositorio. Las plantillas `.env.example` indican qué contiene cada uno.

## Arrancar con Docker

```powershell
docker compose up --build -d
```

La API aplica las migraciones al iniciar. Para cargar datos de desarrollo (equipos, partidos y usuarios de prueba):

```powershell
.\database\scripts\apply-seeds.ps1
```

Abre `http://localhost:8081`. Los usuarios de prueba están en `database/seeds/003_seed_test_users.sql` y solo sirven para desarrollo.

El contenedor del frontend no monta el código: tras cambiarlo hay que reconstruir con `docker compose up -d --build frontend`.

## Google Sign-In

### Cómo funciona

1. El botón de Google (en el navegador) usa el **Client ID** y devuelve un *ID token* firmado por Google.
2. El frontend lo envía a `POST /api/v1/auth/google`.
3. La API verifica firma, emisor, audiencia (tu Client ID), expiración y correo verificado.
4. Crea o vincula el usuario en `users` y `auth_accounts`, y emite su propio JWT.

No se usa **client secret** ni **URL de redirección**.

### Qué revisar en Google Cloud Console

1. Entra en <https://console.cloud.google.com/apis/credentials> con la cuenta dueña del proyecto.
2. Comprueba que el **ID de cliente de OAuth 2.0** (tipo *Aplicación web*) exista y sea el mismo que está en tus `.env`. Si no aparece, fue eliminado: crea uno nuevo.
3. En **Orígenes autorizados de JavaScript** agrega:
   - `http://localhost`
   - `http://localhost:8081`
   - `http://localhost:3000`
4. En la **pantalla de consentimiento**, si la app está en modo *Prueba*, agrega tu correo en **Usuarios de prueba**.
5. Si cambias el Client ID, actualiza los dos archivos y reconstruye:

```powershell
docker compose up -d --build backend frontend
```

Un ID de cliente no caduca; puede haber sido eliminado o el proyecto suspendido. Los cambios de orígenes tardan unos minutos en aplicarse.

| Síntoma | Causa probable |
|---------|----------------|
| El botón muestra "origin not allowed" o no abre | Falta el origen en el paso 3 |
| "Access blocked" | Falta tu correo como usuario de prueba |
| La API responde 401 | Los Client ID de backend y frontend no coinciden |

## Variables

### `backend/.env`

| Variable | Obligatoria | Nota |
|----------|-------------|------|
| `DATABASE_URL` | Sí | Dentro de Docker el host es `postgres:5432` |
| `REDIS_URL` | Sí | Dentro de Docker `redis://redis:6379/0` |
| `JWT_ACCESS_SECRET` | Sí | Valor aleatorio de 32 caracteres o más |
| `GOOGLE_CLIENT_ID` | Para Google | Igual al del frontend |
| `FRONTEND_URL` | Sí | Base de los enlaces de invitación y del QR |
| `CORS_ALLOWED_ORIGINS` | Sí | Para desarrollo sin Docker incluye `http://localhost:3000` |
| `JWT_ACCESS_TTL`, `JWT_REFRESH_TTL` | No | `1h` y `720h` |
| `BCRYPT_COST` | No | 12 |
| `LOGIN_MAX_ATTEMPTS`, `LOGIN_LOCK_MINUTES` | No | 5 y 15 |
| `COOKIE_SECURE`, `COOKIE_SAME_SITE` | No | En producción `true` (se exige) |
| `TRUSTED_PROXIES` | No | Proxies de los que se acepta la IP del cliente |
| `APP_NAME`, `APP_ENV`, `APP_PORT`, `API_PREFIX`, `LOG_LEVEL` | No | Valores por defecto en la plantilla |

**Puedes borrar de tu `.env`** (ya no se leen): `JWT_REFRESH_SECRET`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URL`, `APP_PUBLIC_URL`, `PASSWORD_HASH_ALGO`.

Generar un secreto en PowerShell:

```powershell
$b = New-Object byte[] 48; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); [Convert]::ToBase64String($b)
```

### `frontend/.env.local`

| Variable | Nota |
|----------|------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8081/api/v1` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Si está vacío, el botón de Google no se muestra |

Todo lo que empieza con `NEXT_PUBLIC_` es visible en el navegador: nunca pongas secretos ahí.

### `database/.env`

`POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`. Deben coincidir con `DATABASE_URL`. PostgreSQL solo los aplica al crear el volumen por primera vez.

## Antes de publicar en internet

- HTTPS, `APP_ENV=production`, `COOKIE_SECURE=true`.
- Contraseñas nuevas para PostgreSQL y secretos nuevos.
- No publicar los puertos 5433 y 6379.
- No cargar los seeds de usuarios de prueba.
- Imágenes de producción (hoy los contenedores ejecutan `go run` y `npm run dev`).
