# G2 · La ciudad que se hunde

El primer acto abarca «La grieta» y «La ciudad entre canales» del guion v3. La prueba visual v2 dura 43,40 s y la animática, 3:01,17. La voz provisional se sintetiza por párrafos para conservar el fraseo. Las 43 entradas de imagen se anclan a palabras de esa lectura. La locución tiene 496 palabras y el montaje completo queda en unas 164 palabras por minuto. La animación y el paneo de cada contacto usan el mismo cuadro.

## Referencias publicadas en el canal

- Composición de la maqueta, volumen en cantos, metales y apoyos. [Domino de una tonelada](https://www.youtube.com/shorts/thnD8yrWhAI)
- Inserto de una pieza mecánica y cambio de escala para explicar su efecto. [El auto y la jeringa](https://www.youtube.com/shorts/0jr-Cvykwis)
- Grosor de extremidades, poses, expresiones y circulación de figuras en calles y comercios. [El rumor que vació un banco](https://www.youtube.com/shorts/UiD4GPyDrG4)
- Continuidad de mano y objeto entre general e inserto. [El trato del centavo](https://www.youtube.com/shorts/5TLkUNmWKLE)

Los cielos, relieves, papel, herrajes, reparto y decorados de G2 están dibujados con código. Para la Catedral se añadieron dos campanarios con remates campaniformes, líneas de sillería, nichos y un volumen lateral para el Sagrario. [Catálogo Nacional de Monumentos Históricos Inmuebles, INAH](https://catalogonacionalmhi.inah.gob.mx/consulta_publica/detalle/12451) · [Ficha del Sagrario](https://catalogonacionalmhi.inah.gob.mx/consulta_publica/detalle/12152)

## Regenerar

Desde la raíz, con las dependencias de Python y Node instaladas y FFmpeg en el PATH. La primera orden usa Edge TTS, voz `es-MX-JorgeNeural`, a −2 % de velocidad y tono original. El montaje recorta esperas largas entre frases y deja margen en ambos extremos para conservar los ataques y las terminaciones. Los tiempos se recalculan a partir de la voz y pueden variar si Edge cambia su interpretación.

```powershell
python herramientas/preparar_g2.py
python herramientas/mezclar.py --episodio la-ciudad-que-se-hunde --timeline out/g2-v2/tiempos.json --narracion out/g2-v2/narracion.wav --salida out/g2-v2/mezcla.m4a
node herramientas/render.mjs --timeline out/g2-v2/tiempos.json --pelicula src/episodios/la-ciudad-que-se-hunde/g2/pelicula.mjs --audio out/g2-v2/mezcla.m4a --salida out/g2-v2/primer-acto.mp4 --limpio
$montajeG2 = Get-Content -Raw -Encoding utf8 out/g2-v2/tiempos.json | ConvertFrom-Json
$duracionG2 = ($montajeG2.frames_muestra / $montajeG2.fps).ToString('F6', [Globalization.CultureInfo]::InvariantCulture)
ffmpeg -v error -y -i out/g2-v2/primer-acto.mp4 -t $duracionG2 -map 0:v -map 0:a -c:v libx264 -preset fast -crf 17 -c:a aac -b:a 192k -movflags +faststart out/g2-v2/prueba-visual.mp4
```

## Grabaciones y mapas

Los contactos usan extractos CC0 de las preescuchas públicas de Freesound, recortados y filtrados en mono. Se sitúan en estéreo al mezclar.

- **Papel de la intro y del mapa, y roce en la maqueta del acueducto** · Grabaciones reutilizadas de la [prueba de materiales](../../../../pruebas/materiales/README.md).
- **Suela** · 1,015–1,395 s y 2,17–2,51 s de [Footsteps - Stone, Rock, Concrete, Cement, SecureSubset](https://freesound.org/people/SecureSubset/sounds/813622/).
- **Regla de madera y apoyo del cesto** · 0,804–1,104 s de [Wooden Tap, AidanSounds](https://freesound.org/people/AidanSounds/sounds/704935/).
- **Remo** · 0,40–0,92 s de [Water Paddle Splashing rowing in a canoe, egeexyz](https://freesound.org/people/egeexyz/sounds/702386/).

La geografía esquemática sigue el orden y contorno general de los lagos de S6 y S32. La escala es aproximada. Las calzadas, el albarradón y la ruta de Chapultepec se muestran para orientar al espectador y se apoyan en S9 y S33. El corte del subsuelo exagera el desplazamiento y muestra la compactación en una sección simplificada. [Fuentes del episodio](../FUENTES.md)
