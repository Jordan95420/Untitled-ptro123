Transcripción del Video
(00:00 - 01:19) Introducción y Contexto del Proyecto

Jordan Salcedo: Saluda a la Dra. Cristina y explica que el motivo de la reunión es avanzar en el proyecto asignado por el ingeniero Alexander Guevara para la materia de Diseño de Software. El objetivo es proponer una solución tecnológica para la gestión de procesos de conservación, mejoramiento, propagación y monitoreo en biotecnología vegetal, bajo el enfoque de "One Health".
Jordan Salcedo: Menciona que necesitan entender las necesidades actuales del laboratorio para que el software sea realmente útil.
(01:19 - 04:57) Funcionamiento del Laboratorio y Desafío de Trazabilidad

Dra. Cristina: Explica que está a cargo del laboratorio de cultivo de tejidos vegetales. Trabajan con plantas medicinales, ornamentales y alimenticias, cultivándolas in vitro (en frascos con gelatina/medio de cultivo).
El Problema: El gran desafío es la trazabilidad. Necesitan saber cuándo entró una planta, cada cuánto se cambia el medio de cultivo, qué nutrientes se usaron y quién hizo el trabajo.
Consecuencias del desorden: Revela que hay plantas que llevan 15 años en el laboratorio, pero se ha perdido el registro de su origen. Esto causa problemas como variaciones somaclonales (mutaciones), mencionando como ejemplo plantas de café que nacen albinas por estar demasiado tiempo en el mismo frasco sin renovación genética.
(04:57 - 08:35) El Proceso de Registro Actual (Manual)

Dra. Cristina: Describe el método actual. Usan carteles en los anaqueles con el nombre científico, familia, origen y código. Cada frasco tiene una etiqueta con el nombre de la "planta madre" (ubicada en el invernadero), fecha y número de resiembra.
Datos Críticos: Registran cuántos frascos se sembraron y cuántos se perdieron por contaminación. La idea es digitalizar esto para gestionar el "banco de germoplasma" y saber cuándo reintroducir tejido nuevo para mantener la calidad genética.
(08:35 - 12:44) Necesidad de un Sistema Centralizado

Jordan Salcedo: Pregunta si actualmente manejan esta información en Excel.
Dra. Cristina: Responde que antes había un Excel, pero debido a la rotación de personal (tesistas y técnicos que se van), la información se perdió. Actualmente están "en cero" de registros digitales.
Expectativa: Buscan un sistema web donde los protocolos y el historial de cada planta queden grabados, de modo que si alguien nuevo llega, pueda ver exactamente qué se hizo anteriormente.
(12:44 - 17:15) Roles de Usuario y Mapa del Laboratorio

Definición de Roles: Identifican la necesidad de diferentes niveles de acceso: Administrador (Coordinador), Técnico, Docente/Tesista y Estudiante (con permisos limitados de solo lectura).
Visualización Espacial: La Dra. sugiere que el software incluya un "mapa de anaqueles" (tienen 16 anaqueles de 4 pisos). Sería ideal ver gráficamente dónde está cada proyecto o planta. También sugiere que el sistema genere plantillas de etiquetas estandarizadas.
(17:15 - 21:20) Notificaciones y Próxima Visita

Alertas: Propone que el sistema envíe avisos (ej. "en dos días toca resembrar la Violeta") para que el personal pueda preparar el material con anticipación.
Coordinación: Acuerdan una visita al campus San Vicente de Paul esa misma tarde para que los estudiantes vean el laboratorio físicamente antes de empezar a programar.
(21:20 - Final) Cierre de la Reunión

Intercambio de Información: La Dra. se compromete a pasarles sus plantillas actuales hechas en Canva y su contacto de WhatsApp.
Jordan Salcedo: Se presenta formalmente junto a sus compañeros y agradece la apertura para trabajar en este proyecto que busca profesionalizar los procesos del laboratorio.

Transcripción del Video
(00:00 - 02:21) Conceptos de Micropropagación

Planta Madre: Explica que se selecciona una planta por sus características genéticas superiores (ej. flores grandes, aroma).
Capacidad de Regeneración: A partir de un segmento (hoja, tallo), la planta puede regenerar un individuo completo en un frasco con medio de cultivo.
Uniformidad Genética: De una sola hoja se pueden sacar 20 fracciones, obteniendo 20 plantas idénticas a la madre.
Fase de Introducción: Es la etapa inicial donde se coloca el tejido en el medio y se monitorea durante 7 a 30 días para evitar contaminación o necrosis (muerte del tejido).
(02:21 - 04:24) Fases del Cultivo In Vitro

Crecimiento: Se usan hormonas vegetales para generar brotes o raíces.
Multiplicación: Una vez la planta está completa, se fragmenta para generar más individuos.
Enraizamiento: Muchas plantas crecen sin raíces in vitro, por lo que necesitan una fase específica antes de ir al campo.
Aclimatación: El paso final al ambiente exterior.
Necesidad de Trazabilidad: Es vital saber qué planta madre se usó y qué medio de cultivo se aplicó en cada fase.
(04:24 - 08:35) Sistema de Codificación y Trazabilidad

Propuesta de Código: Ejemplo con Clinopodium nubigenum: Código C-NUB, seguido del número de planta madre (PM1), número de frasco (F20), número de resiembra y medio usado (MS5).
Límite de Resiembras: Solo se permiten hasta 10 resiembras para evitar mutaciones genéticas.
Registro de Operador: Incluir iniciales de quién sembró y la fecha (ej. 26/05/2026).
Alertas: El sistema debe notificar cuándo toca hacer una resiembra (ej. cada 3 meses).
(08:35 - 13:00) Control de Contaminación y Eficiencia

Monitoreo: Revisión a las 24 horas (bacterias) y a la semana (hongos).
Registro de Descarte: El software debe permitir marcar frascos específicos (ej. F15, F8) como eliminados por contaminación.
Métricas: Calcular la eficiencia del laboratorio (ej. 16 de 20 frascos exitosos = 80% eficiencia). Esto sirve para evaluar si el operador trabaja bien o si el ambiente está contaminado.
(13:00 - 18:00) Gestión de Laboratorio y Acreditación

Digitalización: Sustituir registros manuales por una aplicación móvil para marcar descartes rápidamente.
Historial a Largo Plazo: Mantener datos de plantas introducidas hace años, incluso si el personal ya se jubiló.
Permisos Ambientales: Posibilidad de subir permisos de colecta (especialmente para orquídeas del Carchi en peligro) para evitar problemas legales.
Acreditación: Un sistema digital es clave para profesionalizar el laboratorio y buscar futuras acreditaciones.
(18:00 - 25:40) Roles de Usuario y Reserva de Equipos

Roles: Coordinador (estadísticas), Técnico (valida y añade reactivos), Docente/Tesista (registra trabajo diario).
Cuellos de Botella: La autoclave y las cabinas tienen mucha demanda. El sistema debe permitir reservas y que el técnico gestione prioridades.
Cuaderno de Laboratorio Digital: Los estudiantes deben llevar un "diario" de sus experimentos para respaldar artículos científicos.
(25:40 - Final) Visita y Colaboración

Recorrido: La Dra. guía al equipo por otros laboratorios de microorganismos y les presenta a la técnica (Stefi) para discutir necesidades urgentes.
Escalabilidad: Sugiere empezar con una especie, validar el modelo y luego ampliarlo a todo el laboratorio. Incluso menciona la posibilidad de que este proyecto se convierta en su tesis de grado. y tambien agrego esta otra traanscripcion
Transcipción Detallada: Sesión de Diseño de Sistema de Trazabilidad
1. Conceptos Fundamentales de Biotecnología (00:00 - 03:00)
La Planta Madre: La Dra. comienza explicando que todo nace de una "Planta Madre" seleccionada por sus características élite.
Totipotencialidad: Explica que cualquier segmento de la planta (una hoja, un tallo) tiene la capacidad de regenerar una planta completa en condiciones in vitro.
Multiplicación Exponencial: Dibuja cómo de una sola hoja se pueden sacar múltiples fragmentos (explantes). Si se sacan 20 fragmentos, se obtienen 20 plantas idénticas.
Fases del Proceso:
Introducción: El tejido entra al frasco. Se monitorea de 7 a 30 días para descartar contaminantes.
Multiplicación: Cuando la planta crece, se divide para generar más individuos.
Enraizamiento: Se induce la creación de raíces antes de sacarla al campo.
2. Modelado del Código de Trazabilidad (03:00 - 08:15)
Acción en Pizarra: La Dra. escribe un ejemplo de cómo debería ser el código de un frasco para que el sistema lo reconozca.
Ejemplo escrito: C-NUB-PM1-F20-R2-MS1
C-NUB: Especie (Clinopodium nubigenum).
PM1: Planta Madre 1 (de dónde vino).
F20: Número de frasco.
R2: Segunda resiembra (el sistema debe alertar si llega a la R10, que es el límite genético).
MS1: Tipo de medio de cultivo usado (ej. Murashige & Skoog).
Operador: Indica que el sistema debe registrar quién hizo la siembra (ej. las iniciales "MC" de María Cristina) y la fecha exacta.
3. Gestión de Contaminación y Descartes (08:15 - 13:40)
El Proceso de Revisión: Explica que a las 24-48 horas aparecen las bacterias y a los 7 días los hongos.
Registro en el Software: El técnico debe poder entrar a la app y marcar: "Frasco 5: Contaminado por hongo" y descartarlo.
Cálculo de Eficiencia: La Dra. enfatiza que el software debe calcular automáticamente el porcentaje de éxito. Si de 20 frascos se mueren 10, la eficiencia es del 50%. Esto ayuda a detectar si el problema es el protocolo o si el estudiante no se lavó bien las manos.
4. Roles de Usuario y Gestión de Equipos (13:40 - 20:00)
Interacción con el equipo: Jordan pregunta sobre quiénes usarán el sistema.
Roles definidos:
Coordinador: Ve estadísticas globales.
Técnico: Gestiona inventario de reactivos.
Tesista/Docente: Registra el avance diario de sus experimentos.
Reserva de Equipos: Explica que hay mucha pelea por las Cabinas de Flujo Laminar y la Autoclave. El sistema debe tener un calendario de reservas para evitar conflictos.
5. Digitalización de Protocolos y "Diario de Campo" (20:00 - 25:30)
Protocolos: Cada planta tiene una "receta" diferente (unas necesitan más luz, otras más azúcar). El sistema debe permitir subir estos PDFs o videos.
Cuaderno Digital: Los estudiantes deben poder anotar sus observaciones diarias para que esa información sirva para escribir sus tesis o artículos científicos. "Si no está anotado, el experimento no existe", menciona la Dra.
6. Cierre y Visita Técnica (25:30 - Final)
Recorrido físico: La Dra. deja de escribir y guía al equipo de Jordan Salcedo hacia la zona de lavado y preparación de medios para que vean dónde están los reactivos.
Conclusión: Acuerdan que los estudiantes de Jordan enviarán un primer prototipo basado en estas explicaciones de la pizarra para validarlo con la técnica del laboratorio.
Acciones observadas en el video:

Dra. Cristina: Escribe activamente en una pizarra blanca códigos y diagramas de flujo de plantas.
Jordan Salcedo: Graba la sesión y hace preguntas sobre la escalabilidad del servidor y la facilidad de uso para los estudiantes.
Equipo de Software: Toman fotos de los apuntes en la pizarra para el análisis de requerimientos.

(00:00 - 01:40) Diagnóstico: Falta de "Norte" en el Laboratorio

Dra. Cristina: Inicia explicando que el laboratorio está en un proceso de reorganización porque actualmente están "trabajando sin norte". Hay una desorganización evidente y necesitan sistematizar todo para ser eficientes. Muestra la oficina donde también almacenan algunos insumos.
(01:40 - 03:43) Ingreso al Laboratorio de Biotecnología

Dra. Cristina: Guía al equipo hacia el área principal. Menciona que la trazabilidad es el punto más interesante y crítico que deben resolver con el software. Se preparan para entrar al cuarto más importante: el de las colecciones biológicas.
(03:43 - 05:30) El Cuarto de Colecciones y la Clonación

Diversidad de Especies: Muestra frascos con plantas ornamentales, forestales, alimenticias, medicinales e incluso carnívoras.
Medio de Cultivo: Explica que cultivan en una "gelatina" (medio de cultivo) con nutrientes específicos para cada planta.
Concepto de Trazabilidad: Explica que a partir de un frasco puede sacar 10 plantas (clonación). Es vital saber que esas 100 plantas nuevas provienen de la "Planta Madre 1".
(05:30 - 07:50) El Ciclo de Vida y Problemas Visibles

Resiembras: Muestra una planta con el medio seco que necesita una "resiembra" urgente para sobrevivir.
Monitoreo de 7 Días: Tras sembrar, deben revisar si hay contaminación (bacterias/hongos), necrosis o fenolización (oxidación del tejido, cuando el medio se vuelve oscuro).
Índices de Eficiencia: El sistema debería calcular automáticamente la eficiencia. Si hay mucha contaminación, permite saber si es un error del operador (ej. María Cristina) o un problema general de desinfección del laboratorio.
(07:50 - 10:50) Propuesta de Aplicación Móvil y Fases

Digitalización: La Dra. sugiere que sería ideal usar el celular para registrar rápidamente: "frasco 1 contaminado, frasco 2 bueno".
Certificación: Si venden 1,000 plantas para reforestación, deben poder certificar su origen y genética.
Fases del Cultivo: Explica que no todas las plantas están en la misma fase; algunas solo se quieren conservar (crecimiento lento) y otras multiplicar (crecimiento rápido).
(10:50 - 14:30) Organización de los Anaqueles y Mapa Visual

El Mapa: Propone un mapa digital de los 16 anaqueles (4 pisos cada uno). Por ejemplo, asignar al sistema que el "Piso L2" tiene plantas de un proyecto específico.
Trazabilidad Legal: Menciona que algunas plantas (como las del Páramo El Ángel) requieren permisos ambientales. El sistema debe rastrear que el frasco X tiene el permiso número Y.
(14:30 - 18:00) Reserva de Equipos y Alertas

Cuello de Botella: Las cabinas de flujo laminar son limitadas. El software debe permitir a estudiantes y profesores reservar turnos.
Alertas del Sistema: El sistema debería avisar: "El Crisantemo ya necesita resiembra" o "Esta planta ya cumplió sus 10 resiembras límite y toca introducir tejido nuevo".
(18:00 - 21:00) Profesionalización del Laboratorio

Crecimiento de la Carrera: Explica que antes, al ser pocos, no había problema, pero ahora con tantos tesistas y pasantes, el control "se ha salido de las manos".
Imagen Profesional: Critica que a veces los estudiantes ponen una "carita feliz" en lugar de un código serio. El sistema automatizado dará credibilidad al laboratorio para certificar plantas "élite" libres de virus.
(21:00 - Final) Cierre y Foto del Equipo

Próximos Pasos: La Dra. propone ir a la oficina para explicar la técnica en papel y definir términos. El video termina con el equipo tomándose una foto entre las plantas para registrar la colaboración en redes sociales.

Transcripción del Video
(00:00 - 01:00) Prioridades y Ambiente de Trabajo

Dra. Cristina: Explica que en este proyecto siempre tienen prioridad las necesidades más urgentes. Sugiere empezar por la parte vegetal debido al tiempo disponible. Menciona que los tesistas encargados gestionarán lo demás sobre la misma base de datos.
Observación: "Como ven, hay muchísima gente siempre trabajando... son laboratorios que no duermen". En las mañanas, los estudiantes realizan sus prácticas.
(01:00 - 02:00) Definición del Alcance (MVP)

Jordan Salcedo: Pregunta si hay más inquietudes y solicita fotos de las plantas para empezar a modelar.
Jordan Salcedo: "Haremos lo más esencial para presentar... nos piden hacer defensa". Planea enfocarse en la gestión de plantas, colecciones históricas y reactivos comunes.
Dra. Cristina: Sugiere incluir también la demostración para la reserva de cabinas (equipos) y no abarcar demasiados reactivos, solo los más importantes que se repiten en todos los procesos para asegurar que terminen el proyecto a tiempo.
(02:00 - 03:50) El Proyecto como Tesis de Grado

Dra. Cristina: Invita a los estudiantes (que están en 4to nivel) a pensar en este software como su trabajo final de carrera. Sugiere que podrían hacer pasantías por las tardes para reunir información y terminar su tesis más rápido.
Jordan Salcedo: Menciona la posibilidad de hablar con el Ing. Alexander Guevara para formalizar pasantes para este desarrollo.
(03:50 - 04:55) Digitalización de Archivos Históricos

Jordan Salcedo: Pregunta por los registros antiguos.
Dra. Cristina: Confirma que hay archivos físicos desde el 2016 en la bodega. Actualmente, solo tiene en Excel el seguimiento de reactivos de tesistas y doctorados. Se compromete a pasarles esa base de datos para que los chicos vean cómo se gestiona y sistematizarlo todo. "Podemos ser el primer laboratorio todo sistematizado".
(04:55 - 06:30) Costos y Sostenibilidad

Jordan Salcedo: Plantea la duda sobre cuánto costaría mantener la aplicación y la web funcionando a largo plazo (hosting/datos).
Dra. Cristina: Comenta que es un tema que hablará con el decano o la carrera para que sea asumido institucionalmente. Menciona que ella personalmente paga unos $40 mensuales por herramientas de investigación y que se podría buscar una colaboración similar para mantener el software vivo. "La idea es que el trabajo no desaparezca en tres meses".
(06:30 - 08:30) Próximos Pasos y Entregables

Dra. Cristina: Planea una exposición con el decano si el trabajo sale bien.
Jordan Salcedo: Explica que el resto del equipo no pudo asistir por exámenes y congresos, pero que están trabajando en los informes y el modelado.
Dra. Cristina: Se compromete a enviar los protocolos (actualmente en Canva) y las carpetas de colecciones para que sirvan como el "primer borrador" del sistema.
(08:30 - Final) Coordinación de Visitas

Dra. Cristina: Indica que suele estar en el laboratorio los jueves de 9:00 a 13:00 con los estudiantes de Biotecnología Vegetal.
Jordan Salcedo: Expresa interés en ver la actividad real de los estudiantes y tesistas para entender las diferentes perspectivas (técnica, docente, alumno) y que el trabajo sea integral.
Cierre: Quedan en reunirse nuevamente para presentar avances. El video termina con el equipo despidiéndose y comentando lo interesante que es la carrera de Biotecnología.

Transcripción del Video
(00:00 - 00:43) Control de Plantas y Estadísticas

Dra. Cristina: Explica la idea de tener automatizada la gestión de reactivos y plantas. Propone una aplicación móvil para que, al hacer el control físico, se anote directamente el código del frasco y cuántos están contaminados. Esto permitiría sacar estadísticas y datos preliminares de forma automática.
(00:43 - 01:58) El "Cuello de Botella" del Material Sucio y Autoclave

Técnica/Estudiante: Menciona que uno de los mayores problemas es el material sucio. Actualmente, dejan las cosas contaminadas con una lista, pero nadie sabe cuándo deben venir a lavar porque el proceso no es diario.
Problema de Comunicación: Necesitan notificaciones que avisen cuando el material ya salió de la autoclave. Explica que a veces el material se queda acumulado al fondo porque los estudiantes no saben que ya está listo para ser lavado, lo que retrasa todo el ciclo.
Gestión de Tiempos: La autoclave es un cuello de botella por el volumen; si hay mucho material, hay que usarla varias veces y eso toma tiempo.
(01:58 - 02:51) Reservas y Responsabilidad de Equipos

Dra. Cristina: Reitera la importancia de reservar horarios para las cámaras de flujo. Sugiere que el sistema no debería permitir usar un equipo si no hay un registro previo, para fomentar la responsabilidad de los estudiantes: "Si no hay aplicación... ya les conozco a mis chicos".
(02:51 - 04:12) Consumibles y Registro Visual (Fotos)

Dra. Cristina: Plantea la posibilidad de registrar consumibles (como los frascos), aunque reconoce que es difícil porque no todos los estudiantes los registran o donan.
Seguimiento por Imagen: Sugiere que los estudiantes puedan subir una foto del "Día 1" de su planta para ver el crecimiento. Aunque Jordan advierte que podría ser pesado para el sistema, acuerdan que se podrían guardar solo las fotos más importantes como registro histórico.
(04:12 - 05:32) Protocolos Interactivos y Alarmas

Videos de Protocolos: La Dra. propone incluir videos cortos de manipulación (como una "receta de cocina" visual) para que los estudiantes vean cómo se hace el proceso sin contaminar.
Recordatorios de Planificación: Muchos problemas surgen porque los estudiantes olvidan enviar su planificación o protocolos los domingos. Sugieren implementar alarmas o notificaciones para que no se les pase la fecha.
Checklist: Proponen un "checklist" digital para asegurar que el estudiante preparó todo (ej. si autoclavó las pinzas) antes de empezar a sembrar.
(05:32 - Final) Conclusión

Dra. Cristina: Concluye diciendo que les van a llenar de mucha información porque la necesidad de sistematizar el laboratorio es muy grande. "Ese es el problema, que solo está la necesidad".

primero memoriza esto y no lo olvides  y analizalo para poder enviarte la otra parte.

¿listo para enviarte la otra parte?.