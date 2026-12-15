# Base de datos ApuesTec

PostgreSQL es la fuente oficial de verdad de ApuesTec. Redis se usa solo como cache y optimizacion para rankings, rate limiting e invitaciones temporales; cualquier dato critico debe poder reconstruirse desde PostgreSQL.

## Estructura

```text
backend/migrations/     esquema versionado; la API lo aplica al iniciar
database/
  seeds/                datos de desarrollo (roles, equipos, partidos, usuarios)
  scripts/              apply-seeds.ps1, check-tables.ps1, reset-database.ps1
```

## Inicializar la base local

```powershell
docker compose up --build -d
.\database\scripts\apply-seeds.ps1
.\database\scripts\check-tables.ps1
```

## Empezar de cero

`reset-database.ps1` borra el esquema local y pide confirmacion. Despues hay que reiniciar la API (para que aplique las migraciones) y volver a cargar los seeds.

## Cambiar el esquema

Agrega un archivo nuevo en `backend/migrations/` con el siguiente numero. No edites una migracion ya aplicada y escribe SQL que pueda ejecutarse mas de una vez (`IF NOT EXISTS`): la API ejecuta todas en cada arranque.

## pgAdmin

Host `localhost`, puerto `5433`; base, usuario y clave segun `database/.env`.

## Reglas

- PostgreSQL es la fuente oficial de verdad.
- Los codigos de invitacion se guardan como hash en `room_invites.code_hash`.
- Las salas no generan puntajes propios: `score_events` no tiene `room_id`.
- No subir archivos `.env` reales.
