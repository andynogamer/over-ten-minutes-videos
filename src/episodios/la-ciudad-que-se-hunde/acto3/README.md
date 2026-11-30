# Lo que cede

Tercer acto de «La ciudad que se hunde», montado desde el guion v3. La entrada continúa el corte de suelo del acto anterior. Los manómetros y las dos muestras conservan la referencia entre planos para comparar el ajuste de presión y el descenso.

El mapa ubica el Centro Histórico y señala de forma esquemática la zona al oriente que menciona la narración. La escala de 10 km usa una proyección local. La franja de 35–40 cm/año resume tasas de puntos medidos que reporta [Chaussard et al. (2021)](https://doi.org/10.1029/2020JB020648). El corte de arcilla y la deformación de la tubería son esquemas explicativos. [Dossier del episodio](../FUENTES.md)

El foley reutiliza las grabaciones documentadas para el episodio. Las marcas de contacto, las capas y los desplazamientos estéreo moderados se editan en `herramientas/preparar_acto3.py`. [Procedencia y licencias](../g2/FOLEY.md)

## Regenerar desde las tomas locales

Ejecutar desde la raíz del repositorio. Las cinco tomas autorizadas de Alberto se leen de `out/elevenlabs/la-ciudad-que-se-hunde/guion-v3/`.

```powershell
python herramientas/preparar_acto3.py
python herramientas/mezclar.py --episodio la-ciudad-que-se-hunde --timeline out/g4-acto3/tiempos.json --narracion out/g4-acto3/narracion.wav --salida out/g4-acto3/mezcla.m4a
node herramientas/render.mjs --timeline out/g4-acto3/tiempos.json --pelicula src/episodios/la-ciudad-que-se-hunde/acto3/pelicula.mjs --salida out/g4-acto3/imagen-v2.mp4 --limpio
ffmpeg -v error -y -threads 4 -i out/g4-acto3/imagen-v2.mp4 -i out/g4-acto3/mezcla.m4a -map 0:v:0 -map 1:a:0 -vf 'ass=out/g4-acto3/tercer-acto.ass' -c:v libx264 -threads 6 -preset veryfast -crf 17 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a copy -movflags +faststart out/g4-acto3/tercer-acto.mp4
```

[Video de revisión](../../../../out/g4-acto3/tercer-acto.mp4) · [Subtítulos SRT](../../../../out/g4-acto3/tercer-acto.srt) · [Mezcla](../../../../out/g4-acto3/mezcla.m4a)
