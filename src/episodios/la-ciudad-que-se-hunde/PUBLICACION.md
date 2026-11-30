# Publicación · La ciudad que se hunde

## Título para YouTube

**Por qué se hunde la Ciudad de México cuando bombeamos agua**

El título tiene 58 caracteres. Identifica el lugar y el fenómeno en la primera parte y anticipa la explicación que desarrolla el documental. YouTube admite hasta 100 caracteres y recomienda priorizar las palabras importantes al principio. [Guía de títulos y miniaturas](https://support.google.com/youtube/answer/12340300) · [Configuración de videos](https://support.google.com/youtube/answer/57404)

## Descripción para pegar

```text
¿Por qué se hunde la Ciudad de México? Una grieta frente a la Catedral Metropolitana nos lleva al subsuelo: ahí, el bombeo de agua puede hacer que la arcilla se comprima y que algunas calles bajen más que otras.

En este documental animado de Bajo la superficie seguimos el agua desde los canales de Tenochtitlan hasta los pozos, el Metro y el drenaje de hoy. También vemos qué puede cambiar si se reparan fugas y se reduce el bombeo. Escúchalo con audífonos para seguir los detalles de la piedra, el agua y los pasos.

00:00 La grieta
01:06 Ciudad entre canales
03:17 La salida del valle
05:14 Lo que cede
07:49 Una ciudad que se tuerce
10:02 Qué se puede cambiar

Fuentes principales
• Hundimiento y compactación (Chaussard et al.) https://doi.org/10.1029/2020JB020648
• Hundimiento diferencial (Cigna y Tapete) https://doi.org/10.1016/j.rse.2020.112161
• Catedral Metropolitana (Ovando-Shelley y Santoyo) https://doi.org/10.1061/%28asce%291076-0431%282001%297%3A3%2861%29
• Viaductos del Metro (Solano-Rojas et al.) https://www.nature.com/articles/s41598-024-53525-y
• Balance del acuífero metropolitano 0901 (Conagua) https://sigagis.conagua.gob.mx/gas1/Edos_Acuiferos_18/cmdx/DR_0901.pdf
• Caso Houston–Galveston (USGS) https://pubs.usgs.gov/fs/FS_110-02/Fact%20Sheet%20110-02.htm

#CiudadDeMexico #Hundimiento #Agua #BajoLaSuperficie
```

Las primeras líneas presentan el tema y la imagen que abre el documental. Los seis capítulos corresponden al máster. YouTube pide comenzar en 00:00, tener al menos tres marcas en orden y dejar un mínimo de diez segundos por capítulo. El límite de la descripción es de 5.000 caracteres. [Guía de descripciones](https://support.google.com/youtube/answer/12948449) · [Capítulos de video](https://support.google.com/youtube/answer/9884579)

## Miniaturas

- **A · El suelo cede.** Recomendada. La protagonista da escala a la grieta y la Catedral ubica la historia. [PNG](publicacion/miniatura-a.png) · [JPG de carga](../../../out/master/miniatura-a.jpg)
- **B · Bajo tus pies.** Alternativa centrada en el mecanismo. El pozo y los estratos se leen como un corte del subsuelo. [PNG](publicacion/miniatura-b.png) · [JPG de carga](../../../out/master/miniatura-b.jpg)

Ambas se dibujaron con código y se verificaron a 320 × 180, en color y en escala de grises. Los archivos de carga son 16:9, 3840 × 2160, de menos de 1 MB. [Guía de miniaturas personalizadas](https://support.google.com/youtube/answer/72431)

## Máster

[MP4](../../../out/master/la-ciudad-que-se-hunde.mp4) · [Subtítulos SRT](../../../out/master/subtitulos.srt) · [Mezcla](../../../out/master/mezcla.m4a) · [Dossier](FUENTES.md)

Los cinco actos comparten el mismo reloj. La tarjeta del acto 5 se acorta hasta 1:50 y termina con un fundido de imagen y sonido. El máster conserva el estilo de subtítulos aprobado en los actos. El SRT separado contiene las marcas del episodio completo.

### Regeneración

```powershell
python herramientas/ensamblar_episodio.py
node herramientas/miniaturas.mjs --episodio la-ciudad-que-se-hunde
```
