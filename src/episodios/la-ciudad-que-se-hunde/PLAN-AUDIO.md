# Plan de voz · La ciudad que se hunde

Guion v3 aprobado. Voz de Alberto Rodríguez con `eleven_multilingual_v2`, idioma `es`, estabilidad 0,43, similitud 0,75 y estilo 0,12. Cada toma corresponde a un párrafo. La alineación de ElevenLabs vuelve a colocar los cortes de imagen, los contactos y los subtítulos.

## Dirección del primer acto

- **La mujer y la grieta.** Empezar con la cercanía de una escena cotidiana. Dejar respirar el apoyo del zapato y sostener la curiosidad en la pregunta.
- **El pozo y la arcilla.** Explicar con calma. Dar peso a «presión» y «se comprime» para que cada verbo coincida con el cambio visible.
- **La ciudad entre canales.** Recuperar energía al abrir el mapa, separar los nombres de los lagos y mantener claridad en «Nezahualcóyotl» y «Chapultepec».
- **El suministro interrumpido.** Entrar con gravedad contenida. Hacer espacio tras el corte del acueducto y pasar a la inundación con una cadencia firme.
- **Mezcla.** Voz seca y centrada, filtro de graves a 70 Hz y compresión suave 1,5:1. Objetivo de −16 LUFS y techo de −1,5 dBTP para la mezcla. Los pasos, la madera y el remo conservan posiciones propias.

## Presupuesto

- Guion completo · **10.073 caracteres** en 26 tomas.
- Primer acto · **2.750 caracteres** en 7 tomas.
- Muestra de la apertura, `v3-t01-p01` · **298 caracteres** ya sintetizados. La [muestra mezclada](../../../out/g4-acto1/muestra/muestra-alberto.m4a) dura 22,93 s con la intro. Mide −16,0 LUFS y −4,4 dBTP.
- Primer acto generado · **2.452 caracteres nuevos** en seis tomas, con los 298 de la muestra reutilizados de caché. Los créditos se estiman a razón de uno por carácter y se liquidan según la cuenta. [Precios de ElevenLabs](https://elevenlabs.io/pricing?price.section=automatic_dubbing)

## Comandos

```powershell
python herramientas/preparar_voz_episodio.py
$guionVoz = 'out/elevenlabs/la-ciudad-que-se-hunde/guion-v3.json'
python herramientas/voz_eleven.py --episodio la-ciudad-que-se-hunde --guion $guionVoz --capitulo 1
```

Tras aprobar la muestra y autorizar el lote:

```powershell
python herramientas/voz_eleven.py --episodio la-ciudad-que-se-hunde --guion $guionVoz --capitulo 1 --confirmar
python herramientas/preparar_g2.py --elevenlabs
python herramientas/mezclar.py --episodio la-ciudad-que-se-hunde --timeline out/g4-acto1/tiempos.json --narracion out/g4-acto1/narracion.wav --salida out/g4-acto1/mezcla.m4a
node herramientas/render.mjs --timeline out/g4-acto1/tiempos.json --pelicula src/episodios/la-ciudad-que-se-hunde/g2/pelicula.mjs --audio out/g4-acto1/mezcla.m4a --salida out/g4-acto1/primer-acto.mp4 --limpio
```

Revisión del acto 1 en un solo [MP4](../../../out/g4-acto1/primer-acto.mp4), con [SRT separado](../../../out/g4-acto1/primer-acto.srt). Duración 3:17,63. El siguiente acto espera la respuesta de la persona.

## Regenerar la segunda mezcla con la voz y la imagen existentes

\`\`\`powershell
python herramientas/editar_foley_acto1.py
python herramientas/mezclar.py --episodio la-ciudad-que-se-hunde --timeline out/g4-acto1/tiempos-sonido-v2.json --narracion out/g4-acto1/narracion.wav --salida out/g4-acto1/mezcla-sonido-v2.m4a
ffmpeg -v error -y -i out/g4-acto1/primer-acto.mp4 -i out/g4-acto1/mezcla-sonido-v2.m4a -map 0:v:0 -map 1:a:0 -c copy -movflags +faststart out/g4-acto1/primer-acto-sonido-v2.mp4
\`\`\`

[Diseño de efectos y grabaciones](g2/FOLEY.md) · [Primer acto, mezcla v2](../../../out/g4-acto1/primer-acto-sonido-v2.mp4)

## Subtítulos de revisión del acto 1

\`\`\`powershell
python herramientas/subtitulos_revision.py
ffmpeg -v error -y -i out/g4-acto1/primer-acto-sonido-v2.mp4 -vf "ass=out/g4-acto1/primer-acto-subtitulado.ass" -c:v libx264 -preset veryfast -crf 17 -pix_fmt yuv420p -c:a copy -movflags +faststart out/g4-acto1/primer-acto-subtitulado.mp4
\`\`\`

## Presupuesto del acto 2

«La salida del valle» suma 1.606 caracteres en cinco tomas. El costo estimado es de 1.606 créditos con el ajuste aprobado de Alberto. El lote fue autorizado y se sintetizaron cinco tomas. La entrega dura 1:56,93 con Alberto y subtítulos integrados. [Acto 2](../../../out/g4-acto2/segundo-acto.mp4) · [Pasos de montaje](acto2/README.md)

## Voz del acto 3

«Lo que cede» se sintetizó con Alberto en cinco tomas de 376, 313, 520, 440 y 572 caracteres. El plan previo calculó 2.221 caracteres para el lote autorizado. En la primera parte, el fraseo acompaña la separación entre la presión del agua y la carga entre partículas. Las pausas entre tomas dejan respirar el cambio de material. El cierre conserva una entrega sobria al pasar de la medición a la grieta y la tubería. [Mezcla](../../../out/g4-acto3/mezcla.m4a) · [Pasos de montaje](acto3/README.md)

## Voz del acto 4

«Una ciudad que se tuerce» se sintetizó con los mismos ajustes de Alberto. El lote autorizado suma 2.009 caracteres en cinco tomas de 449, 266, 488, 404 y 402 caracteres. La primera toma entra sobre la tubería del acto anterior y el fraseo sigue la acción de retirar, medir y comparar. El cierre pasa del roce de una puerta al abasto de las viviendas. [Mezcla](../../../out/g4-acto4/mezcla.m4a) · [Pasos de montaje](acto4/README.md)

## Voz del acto 5

«Qué se puede cambiar» se sintetizó en cuatro tomas de 369, 333, 439 y 346 caracteres, para un total autorizado de 1.487. La voz conserva los ajustes de Alberto. El cierre deja tres segundos para que aparezca el lago y una pantalla final de veinte segundos con oleaje. [Mezcla](../../../out/g4-acto5/mezcla.m4a) · [Pasos de montaje](acto5/README.md)
