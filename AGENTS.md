# Reglas de producción de «Bajo la superficie»

Este repositorio produce documentales animados de **10 a 20 minutos** para YouTube. La unidad de trabajo es un **episodio**, no un short. Cada episodio vive en `src/episodios/<slug>/` y se produce por capítulos, con puntos de control obligatorios.

## 0. Principio de control de calidad

Un video largo no se produce de una sola pasada. **Ningún tramo nuevo de más de 3–4 minutos de video terminado avanza sin que la persona lo haya visto y haya dado su confirmación o retroalimentación.** Esto aplica al guion, a la animática, a la voz y al máster. Si no hay respuesta, el trabajo se detiene en ese punto; no se supone una aprobación.

Los puntos de control son:

| Puerta | Qué se entrega | Qué se espera |
|---|---|---|
| **G0 · Tema** | Pregunta central, tesis, público, dossier de fuentes y promesa del título | Aprobación del enfoque |
| **G1 · Guion** | Guion completo, desglose por capítulos, fuentes y duración estimada | Aprobación explícita del texto |
| **G2 · Formato** | Prueba visual de 30–60 s y animática del primer acto | Aprobación de estética, ritmo y claridad |
| **G3 · Capítulo** | Preview renderizado de cada capítulo (3–4 min), con voz provisional y subtítulos | Confirmación o correcciones antes de seguir |
| **G4 · Voz** | Plan de caracteres/créditos, muestra de una escena y, después, un capítulo por lote | Confirmación antes de cada gasto |
| **G5 · Máster** | MP4 completo, mezcla, subtítulos, capítulos, miniaturas y ficha de publicación | Aprobación final |

Cada puerta se registra en `REVISION.md` con fecha, versión, enlace al archivo, preguntas concretas y respuesta recibida. Una puerta sin respuesta queda **abierta**; el siguiente capítulo no se produce.

## 1. Aprobación del guion antes de animar

Para cada episodio, incluso si se pide el video terminado, entrega primero el guion escrito completo: narración, acciones visibles, capítulos, tiempos estimados y fuentes. Preséntalo en el chat y espera la aprobación explícita. Si hay ajustes, presenta la versión corregida. Sin guion aprobado no se genera voz ni se anima.

Las pruebas de herramientas o de materiales que no usan escenas, texto ni voz del episodio pueden hacerse aparte. Registra el resultado como prueba técnica. G2 requiere la prueba de 30–60 s del episodio y la animática del primer acto tras G1.

## 2. La regla del audio: confirmar antes de gastar

La voz se genera con ElevenLabs (o con Edge TTS como voz provisional). ElevenLabs **consume créditos por carácter**. Por eso:

1. Ejecuta siempre el plan antes de generar:
   `python herramientas/voz_eleven.py --episodio <slug>`
   Muestra escenas, caracteres y créditos estimados.
2. Presenta ese plan a la persona, junto con la voz, el modelo y la estabilidad.
3. Genera **una sola escena de muestra** y envíala:
   `--escena <id> --confirmar`
4. Si la muestra se aprueba, genera **un capítulo por vez**:
   `--capitulo N --confirmar`
5. Después de cada capítulo, comparte duración, caracteres gastados, enlace al audio y el preview. Espera confirmación antes de seguir.
6. No regeneres tomas ya aprobadas. La caché (`out/elevenlabs/<slug>/cache.sqlite`) evita pagar dos veces el mismo texto.
7. No generes el episodio completo de una sola vez. La herramienta rechaza `--confirmar` sin `--escena` o `--capitulo`.

La clave se guarda en `elevenlabs.local.ini` (ignorado por Git) o en `.env` como `ELEVENLABS_API_KEY`; el ejemplo está en `elevenlabs.example.ini`. Nunca se escribe en el guion, en el README ni en un commit.

## 3. Rigor documental

- **Sin fuente, no hay afirmación.** Toda cifra, fecha, cita o relación causal lleva fuente en `FUENTES.md` y en la ficha del episodio.
- Distingue **hecho medido**, **estimación**, **proyección** y **debate historiográfico**. En pantalla se puede simplificar; en la ficha no.
- No inventes citas textuales. Si una cita no se puede verificar, parafrasea.
- Cuando las fuentes discrepen, usa un rango y dilo: «entre 150.000 y 250.000 habitantes», no una cifra exacta falsa.
- Las recreaciones se rotulan como recreaciones. Los mapas llevan norte, escala y fuente. No se presentan dibujos como documentos reales.
- Si un dato es sensible (muertos, conflicto, política), atribuye la cifra y evita convertir una hipótesis en causa dictaminada.
- Revisa específicamente los datos que suelen circular mal: porcentajes de agua, tasas de hundimiento, causas de colapsos, cifras de víctimas.

## 4. Reglas de escritura y ritmo

- **Duración objetivo:** 12–18 minutos. El corte de 15 minutos es el estándar; 20+ sólo si el tema tiene cinco actos reales.
- **Velocidad:** 150–165 palabras por minuto, con pausas. Un guion de 15 minutos ronda 2.100–2.400 palabras. No se acelera la voz para meter más texto; se recorta.
- **Apertura:** los primeros 30 segundos muestran una imagen concreta y una pregunta; no hay saludo, logo ni «en este video vamos a ver». El título y la promesa se cumplen antes del minuto 2.
- **Arquitectura:** 5–6 capítulos, cada uno con una pregunta, un descubrimiento y una salida que abre el siguiente. Nada de «y luego»; usa «por eso», «hasta que», «pero».
- **Cada 60–90 segundos** debe cambiar algo: una imagen, un dato, una escala, una consecuencia. Cada 2–3 minutos hay un mini-pago.
- **Nada de recaps.** No repitas lo que el espectador acaba de ver. Si un dato ya se entendió, no vuelvas a explicarlo.
- **Una sola voz.** El narrador cuenta desde fuera. Los personajes actúan con mirada, cuerpo y manos; sólo citas breves sincronizan labios.
- **Objeto espina.** Cada episodio tiene un objeto o imagen que vuelve (una grieta, una moneda, un recibo, una llave) y que el espectador puede seguir de principio a fin.
- **Cierre:** vuelve a la imagen inicial, responde la pregunta y deja una consecuencia que el espectador pueda contarle a alguien.

## 5. Reglas visuales

- **16:9, 1920 × 1080, 30 fps.** Nada de vertical salvo que se pida un corte para redes.
- **Personajes medio stickman** en 2D: cabeza blanca grande, contorno oscuro, torso corto, extremidades finas, manos y pies pequeños. Se conservan proporciones entre planos.
- **Decorado de papel**: capas, sombras, texturas, bordes recortados. Los objetos y la arquitectura se construyen con código. Se puede usar Blender para volumen, pero el personaje sigue siendo dibujo plano.
- **Imagen hecha con código.** Prohibida la difusión (ImageGen, Stable Diffusion, Midjourney, video generativo) para fondos, personajes, texturas, bocetos o fotogramas. Antes del render se comprueba el origen de cada recurso.
- **Cámara:** un movimiento por escena; lento, con causa. Se corta con una acción o una forma compartida. No hay cámara temblorosa ni zooms gratuitos.
- **Actuación y montaje:** marca anticipación, contacto y consecuencia en cuadros. Conserva el punto de agarre y la dirección de pantalla al cortar. Revisa el tramo sin sonido y comprueba el cuadro anterior, el del contacto y el posterior. Consulta [DIRECCION.md](DIRECCION.md).
- **Mapas y cortes:** geografía fija, una sola variable cambia; norte, escala y fuente. En un corte, las capas se leen de arriba abajo y el agua se distingue por color y textura.
- **Texto en pantalla:** una idea por rótulo. Cifras grandes, unidad y comparación. Nada de párrafos. La tipografía es Fraunces para títulos, Archivo para texto, IBM Plex Mono para datos.
- **Subtítulos:** no se quema el texto completo. Se entrega `subtitulos.srt` para YouTube. Sólo se queman citas breves, términos o traducciones cuando aportan.
- **Accesibilidad:** contraste alto, cuerpo mínimo equivalente a 24 px en 1080p, nada de destellos, todo legible a 720p.

## 6. Sonido: ASMR de efectos, voz normal

- **La voz no se susurra.** Alberto Rodríguez habla normal, seca y al frente. Si una toma suena susurrada, se descarta.
- **El ASMR viene de los efectos:** usa grabaciones cercanas y con licencia para los contactos principales. Edita una toma por acción en el mismo reloj que la imagen. Reserva la síntesis para maquetas y refuerzos puntuales. Consulta [`SONIDO.md`](SONIDO.md).
- **Intro obligatoria:** el episodio abre una sola vez con 2 s de «USA AUDÍFONOS», sin voz, con foley binaural. Los previews que empiezan en un acto posterior abren con el primer plano de ese acto.
- **Cada efecto tiene causa y posición:** marca dónde y cuándo se produce, qué material interviene y cuándo termina. Conserva el ataque y la cola natural que permite el corte. Usa posición estéreo moderada y deja pausas de escucha.
- **Mezcla:** voz a −16 LUFS integrados y −1,5 dBTP; ASMR 6–10 dB por debajo durante la voz y 0–4 dB por debajo en pausas; música mínima.
- **Compatibilidad:** se revisa con audífonos (obligatorio) y en altavoz de teléfono (mono). Si en mono desaparece un efecto o la voz, hay cancelación de fase.
- **Cansancio:** si a los 5 minutos el oído se cansa, se bajan agudos, se reduce la compresión o se espacian los efectos.
- El silencio es una herramienta: se usa para mirar una consecuencia, no para rellenar.

## 7. Publicación

- **Título:** 45–65 caracteres, con el sujeto concreto y la consecuencia. Sin mayúsculas gritadas. La promesa se cumple en el video.
- **Miniaturas:** dos opciones 16:9, código, una idea y 3–5 palabras. Se prueba a tamaño de móvil y en blanco y negro. Se recomienda una y se explica por qué.
- **Descripción:** 2–3 párrafos, capítulos con marca de tiempo, fuentes principales y 3–5 hashtags. Sin relleno de palabras clave.
- **Capítulos:** el primero en 0:00; 5–7 en total; títulos de 2–5 palabras.
- **Pantalla final:** 20 segundos, siguiente episodio, sin créditos largos.

## 8. Flujo técnico

1. Investigar y escribir `FUENTES.md` y `GUION.md`.
2. Aprobar G0 y G1.
3. Construir la prueba visual y la animática del primer acto (G2).
4. Generar voz provisional gratuita (Edge) para la animática; la definitiva se aprueba en G4.
5. Producir por capítulos: escenas → render del capítulo → revisión G3 → correcciones.
6. Mezclar, subtitular, capitular, miniaturas y máster (G5).
7. Commit por cambio coherente y `git push origin main`. Verifica `git rev-parse HEAD` contra `git ls-remote origin refs/heads/main`.

## 9. Entregables de un episodio

- MP4 1920 × 1080, 30 fps, audio AAC 48 kHz.
- `GUION.md` con narración, capítulos y fuentes.
- `palabras.json`, `tiempos.json`, `subtitulos.srt`.
- `mezcla.m4a` y, si se puede, `narracion.wav`.
- Dos miniaturas PNG y `PUBLICACION.md`.
- `REVISION.md` con las puertas y la respuesta recibida.
- Comando exacto de regeneración.

## 10. Lo que no se hace

- No se produce un video de 15 minutos sin puntos de control.
- No se genera voz pagada sin plan y confirmación.
- No se usa una cifra sin fuente.
- No se inventan escenas “documentales” ni se presentan recreaciones como archivo.
- No se copia música o imágenes de terceros sin licencia.
- No se hace un recap de 60 segundos al empezar el capítulo 2.
- No se promete «detener» un proceso físico que no se puede detener; se explica qué sí se puede hacer.
