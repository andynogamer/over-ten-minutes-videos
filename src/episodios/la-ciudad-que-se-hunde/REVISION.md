# Revisión y puertas · La ciudad que se hunde

Cada puerta se cierra con una respuesta explícita de la persona. Una puerta abierta detiene la producción del siguiente tramo.

## Estado

| Puerta | Entregable | Estado | Fecha | Respuesta |
|---|---|---|---|---|
| **G0 · Tema** | Dossier histórico y científico, tesis, público | Cerrada | 2026-11-29 | Aprobado el enfoque para el piloto |
| **G1 · Guion** | [Guion v3](GUION.md) de 13:30 estimados y [fuentes](FUENTES.md) | **Cerrada** | 2026-11-29 | «Sí, ya apruebo el guion» |
| **G2 · Formato** | [Prueba visual](../../../out/g2-v2/prueba-visual.mp4) de 43 s y [animática](../../../out/g2-v2/primer-acto.mp4) de 3:01 · G2 v2 | **Abierta** | 2026-11-29 | La persona pidió rehacer la v1 por detalle, estilo, ritmo y tono. La v2 está en revisión. |
| **G3 · Capítulo** | Preview de cada capítulo | Bloqueada por G2 | — | — |
| **G4 · Voz** | Plan de caracteres, muestra, capítulos | Muestra generada | 2026-11-29 | 231 caracteres; pendiente de escucha |
| **G5 · Máster** | MP4, mezcla, SRT, miniaturas | Bloqueada | — | — |

## G1 · Preguntas para el guion

La persona aprobó explícitamente la v3 el 29 de noviembre de 2026 y pidió comenzar ambas piezas de G2, con voz normal y ASMR en los efectos.

## G2 · Formato v2

La persona pidió rehacer el primer acto con el detalle y la actuación del taller de Shorts, más acción dentro de las tomas y mayor cuidado del fraseo. Compartió el canal Sentido Cognitivo para identificar referencias publicadas. La v1 queda como antecedente del montaje.

- [Prueba visual de 43 s](../../../out/g2-v2/prueba-visual.mp4) · Plaza, paso, regla, caseta y modelo del subsuelo.
- [Animática de 3:01](../../../out/g2-v2/primer-acto.mp4) · Narración completa de «La grieta» y «La ciudad entre canales», a partir del guion v3 aprobado.
- [Comandos de regeneración, referencias y licencias del foley](g2/README.md). Ambas piezas tienen voz Edge provisional en español de México y SRT separado.

1. ¿La plaza, los personajes y los insertos recuperan el acabado del canal?
2. ¿Se sienten naturales el tono y las pausas de la voz, y las acciones se alcanzan a leer?
3. ¿Apruebas esta versión del formato para pasar al preview del primer capítulo?

## G4 · Plan de audio

Se completa al ejecutar:

```powershell
python herramientas/voz_eleven.py --episodio la-ciudad-que-se-hunde
```

| Concepto | Valor |
|---|---|
| Voz | Alberto Rodríguez (`l1zE9xgNpUTaQCZzpNJa`) |
| Modelo | `eleven_multilingual_v2` |
| Estabilidad | 0,5 |
| Caracteres del episodio | ~12.132 |
| Créditos estimados | ~12.132 (1 carácter = 1 crédito) |
| Muestra propuesta | Escena `frio-01` (prólogo, 231 caracteres) |
| Coste de la muestra | ~231 créditos |
| Muestra generada | 2026-11-29 · 16,63 s · 43 palabras |
| Estado | Pendiente de escucha y aprobación |

**Nota de la clave:** la clave actual permite Text to Speech (la muestra se generó), pero no `user_read`; por eso `--cuenta` devuelve 401. Para consultar créditos disponibles hay que añadir el permiso **User Read** en ElevenLabs. No es necesario para generar voz.

**Regla:** no se genera la muestra hasta que la persona lo autorice. No se genera un capítulo hasta que apruebe la muestra. No se genera el episodio completo de una vez.

## Bitácora

### 2026-11-29

- La persona pidió refinar el formato por la calidad de la animación y de los efectos ASMR. Se entregó una [prueba técnica de 12 s](../../../out/materiales/muestra-materiales.mp4), sin escenas ni voz del piloto. La persona confirmó que se siente el peso de la piedra y que el ASMR general es el que buscaba. El arrastre quedó demasiado a la izquierda durante el desplazamiento.
- En la [v2 de la prueba técnica](../../../out/materiales/muestra-materiales-v2.mp4), el arrastre acompaña a la piedra hacia el centro. La prueba formal de G2 sigue pendiente de G1.
- La persona aprobó la v2 de la prueba técnica y pidió empezar con el primer tema. Se presentó el guion v2 de La ciudad que se hunde para aprobación.
- La persona pidió una edición especializada en español para el público de México. Se presentó el guion v3 para su lectura y aprobación.

- Se cerró G0 con dos dossiers: histórico y científico.
- Se escribió el guion completo y el desglose de 34 escenas.
- Se construyó el motor 16:9 y seis escenas de la apertura.
- Se renderizó una prueba visual de 24 s con intro de audífonos.
- La clave de ElevenLabs del repositorio anterior devolvió **401**: estaba vencida. Se añadió una nueva; la muestra del prólogo se generó (231 caracteres, 16,63 s).
- Se implementó el diseño ASMR: intro binaural de audífonos, foley por escena, sala decorrelacionada, ensanchado mid/side y mezcla estéreo.
- Se reescribió la apertura como una secuencia de cuatro planos (plaza viva, grieta, torre en obra, mujer y plaza) para que no parezca una diapositiva.
- Se redujo la intro de audífonos a 2 s y se subió la presencia del ASMR.
- Se generó `out/muestra-asmr.mp4` (21,13 s) con la voz de Alberto y el diseño ASMR, pendiente de escucha.
- La clave nueva no tiene permiso `user_read`: `--cuenta` falla, pero la síntesis funciona.

## Cómo se registra una respuesta

Copia la respuesta de la persona en la tabla, con fecha y la decisión concreta. Si pide cambios, escribe la versión nueva y vuelve a abrir la puerta. No se interpreta el silencio como aprobación.
