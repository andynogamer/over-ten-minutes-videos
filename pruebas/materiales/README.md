# Prueba de materiales

Doce segundos para evaluar el dibujo con código y la sincronía de foley. Empieza con dos segundos de «USA AUDÍFONOS». Luego una mano retira una tarjeta, empuja una piedra y un plano de detalle muestra una gota abriendo ondas. La voz entra en la prueba del episodio tras G1.

- **0:02–0:05** · Revisa si se entiende que la mano retira la tarjeta y el sonido sigue su desplazamiento.
- **0:05–0:08** · Revisa la unión mano–piedra y escucha cómo el roce viaja de la izquierda al centro entre los cuadros 181 y 196 (0:06,03–0:06,53).
- **0:08–0:12** · Revisa la gota a la derecha y la pausa para ver las ondas. La primera onda empieza en el cuadro 288, al comenzar el clip de agua.

## Regenerar

Desde la raíz con las dependencias del proyecto y FFmpeg:

```powershell
python herramientas/mezclar.py --episodio la-ciudad-que-se-hunde --timeline pruebas/materiales/tiempos.json --solo-foley --salida out/materiales/foley-v2.m4a
node herramientas/render.mjs --timeline pruebas/materiales/tiempos.json --pelicula pruebas/materiales/pelicula.mjs --audio out/materiales/foley-v2.m4a --salida out/materiales/muestra-materiales-v2.mp4 --limpio
```

## Grabaciones

Extractos de las preescuchas públicas CC0 de Freesound, recortados, ecualizados con filtros de paso alto y bajo, y convertidos a mono a 48 kHz. La posición estéreo se aplica al mezclar.

- **Papel** · 0,32–1,62 s de la fuente. [PaperSlide.wav, eyesonlegs](https://freesound.org/people/eyesonlegs/sounds/464302/)
- **Piedra** · 0,02–0,52 s de la fuente. [Stone Scrape, Allan Legemaate](https://freesound.org/people/alegemaate/sounds/667284/)
- **Gota** · 1,115–1,485 s de la fuente. [Water Drops.wav, Swoboman87](https://freesound.org/people/Swoboman87/sounds/108456/)
