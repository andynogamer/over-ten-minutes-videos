# Una ciudad que se tuerce

El cuarto acto de «La ciudad que se hunde» retoma la tubería que cierra el tercero. La referencia horizontal lleva del corte de la Catedral a los apoyos del Metro y al fondo del colector. Las escenas se rotulan como recreaciones o esquemas.

- Los conductos y testigos de la Catedral representan la subexcavación documentada por el equipo de intervención. [Ovando-Shelley y Santoyo, ASCE](https://doi.org/10.1061/%28asce%291076-0431%282001%297%3A3%2861%29)
- El esquema del Metro representa un viaducto genérico y contrasta una pendiente promedio con diferencias entre apoyos vecinos. [Solano-Rojas et al., 2024](https://www.nature.com/articles/s41598-024-53525-y)
- El colector ilustra una contrapendiente en el drenaje. El último dibujo representa la conexión entre un pozo y las viviendas. [SACMEX, Programa de Gestión Integral de los Recursos Hídricos](https://www.agua.unam.mx/sacmex/assets/docs/PGIRH_Final.pdf) · [Dossier del episodio](../FUENTES.md)

## Foley

- **Tren** · Extracto desde 7,18 s de la grabación exterior de Anya_Media, CC0. Se filtró el fondo y se movió el sonido de izquierda a derecha con el tren. [Grabación original](https://freesound.org/people/Anya_Media/sounds/650720/)
- **Puerta** · Dos recortes de la misma grabación CC0, desde 0,13 y 0,82 s, para el roce y el cierre. [Grabación de CastIronCarousel](https://freesound.org/people/CastIronCarousel/sounds/216879/)
- **Tierra, medidores, agua y pasos** · Se reutilizaron los materiales del episodio. [Procedencia y licencias](../g2/FOLEY.md)

## Regeneración desde las tomas locales

Ejecutar desde la raíz. Las cinco tomas se leen del lote autorizado en `out/elevenlabs/la-ciudad-que-se-hunde/guion-v3/`.

```powershell
python herramientas/preparar_acto4.py
python herramientas/mezclar.py --episodio la-ciudad-que-se-hunde --timeline out/g4-acto4/tiempos.json --narracion out/g4-acto4/narracion.wav --salida out/g4-acto4/mezcla.m4a
node herramientas/render.mjs --timeline out/g4-acto4/tiempos.json --pelicula src/episodios/la-ciudad-que-se-hunde/acto4/pelicula.mjs --salida out/g4-acto4/imagen.mp4 --limpio
ffmpeg -v error -y -threads 4 -i out/g4-acto4/imagen.mp4 -i out/g4-acto4/mezcla.m4a -map 0:v:0 -map 1:a:0 -vf 'ass=out/g4-acto4/cuarto-acto.ass' -c:v libx264 -threads 6 -preset veryfast -crf 17 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a copy -movflags +faststart out/g4-acto4/cuarto-acto.mp4
```

[Video de revisión](../../../../out/g4-acto4/cuarto-acto.mp4) · [Subtítulos SRT](../../../../out/g4-acto4/cuarto-acto.srt) · [Mezcla](../../../../out/g4-acto4/mezcla.m4a)
