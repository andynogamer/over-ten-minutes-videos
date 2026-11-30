# G2 · La ciudad que se hunde

El primer acto abarca «La grieta» y «La ciudad entre canales» del guion v3. La prueba visual es el fragmento de 53,07 s que va de la intro de audífonos al corte del subsuelo. La animática dura 3:37,10. Ambas piezas llevan voz provisional conversacional en español de México y foley colocado por cuadro. Cada MP4 tiene su SRT.

## Regenerar

Desde la raíz, con las dependencias de Python y Node instaladas y FFmpeg en el PATH. La primera orden usa Edge TTS, voz `es-MX-JorgeNeural`, a −7 % de velocidad y tono original. Los tiempos se recalculan a partir de la voz y pueden variar si Edge cambia su interpretación.

```powershell
python herramientas/preparar_g2.py
python herramientas/mezclar.py --episodio la-ciudad-que-se-hunde --timeline out/g2/tiempos.json --narracion out/g2/narracion.wav --salida out/g2/mezcla.m4a
node herramientas/render.mjs --timeline out/g2/tiempos.json --pelicula src/episodios/la-ciudad-que-se-hunde/g2/pelicula.mjs --audio out/g2/mezcla.m4a --salida out/g2/primer-acto.mp4 --limpio
$montajeG2 = Get-Content -Raw -Encoding utf8 out/g2/tiempos.json | ConvertFrom-Json
$duracionG2 = ($montajeG2.frames_muestra / $montajeG2.fps).ToString('F6', [Globalization.CultureInfo]::InvariantCulture)
ffmpeg -v error -y -i out/g2/primer-acto.mp4 -t $duracionG2 -map 0:v -map 0:a -c:v libx264 -preset fast -crf 17 -c:a aac -b:a 192k -movflags +faststart out/g2/prueba-visual.mp4
```

## Grabaciones y mapas

Los contactos usan extractos CC0 de las preescuchas públicas de Freesound, recortados y filtrados en mono. Se sitúan en estéreo al mezclar.

- **Papel de la intro** · Grabación reutilizada de la [prueba de materiales](../../../../pruebas/materiales/README.md).
- **Suela** · 1,015–1,395 s y 2,17–2,51 s de [Footsteps - Stone, Rock, Concrete, Cement, SecureSubset](https://freesound.org/people/SecureSubset/sounds/813622/).
- **Regla de madera y apoyo del cesto** · 0,804–1,104 s de [Wooden Tap, AidanSounds](https://freesound.org/people/AidanSounds/sounds/704935/).
- **Remo** · 0,40–0,92 s de [Water Paddle Splashing rowing in a canoe, egeexyz](https://freesound.org/people/egeexyz/sounds/702386/).

La geografía esquemática sigue el orden y contorno general de los lagos de S6 y S32. La escala es aproximada. Las calzadas, el albarradón y la ruta de Chapultepec se muestran para orientar al espectador y se apoyan en S9 y S33. El corte del subsuelo exagera el desplazamiento y muestra la compactación en una sección simplificada. [Fuentes del episodio](../FUENTES.md)
