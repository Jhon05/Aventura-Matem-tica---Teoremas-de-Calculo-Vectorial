# Aventura Matemática · Platformer Vectorial

Esta versión reemplaza la pantalla estática generada antes por un **juego de plataforma 2D** inspirado en la lógica de los juegos clásicos de correr y saltar, pero con identidad propia y sin copiar personajes protegidos.

## Qué cambió

- El personaje ahora **corre, salta, cae por gravedad y sube plataformas**.
- Hay mundo lateral con cámara, suelo, plataformas, monedas, bloques de pregunta y castillo final.
- Los guardianes se comportan como enemigos: el estudiante debe **pisarlos desde arriba** para abrir una pregunta.
- Si responde bien, el guardián se retira.
- Si responde mal, el guardián permanece y el personaje rebota/retrocede.
- El castillo se abre al responder 10 preguntas.
- La nota se calcula sobre 5.0.
- Incluye MathJax, banco de preguntas, reporte final y SCORM básico.

## Controles

- `←` / `→` o `A` / `D`: correr.
- `Espacio`, `W` o `↑`: saltar.
- En móvil/tablet aparecen botones táctiles.
- Pisa guardianes o golpea bloques de pregunta para responder.

## Uso

Abre `index.html` en navegador o súbelo a GitHub Pages.

Para Brightspace/SCORM, conserva:

- `imsmanifest.xml`
- `index.html`
- `styles.css`
- carpeta `src/`

## Nota técnica

Los navegadores no permiten activar pantalla completa automáticamente sin un clic del usuario. Por eso el botón inicial solicita pantalla completa. También hay una opción para probar sin pantalla completa.


## Mejoras en esta versión

- Avatar principal reemplazado por un **dragón** más visible.
- Las preguntas muestran **pistas paso a paso**.
- El modal de preguntas incluye **diagramas SVG con estilo Wolfram/Mathematica** para campos vectoriales, regiones planas y superficies 3D.
- Se conserva el banco de preguntas anterior y la mecánica de plataforma.


## Ajuste adicional solicitado

- Las imágenes de las preguntas ahora priorizan un **estilo tipo Wolfram Alpha / Wolfram Mathematica**, especialmente en los ejercicios de campos vectoriales.
- Se añadió el módulo `src/wolfram_diagrams.js`, que genera diagramas SVG de alta calidad con estética similar a `VectorPlot`.
- El sistema sigue mostrando **solo una pregunta a la vez**.


## Ajustes finales solicitados

- Las gráficas 3D dentro de las preguntas ahora son **más grandes**.
- Se redujo el **texto explicativo lateral**, para priorizar la visualización.
- Cada **caja** o **guardián** activa **solo una pregunta** en toda la partida; no repite preguntas al volver a golpearlo.


## Ajuste del visor 3D

- Se rediseñó la proyección del visor 3D para que cada figura se **ajuste automáticamente a la ventana** sin cortarse.
- El **cilindro 3D** fue rehecho con una vista más limpia y menos deformada.
- El canvas interno del visor fue ampliado y se conserva el conjunto completo de controles: **giro, inclinación, zoom y pausa**.


## Mejora de avatares

- El avatar principal ahora tiene un estilo **más serio y adulto**, con silueta más definida, alas oscuras, armadura y rasgos menos infantiles.
- Los guardianes salvajes también fueron rediseñados con apariencia más sobria y agresiva: **lobo, jabalí, pantera y zorro**.
- Se usó una paleta menos caricaturesca y formas más angulares para que el juego se vea menos infantil.


## Ajuste de nota

- La nota ahora inicia en **0.0**.
- Cada respuesta correcta suma **+0.2**.
- Cada respuesta incorrecta resta **−0.1**.
- La nota nunca baja de **0.0** ni sube de **5.0**.
- El reporte final y el envío SCORM usan esta nota acumulada.


## Versión Bestias Mitológicas

- Los guardianes normales fueron reemplazados por **bestias mitológicas**.
- Si respondes bien a una bestia normal, esta se desliza fuera del camino y aparecen **dos bestias élite más grandes**.
- Las bestias élite **persiguen al avatar** y activan preguntas de dificultad **avanzada**.
- El banco de preguntas ahora prioriza niveles **medio y avanzado**, y las élite priorizan **avanzado/final**.
- El **castillo** fue movido mucho más lejos para alargar la misión.


## Fix de transición entre mundos

- Se corrigió el error que impedía viajar al siguiente mundo al tocar el castillo abierto.
- Ahora el portal del castillo activa correctamente la función de transición.
- Se añadió una **pantalla de transición** con el nombre del nuevo mundo y su misión.
- Se reposiciona al dragón al inicio del nuevo mundo con invulnerabilidad breve.


## Ajuste de retroalimentación y opciones

- La retroalimentación ahora muestra explícitamente la **respuesta correcta**.
- Se corrigió el LaTeX en la sección “Idea de la cuenta”.
- Las fórmulas de Green, Stokes y Gauss ahora se muestran con mejor MathJax.
- En preguntas de selección múltiple, la opción correcta se ubica en una **posición aleatoria** cada vez que aparece la pregunta.


## Fix adicional de retroalimentación y preguntas lógicas
- Se corrigió el LaTeX de la retroalimentación para que MathJax renderice correctamente.
- Al responder una opción múltiple, la opción correcta queda marcada en verde.
- Se variaron las preguntas tipo I–IV para evitar el patrón repetido VVVF.


## Ajuste de cajas, bestias y dragón gigante

- Cada caja ahora activa **una sola pregunta**. Si se falla, la caja queda usada y no vuelve a preguntar.
- Cuando una bestia es vencida, **se desliza**, pero no desaparece definitivamente: reaparece en otro lugar aleatorio del mapa.
- Las bestias reaparecidas pueden volver a generar preguntas si el dragón cae encima.
- Cuando el dragón está grande por la seta roja, puede **empujar bestias** y enviarlas a otro punto del mapa sin abrir pregunta.


## Ajuste solicitado: guardianes, monedas y anulación

- Las criaturas ahora se dibujan como guardianes dracónicos, con rostro, cuernos, alas, cola, manos, pies y garras más cercanos al avatar.
- Cada vez que el estudiante alcanza un múltiplo de 50 monedas, recibe **+0.1** en la nota, con aviso visual en pantalla.
- El informe registra la bonificación total obtenida por monedas.
- Se mantiene el máximo de **5 bloqueos**; al llegar a 5, el juego termina, la nota queda en **0.0** y el informe queda marcado como **QUIZ ANULADO**.


## Colores por mundo y dificultad visual

- Los guardianes cambian de paleta según el mundo: verde/esmeralda en el valle, rojo/naranja en el volcán y azul/morado en el templo.
- Si el estudiante responde mal una pregunta de una criatura, esa criatura crece, brilla, se vuelve más llamativa y aumenta un poco su velocidad.
- Algunas criaturas cercanas también muestran enfurecimiento visual para aumentar la presión del nivel.


## Fix de botón, controles y color de criaturas
- Se reforzó el botón **Comprobar** en preguntas numéricas con evento directo, evento delegado y tecla Enter.
- Los controles táctiles ahora son una cruceta de cuatro direcciones: arriba, abajo, izquierda y derecha.
- En celular, tablet o iPad los controles táctiles se muestran automáticamente y el HUD se adapta mejor.
- Los monstruos cambian a colores complementarios al paisaje y distintos al verde del dragón: violeta/magenta en Valle, cian/turquesa en Volcán y naranja/ámbar en Tormenta.


## Fix de respuesta y botón continuar

- Se corrigió el bloqueo que ocurría al responder correctamente.
- El problema era que se llamaba `addCoins(...)` pero esa función no estaba definida en esta compilación.
- Ahora el botón **Continuar jugando** vuelve a aparecer después de responder.
- El panel de retroalimentación se desplaza automáticamente para mostrar la respuesta y el botón.
- Se conserva la regla: por cada **50 monedas**, se suma **+0.1** a la nota y aparece un aviso visual.


## Empuje suave de monstruos enfurecidos

- Cuando una criatura crecida toca al dragón por el lado, ya no lo teletransporta.
- Ahora el dragón se desliza lentamente unos 20 pasos, con invulnerabilidad breve.
- Si el empuje lo mandaría fuera del mapa, la criatura lo lanza automáticamente hacia el lado opuesto.
- Durante el deslizamiento, el jugador no puede cancelar el empuje con las teclas o controles táctiles.


## Monstruo volador por doble error

- Si el dragón se equivoca dos veces con el mismo monstruo, este crece aproximadamente al doble.
- El monstruo entra en modo furia voladora: alas grandes, aura, más velocidad y persecución vertical.
- El monstruo volador puede lanzar lentamente al dragón hacia arriba o hacia abajo.
- El monstruo volador sube y baja por el mapa persiguiendo al dragón.
- Si el dragón intenta caerle encima sin estar grande y rápido, el monstruo lo esquiva.
- Para vencerlo y abrir pregunta se necesita la seta roja y suficiente velocidad horizontal antes de caer encima.


## Modo vuelo: preguntas y reducción de monstruos

- El modo vuelo ahora dura **60 pasos**.
- En modo vuelo, si el dragón golpea un monstruo volador o un monstruo del piso, aparece la pregunta.
- Si responde correctamente, el monstruo volador deja de volar, pierde la furia, vuelve a tamaño pequeño y es lanzado lentamente a otro punto del mapa.
- Los monstruos voladores siguen requiriendo modo vuelo para poder abrir la pregunta.


## Sistema de puntos, nota final y preguntas aleatorias

- Las preguntas ahora pueden generar variantes numéricas dinámicas para evitar repetición mecánica.
- Durante el juego aparecen **puntos**:
  - respuesta correcta: **+5 puntos**;
  - respuesta incorrecta: **−3 puntos**.
- La nota final se calcula por regla de tres: **aciertos / preguntas totales**.
- El máximo de nota depende del mundo alcanzado:
  - si no termina Mundo 1: máximo **3.0**;
  - si queda en Mundo 2: máximo **4.0**;
  - si llega a Mundo 3: máximo **5.0**.
- El modo vuelo da bono: **+0.1 por activación**, hasta máximo **+0.5**, sin superar el máximo permitido por mundo.
- Las cajas de poderes nunca se desactivan.
- Todo monstruo vencido desaparece del juego.


## Ajuste de cajas y enfurecimiento específico

- Cada caja activa **una sola pregunta** en toda la partida.
- La caja queda usada desde el primer golpe, aunque el estudiante falle.
- Si la pregunta de caja se responde correctamente, libera su poder una sola vez.
- Las preguntas de caja ya no enfurecen monstruos al azar.
- Si se responde mal una pregunta de monstruo, solo se enfurece **ese monstruo específico**.
- Las preguntas V/F parciales también solo afectan al monstruo específico que generó la pregunta.


## Nombres de mundos por teorema

- Mundo 1: **Teorema de Green**.
- Mundo 2: **Teorema de Stokes**.
- Mundo 3: **Teorema de divergencia de Gauss**.
- Se actualizaron subtítulos, misiones, mensajes e informe para usar nombres alusivos a cada teorema.


## Nombres de mundos ajustados

- Mundo 1: **Valle Celeste de Green**.
- Mundo 2: **Cuevas del Volcán de Stokes**.
- Mundo 3: **Templo de las Tormentas de Gauss**.
- Se conservó el estilo de nombres anterior, pero cada mundo ahora menciona el teorema correspondiente.


## Cajas reutilizables

- Las cajas de poder ya no se desactivan.
- Si el dragón responde bien una pregunta de caja, la caja libera el poder y sigue disponible.
- Si el dragón falla una pregunta de caja, la caja también sigue disponible.
- Visualmente ya no aparece el símbolo ✓ en las cajas; siempre conservan su etiqueta ROJA/AZUL.


## Ajuste fino de cajas y monstruos voladores

- Las cajas siguen activas permanentemente.
- Cada vez que el dragón golpea una caja, se genera **solo una pregunta por ese toque**.
- Para volver a generar otra pregunta con la misma caja, el dragón debe separarse y volver a golpearla.
- Cuando se vence un monstruo volador, ahora se ve claramente la secuencia:
  1. pierde la furia,
  2. deja de volar,
  3. cae lentamente,
  4. se desliza en el suelo,
  5. desaparece del juego.


## Corrección de máximo de nota por mundo

- Mundo 1 mantiene máximo **3.0**, incluso si el castillo ya está abierto y todavía no se ha entrado al siguiente mundo.
- Mundo 2 mantiene máximo **4.0**.
- Mundo 3 mantiene máximo **5.0**.
- El HUD de “Máx.” ahora refleja estrictamente el mundo actual.


## Versión plana para GitHub

Esta versión está preparada para subir a GitHub sin carpetas internas.

Archivos principales:
- `index.html`
- `styles.css`
- `game.js`
- `questions.js`
- `questions_override.js`
- `wolfram_diagrams.js`
- `scorm.js`
- `imsmanifest.xml`
- `.nojekyll`

Para publicar en GitHub Pages:
1. Crea un repositorio nuevo.
2. Sube todos estos archivos directamente en la raíz del repositorio.
3. Activa GitHub Pages desde `Settings > Pages`.
4. Selecciona la rama principal y la carpeta raíz `/`.
5. Abre la URL generada por GitHub Pages.
