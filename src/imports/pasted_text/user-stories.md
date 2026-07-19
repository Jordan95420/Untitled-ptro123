Número de historia de usuario: HU-002
Nombre de la historia: Visualización del Catálogo de Equipos
Prioridad: Media
Estimación: 2 Puntos de Historia
Descripción:

Como Tesista, Docente o Estudiante

Quiero visualizar una tabla o lista que extraiga de la base de datos el Nombre, Cantidad, y Estado (Disponible/En Mantenimiento) de los equipos.

Para poder conocer qué equipos físicos existen actualmente en el laboratorio antes de intentar hacer una reserva.
Criterios de Validación:

El sistema debe mostrar los registros activos en modo de solo lectura para estos roles.

La vista debe actualizarse en tiempo real si el Técnico cambia el estado de un equipo.

Número de historia de usuario: HU-003
Nombre de la historia: Edición de Datos de Equipo
Prioridad: Media
Estimación: 3 Puntos de Historia
Descripción:

Como Técnico de Laboratorio

Quiero seleccionar un equipo registrado y modificar sus campos de Nombre, Cantidad, Descripción y Estado mediante un formulario de edición.

Para poder mantener actualizada la información técnica si un equipo se daña o se compra uno nuevo.
Criterios de Validación:

Solo el Técnico de Laboratorio tiene habilitado el botón de "Editar".

El sistema debe registrar la fecha y hora de la última modificación.

Número de historia de usuario: HU-004
Nombre de la historia: Inactivación de Equipo (Soft-Delete)
Prioridad: Alta
Estimación: 3 Puntos de Historia
Descripción:

Como Técnico de Laboratorio

Quiero presionar un botón de "Inactivar" en el registro de un equipo específico.

Para poder retirarlo de la lista de equipos disponibles para reserva sin borrar su historial pasado en la base de datos.
Criterios de Validación:

El sistema no debe hacer un "Drop" o "Delete" de la fila, sino cambiar una variable de estado booleana (Ej: Activo = False).

Los equipos inactivos no deben aparecer en el formulario de nuevas reservas.

Número de historia de usuario: HU-005
Nombre de la historia: Creación de Reserva de Equipo
Prioridad: Alta
Estimación: 5 Puntos de Historia
Descripción:

Como Tesista o Docente

Quiero llenar un formulario seleccionando el ID del Equipo (desplegable), Fecha (calendario), Hora de Inicio, Hora de Fin y Motivo.

Para poder insertar un nuevo registro de reserva en la base de datos y asegurar mi turno en la Cabina de Flujo Laminar o Autoclave.
Criterios de Validación:

El sistema debe requerir que todos los campos del formulario estén llenos.

Los Estudiantes (pasantes) no deben tener acceso a este formulario de creación.

El sistema debe vincular automáticamente el ID del usuario que está logueado como el responsable de la reserva.

Número de historia de usuario: HU-006
Nombre de la historia: Validación Transaccional de Cruce de Horarios
Prioridad: Alta
Estimación: 5 Puntos de Historia
Descripción:

Como Sistema

Quiero ejecutar una consulta a la base de datos para verificar que el rango de Hora de Inicio y Hora de Fin ingresado no se superponga con un registro existente para el mismo ID_Equipo en esa Fecha.

Para poder bloquear la transacción (Insert) y devolver un mensaje de error ("Horario no disponible") si existe un conflicto.
Criterios de Validación:

La validación debe ejecutarse en el Back-end antes de guardar los datos.

Si no hay conflicto, el sistema guarda el registro y devuelve un mensaje de éxito.

Número de historia de usuario: HU-007
Nombre de la historia: Visualización de Calendario de Reservas
Prioridad: Alta
Estimación: 5 Puntos de Historia
Descripción:

Como Todos los Usuarios (Estudiante, Técnico, Tesista, Docente, Coordinador)

Quiero ver una grilla interactiva filtrada por ID_Equipo y Fecha que muestre los bloques de tiempo ocupados con el Nombre del responsable.

Para poder planificar mi asistencia al laboratorio sabiendo en qué horas están libres los cuellos de botella (Autoclave/Cabinas).
Criterios de Validación:

El sistema debe bloquear visualmente (grisear) las celdas de tiempo que ya tienen un registro en la base de datos.

Número de historia de usuario: HU-008
Nombre de la historia: Cancelación de Reserva Propia
Prioridad: Media
Estimación: 3 Puntos de Historia
Descripción:

Como Tesista o Docente

Quiero acceder a mi lista de reservas futuras y presionar un botón de "Cancelar Turno".

Para poder hacer un "Soft-Delete" de mi reserva y liberar el bloque de tiempo en el calendario para otros usuarios.
Criterios de Validación:

El sistema solo debe permitir al usuario cancelar registros vinculados a su propio ID_Usuario.

No se puede cancelar una reserva cuya fecha y hora ya hayan pasado en el sistema.

Número de historia de usuario: HU-009
Nombre de la historia: Sobreescritura de Reserva por Prioridad
Prioridad: Media
Estimación: 3 Puntos de Historia
Descripción:

Como Técnico de Laboratorio

Quiero presionar un botón de "Forzar Cancelación" en la reserva de cualquier Tesista o Docente, ingresando un campo de texto obligatorio de "Motivo".

Para poder liberar el equipo por razones de prioridad operativa o mantenimiento urgente.
Criterios de Validación:

Este botón solo debe ser visible y ejecutable por el rol Técnico de Laboratorio.

El sistema debe guardar el motivo de cancelación en la base de datos para auditoría.