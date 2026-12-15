Write-Host "ApuesTec - Aplicacion manual de seeds (datos de desarrollo)"
Write-Host "Requisito: docker compose levantado y el backend iniciado (aplica las migraciones)."

# Cada archivo se copia al contenedor y se ejecuta alli. Enviarlo por tuberia desde
# PowerShell 5.1 cambia la codificacion y rompe las tildes y la letra enie.
foreach ($seed in Get-ChildItem .\database\seeds\*.sql | Sort-Object Name) {
    Write-Host "Ejecutando $($seed.Name)..."
    docker compose cp $seed.FullName postgres:/tmp/seed.sql
    if ($LASTEXITCODE -ne 0) { Write-Error "No se pudo copiar $($seed.Name)."; exit $LASTEXITCODE }
    docker compose exec -T postgres sh -c 'PGCLIENTENCODING=UTF8 psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1 -f /tmp/seed.sql'
    if ($LASTEXITCODE -ne 0) { Write-Error "Fallo $($seed.Name)."; exit $LASTEXITCODE }
}

Write-Host "Seeds aplicados correctamente."
