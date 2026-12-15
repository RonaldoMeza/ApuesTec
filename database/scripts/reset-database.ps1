Write-Host "ApuesTec - Reset de la base de datos local"
Write-Host "ADVERTENCIA: elimina TODAS las tablas y datos locales. Solo para desarrollo."

$confirmation = Read-Host "Escribe RESET para continuar"
if ($confirmation -ne "RESET") {
    Write-Host "Operacion cancelada. No se realizaron cambios."
    exit 0
}

"DROP SCHEMA public CASCADE; CREATE SCHEMA public;" | docker compose exec -T postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1'
if ($LASTEXITCODE -ne 0) {
    Write-Error "No se pudo vaciar la base."
    exit $LASTEXITCODE
}

Write-Host "Base vaciada. Inicia el backend (recrea las tablas) y luego ejecuta .\database\scripts\apply-seeds.ps1"
