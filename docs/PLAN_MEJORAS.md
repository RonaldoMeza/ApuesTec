# Plan de mejoras

## Hecho (rama `fase-0-correcciones`)

- Verificación real del token de Google, sesión con cookie HttpOnly, límite de peticiones y correos ocultos.
- Puntuación idempotente, rachas correctas, marcadores con cero goles.
- Invitaciones reutilizables con QR, código hasheado; edición de salas.
- Migraciones unificadas.
- Interfaz con HeroUI, adaptada a móvil, con validaciones.

## Fases siguientes

El orden propuesto prioriza lo que hace creíble el proyecto en el portafolio.

### 1. Que se pueda usar hoy
El Mundial 2026 ya terminó, así que sin esto no hay qué pronosticar.
- Torneos genéricos (un partido pertenece a un torneo).
- Modo demo: datos de ejemplo y un botón para simular resultados.
- Retos creados por el docente (preguntas con opciones y puntos), no solo marcadores.

### 2. Aula
- Panel del docente: participación por alumno, exportar a CSV.
- Gestión de usuarios por el administrador (estado y roles).
- Auditoría de salas (`ROOM_CREATED`, `ROOM_JOINED`, etc.) y pantalla para consultarla.
- Gráficos con Recharts: evolución de puntos, distribución de aciertos, actividad de la sala.

### 3. Gamificación
- Insignias y logros.
- Niveles por experiencia.
- Misiones semanales.
- Ligas con ascensos.
- Comodín "puntos dobles" por jornada.
- Notificaciones dentro de la app.

Regla a mantener: **los puntos nunca se apuestan ni se pierden**.

### 4. Calidad y portafolio
- Rankings en Redis (*sorted sets*), reconstruibles desde PostgreSQL.
- Invitaciones con TTL en Redis (hoy la caducidad se controla en PostgreSQL).
- Pruebas k6 comparando 1 y 3 instancias de la API.
- Pruebas de integración y de interfaz; integración continua.
- Imágenes de producción y despliegue.
- README con capturas y usuario de demostración.

### Diseño
Pendiente de definir: identidad visual, animaciones (subida de puntos, racha, podio) y modo claro.

## Decisiones pendientes

1. **Bono por anticipación.** Se calcula con la fecha de creación: alguien puede pronosticar temprano, cambiarlo a última hora y conservar el +1. Alternativa: usar la fecha de la última edición.
2. **Fases antiguas del plan.** `PLAN_PROYECTO_APUESTEC.md` menciona endpoints que se implementaron con otra ruta o que no existen (usuarios de administración, invitación activa y revocación). Conviene alinear el contrato antes de la fase 2.
