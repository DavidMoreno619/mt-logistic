-- MT Logística: actualización para el módulo de operadores
-- Ejecutar en la base mt_logistica.
-- Antes de ejecutar, comprobar si PUESTO ya existe en la tabla operadores.
USE mt_logistica;

-- Si PUESTO todavía no existe, ejecutar:
ALTER TABLE operadores
ADD COLUMN PUESTO VARCHAR(100) NULL AFTER `N°_INE`;

-- No volver a ejecutar el ALTER si la columna PUESTO ya existe.
-- El backend también utiliza CORREO, NUMERO_SEGURO_SOCIAL, N°_INE y eliminado_en.
-- Esas columnas deben existir en la tabla operadores antes de iniciar el servidor.
