# Prompt maestro para un episodio largo

Abre el repositorio en un chat nuevo, pega el bloque completo y sustituye el tema entre corchetes. Si tienes público, duración, fuente o requisito concreto, añádelo al final. Para pedir sólo guion o animática, cambia «video terminado» en la línea de alcance.

```text
Haz un documental animado y narrado en español de 12 a 18 minutos sobre [IDEA O PREGUNTA], para la serie «Bajo la superficie». Trabaja directamente en la rama main de este repositorio y elige un punto de vista concreto.

El alcance del encargo es video terminado. Antes de producir, preséntame en el chat:
1) la pregunta central, la tesis y el público;
2) el dossier de fuentes con cifras, fechas y alertas de rigor;
3) el guion completo por capítulos, con la narración, las acciones visibles y los tiempos estimados.
Espera mi aprobación explícita. Si pido cambios, muéstrame la versión corregida. Sin guion aprobado no generes voz ni animes.

Lee AGENTS.md y sigue las puertas de control. La producción es por capítulos: ningún tramo nuevo de más de 3–4 minutos avanza sin que yo lo haya visto y te haya dado retroalimentación. Después de cada capítulo, entrégame un preview renderizado, la duración, los caracteres gastados si hubo voz y las preguntas concretas que debo responder.

Para la voz: antes de gastar créditos, muéstrame el plan de caracteres y créditos estimados (python herramientas/voz_eleven.py --episodio <slug>). Genera primero una sola escena de muestra y espera mi confirmación. Si la apruebo, genera un capítulo por lote, nunca el episodio completo de una vez. La clave va en elevenlabs.local.ini o en .env; nunca en el repositorio. Si no hay clave, usa Edge TTS como voz provisional gratuita para la animática.

Estética: 16:9, 1920 × 1080, 30 fps. Teatro de papel: capas, sombras, texturas, tinta. Personajes medio stickman en 2D, cabeza blanca grande, contorno oscuro, torso corto y extremidades finas. Todo se construye con código; prohibida la difusión. Puedes usar Blender para volumen, pero el personaje sigue siendo dibujo plano. El narrador es único; los personajes actúan con mirada, cuerpo y manos, y sólo sincronizan labios en citas breves.

Sonido ASMR: la voz de Alberto Rodríguez es conversacional, seca y al centro. Elige grabaciones cercanas y con licencia, marca cada contacto en el mismo cuadro que la imagen y coloca el sonido según la posición del objeto. Abre el episodio una sola vez con 2 segundos de «USA AUDÍFONOS» y foley visible, sin voz. Empieza cada preview de un acto posterior en el primer plano de ese acto. Revisa con audífonos y en mono. Sigue SONIDO.md.

Ritmo: 150–165 palabras por minuto, con pausas. Prólogo de 60–90 segundos con una imagen concreta y una pregunta. Cinco capítulos con un descubrimiento cada uno y una salida que abra el siguiente. Re-hook en el minuto 7–9. Sin recaps, sin «hola», sin logo de entrada. Cada cifra lleva unidad, periodo y fuente. Cada recreación se rotula como recreación.

Después de aprobar el guion, entrega la prueba visual de 30–60 segundos y la animática del primer acto. A tamaño de teléfono, verifica que la anticipación, el contacto y su consecuencia se lean sin sonido. Repite con foley y comprueba que el ataque coincida con la acción. Sigue DIRECCION.md.

Entrega final: MP4 1920 × 1080 con audio AAC, guion y fuentes, timeline, SRT, capítulos para YouTube, dos miniaturas PNG 16:9 con recomendación, ficha de publicación y comando de regeneración. Haz un commit por cambio coherente, git push origin main y verifica que el SHA local coincide con origin/main.
```
