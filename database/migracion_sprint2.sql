-- Migración para quien ya tenía la base de datos creada con el esquema del Sprint 1.
-- Si prefieres empezar de cero: DROP las tablas y vuelve a ejecutar modelodb y datos_prueba.sql.
BEGIN;

-- 1. La API de incidencias usa un título (el esquema antiguo no lo tenía)
ALTER TABLE Incidencia ADD COLUMN IF NOT EXISTS titulo VARCHAR(150);
UPDATE Incidencia SET titulo = LEFT(descripcion, 150) WHERE titulo IS NULL;
ALTER TABLE Incidencia ALTER COLUMN titulo SET NOT NULL;

-- 2. Estados y roles con los mismos valores que valida el servicio
ALTER TABLE Incidencia ALTER COLUMN estado SET DEFAULT 'pendiente';
UPDATE Incidencia SET estado = 'pendiente'  WHERE estado = 'abierta';
UPDATE Incidencia SET estado = 'en_proceso' WHERE estado = 'en_progreso';
UPDATE Incidencia SET estado = 'resuelta'   WHERE estado = 'cerrada';
UPDATE Usuario    SET rol    = 'trabajador' WHERE rol    = 'cliente';

COMMIT;
