# MT Logística - Proyecto integrado

## Base utilizada
Este proyecto se construyó tomando `mt-logistic-main` como base principal y agregando avances seleccionados de `mt-logistic-David`.

## Qué se conservó del proyecto principal
- `Pagina/JS/Main.js`: inicio de sesión y arranque original.
- `Pagina/Index/Index.html`: contenedores `loginScreen` y `systemShell`.
- `Pagina/JS/Core/Router.js`: navegación original, permisos y módulo Usuarios.
- `Pagina/JS/Core/Auth.js` y `Pagina/JS/Paginas2/Usuarios.js`.
- `Pagina/JS/Paginas2/Ordenes.js` y `NuevaOrden.js`: se conserva el flujo principal de órdenes y la validación de disponibilidad por cruce de fechas. El formulario de cargas sigue permitiendo escribir el tipo manualmente, capturar el peso unitario y registrar el costo de flete.

## Avances integrados de David
- Módulo de operadores: NSS, INE, correo, vigencia de licencia, estado Activo/Inactivo, botones Ver/Editar/Eliminar y baja lógica.
- Se agregó el campo Puesto asignado al formulario, listado, detalle, alta y edición de operadores.
- Módulo de camiones: formulario y listado sin capacidad, unidad de carga, operador asignado ni estado, manteniendo los campos de la unidad y Wialon.
- Módulo de remolques y sus endpoints Flask.
- Se conservó la navegación del proyecto principal; no se reemplazó por el `Main.js` reducido de la rama de avances.

## Antes de probar
1. Haz una copia de seguridad de tu carpeta actual y de la base de datos.
2. Extrae este ZIP en una carpeta nueva.
3. En `Pagina/Backend/routes/operadores.js` el backend utiliza las columnas `CORREO`, `NUMERO_SEGURO_SOCIAL`, `N°_INE`, `PUESTO` y `eliminado_en` de la tabla `operadores`.
4. Si tu base de datos ya tiene `CORREO`, `NUMERO_SEGURO_SOCIAL`, `N°_INE` y `eliminado_en`, ejecuta solamente el `ALTER TABLE` de `Base_Datos_MT/actualizacion_operadores.sql` si todavía no existe la columna `PUESTO`.
5. No ejecutes ese `ALTER TABLE` si `PUESTO` ya existe.
6. Inicia Node desde `Pagina/Backend` con `node server.js`.
7. Inicia Flask según la forma que ya utilizas en tu proyecto.

## Nota sobre credenciales
No se incluyó el archivo `.env` del ZIP de avances para evitar distribuir credenciales. Configura tu propio `Pagina/Backend/.env` con los datos de conexión locales.

## Validación realizada
- Se verificó sintaxis de los archivos JavaScript principales con `node --check`.
- Se verificó sintaxis de `Pagina/Backend/app.py` con `py_compile`.
- No se pudo probar conexión real a tu MySQL ni ejecutar la aplicación en tu equipo; realiza las pruebas locales después de aplicar la migración.
