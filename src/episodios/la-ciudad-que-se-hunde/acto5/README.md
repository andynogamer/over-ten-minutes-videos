# Qué se puede cambiar

Quinto acto de «La ciudad que se hunde». El plano del abasto del acto 4 enlaza con dos recipientes de papel en la misma escala. El cierre vuelve al plano de la plaza y a la junta del primer acto. Quedan tres segundos para ver el lago tras la voz. La pantalla final de veinte segundos deja libre el lado derecho para la selección de YouTube durante el máster.

- La comparación usa la recarga media y el volumen de extracción del balance oficial del acuífero 0901. El segundo valor corresponde al registro con corte al 30 de diciembre de 2022. [Ficha técnica de Conagua, §§8.1–8.4](https://sigagis.conagua.gob.mx/gas1/Edos_Acuiferos_18/cmdx/DR_0901.pdf)
- El mapa ilustra el cambio de fuentes en partes del área de Houston. Los símbolos y la ruta son esquemáticos. La costa se recortó de Natural Earth 1:10m, en dominio público, y se proyecta a escala local. [USGS, Houston–Galveston](https://pubs.usgs.gov/fs/FS_110-02/Fact%20Sheet%20110-02.htm) · [Natural Earth, 1:10m Land](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/)
- La silueta de Texcoco reutiliza el contorno del atlas del primer acto. El plano de abasto, el drenaje y la deformación de la calle son cortes explicativos. [Dossier de fuentes](../FUENTES.md)
- Las grabaciones de agua, suela, granos, láminas, válvula y lago mantienen las licencias y los créditos del episodio. [Procedencia del foley](../g2/FOLEY.md)

## Regeneración desde el lote local

Ejecutar desde la raíz. Se reutilizan las cuatro tomas autorizadas en `out/elevenlabs/la-ciudad-que-se-hunde/guion-v3/`.

```powershell
python herramientas/preparar_acto5.py
python herramientas/mezclar.py --episodio la-ciudad-que-se-hunde --timeline out/g4-acto5/tiempos.json --narracion out/g4-acto5/narracion.wav --salida out/g4-acto5/mezcla.m4a
node herramientas/render.mjs --timeline out/g4-acto5/tiempos.json --pelicula src/episodios/la-ciudad-que-se-hunde/acto5/pelicula.mjs --salida out/g4-acto5/imagen.mp4 --limpio
ffmpeg -v error -y -threads 4 -i out/g4-acto5/imagen.mp4 -i out/g4-acto5/mezcla.m4a -map 0:v:0 -map 1:a:0 -vf 'ass=out/g4-acto5/quinto-acto.ass' -c:v libx264 -threads 6 -preset veryfast -crf 17 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a copy -movflags +faststart out/g4-acto5/quinto-acto.mp4
```

[Video de revisión](../../../../out/g4-acto5/quinto-acto.mp4) · [Subtítulos SRT](../../../../out/g4-acto5/quinto-acto.srt) · [Mezcla](../../../../out/g4-acto5/mezcla.m4a)
