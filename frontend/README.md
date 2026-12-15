# ApuesTec — Frontend

## Stack

- Next.js 16 (App Router), React 19 y TypeScript.
- HeroUI sobre TailwindCSS 4, iconos `lucide-react`, QR con `qrcode.react`.
- Consume la API mediante Nginx en `http://localhost:8081/api/v1`.

## Estructura

```text
app/                  rutas
features/             auth, admin, matches, predictions, leaderboard, rooms, invites, teams
shared/components/    componentes reutilizables
shared/hooks/         useForm, useAsync, useCountdown
shared/lib/           validaciones, mensajes de error, formato
shared/services/      cliente HTTP y sesion
```

Los detalles de capas y sesion estan en [docs/ARQUITECTURA.md](../docs/ARQUITECTURA.md) y las variables en [docs/CONFIGURACION.md](../docs/CONFIGURACION.md).

## Ejecutar sin Docker

Requiere la infraestructura y la API en marcha (ver el README raiz).

```powershell
npm install
npm run dev
```

## Verificar

```powershell
npm run lint
npm run build
```
