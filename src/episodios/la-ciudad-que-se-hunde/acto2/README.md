# Acto 2 · La salida del valle

Montaje basado en el guion v3. Contiene 25 planos, 57 marcas de foley y subtítulos integrados. La versión de revisión con Alberto dura 1:56,93 y abre directamente en la cuenca. El aviso de audífonos forma parte de la apertura del episodio.

El acto comienza con la lluvia que cae dentro de la cuenca. Pasa por los trabajos de Huehuetoca, la inundación de 1629 y el Gran Canal, y termina con el contraste entre sacar agua por la superficie y bombearla del subsuelo. Los perfiles y secciones son esquemáticos. El tajo y la calle inundada se rotulan como recreaciones. [Fuentes del episodio](../FUENTES.md)

## Regenerar la animática

```powershell
python herramientas/preparar_acto2.py
python herramientas/mezclar.py --episodio la-ciudad-que-se-hunde --timeline out/acto2/tiempos.json --narracion out/acto2/narracion.wav --salida out/acto2/mezcla.m4a
node herramientas/render.mjs --timeline out/acto2/tiempos.json --pelicula src/episodios/la-ciudad-que-se-hunde/acto2/pelicula.mjs --salida out/acto2/imagen.mp4 --limpio
ffmpeg -v error -y -i out/acto2/imagen.mp4 -i out/acto2/mezcla.m4a -map 0:v:0 -map 1:a:0 -vf "ass=out/acto2/segundo-acto.ass" -c:v libx264 -preset veryfast -crf 17 -pix_fmt yuv420p -c:a copy -movflags +faststart out/acto2/segundo-acto.mp4
```

## Regenerar la revisión con Alberto

Usa las cinco tomas de Alberto guardadas en el lote del capítulo 2. El montaje, la mezcla y el render reutilizan esas tomas.

```powershell
python herramientas/preparar_acto2.py --elevenlabs
python herramientas/mezclar.py --episodio la-ciudad-que-se-hunde --timeline out/g4-acto2/tiempos.json --narracion out/g4-acto2/narracion.wav --salida out/g4-acto2/mezcla.m4a
node herramientas/render.mjs --timeline out/g4-acto2/tiempos.json --pelicula src/episodios/la-ciudad-que-se-hunde/acto2/pelicula.mjs --salida out/g4-acto2/imagen.mp4 --limpio
ffmpeg -v error -y -threads 4 -i out/g4-acto2/imagen.mp4 -i out/g4-acto2/mezcla.m4a -map 0:v:0 -map 1:a:0 -vf "ass=out/g4-acto2/segundo-acto.ass" -c:v libx264 -threads 6 -preset veryfast -crf 17 -pix_fmt yuv420p -c:a copy -movflags +faststart out/g4-acto2/segundo-acto.mp4
```

## Foley

La pala y el lápiz son extractos CC0 filtrados y convertidos a mono de 48 kHz. El resto del foley procede de las grabaciones acreditadas en el primer acto.

- **Pala** · Recorte de 0,27 a 2,62 s de [Shovel_dirt.wav, dr19](https://freesound.org/people/dr19/sounds/353907/).
- **Lápiz** · Recorte de 7,96 a 10,45 s de [Pencil Scratches, MrPugles](https://freesound.org/people/MrPugles/sounds/621965/).
- [Grabaciones reutilizadas del primer acto](../g2/FOLEY.md).
