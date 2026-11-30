# Sonido ASMR de «Bajo la superficie»

La voz no se susurra. **Alberto Rodríguez habla normal, al frente y con claridad.** El ASMR viene de los efectos: foley de contacto, texturas cercanas, paneo binaural y un campo estéreo que sólo se disfruta con audífonos.

## Regla de oro

Si al escuchar el episodio con audífonos el espectador no siente que los objetos están cerca, el diseño sonoro falló. Si la voz suena susurrada o "ASMR de susurro", también falló.

- **Voz:** normal, seca, al centro, inteligible. Nunca se procesa como susurro.
- **Efectos:** close-mic, con cuerpo, con espacio. Son los que producen la sensación ASMR.
- **Mezcla:** la voz manda; los efectos rodean. La cama baja cuando habla el narrador, pero los contactos siguen audibles.

## Intro obligatoria: «USA AUDÍFONOS»

Todo episodio y todo preview empieza con **2,5–3 segundos** de:

1. Fondo de sala muy bajo.
2. Dos golpes de madera, uno en cada oído.
3. Papel que se desliza de izquierda a derecha.
4. Una gota de agua ligeramente a la derecha.
5. Una campana suave al centro.
6. Un golpe grave de piedra que cierra.

En pantalla: auriculares dibujados, **«USA AUDÍFONOS»** y una línea: «Este episodio está mezclado en estéreo. Los efectos están a los lados». Sin voz en la intro: el sonido es el mensaje.

La intro se implementa en `herramientas/asmr.py` (`intro_audifonos`) y en la escena `auriculares` de `acto0.mjs`. No se salta en el máster.

## Campo estéreo

- **Paneo binaural:** diferencia de tiempo (hasta 0,62 ms) y de intensidad entre oídos. No es un simple `pan` de mesa.
- **Sala decorrelacionada:** las dos orejas reciben texturas distintas; el centro se reserva para la voz.
- **Ensanchado mid/side:** un retardo corto (4,5 ms) y un filtro alto para abrir la cama sin perder el centro.
- **Compatible con mono:** si se suma a mono, no debe haber cancelación ni pérdida de la voz. Se revisa en altavoz de teléfono.
- **Movimiento:** los efectos pueden viajar de un lado al otro, pero no deben marear ni tapar una palabra.

## Paleta de foley

| Familia | Sonidos | Dónde se usa |
|---|---|---|
| Papel | hoja, mapa, página, sobre, cartón | mapas, documentos, títulos, capítulos |
| Piedra | polvo, grano, losa, muro, escombro | catedral, corte, ciudad |
| Madera | mesa, banco, canoa, puerta, lápiz | interiores, lago, objetos |
| Agua | gota, charco, canal, lluvia, ola | lago, drenaje, agua corriente |
| Tela | ropa, cortina, bolsa, cuerda | personajes, mercados, interiores |
| Metal | moneda, llave, campana, herramienta | dinero, puertas, metro, reloj |
| Tierra | arcilla, grava, arena, raíz | cortes, excavación, campo |
| Voz | respiración normal, no susurro | sólo si la escena lo pide; nunca como base |

Cada efecto tiene una **causa visible** y una **posición** en el encuadre. No se ponen sonidos "porque suenan bien": si la imagen no muestra el objeto, el sonido no está.

## Mapa por tipo de escena

| Escena | Cama | Contactos | Movimiento |
|---|---|---|---|
| `catedral` | sala baja, drone de 55 Hz | polvo de piedra, papel, campana lejana | gota a la derecha; papel a la izquierda |
| `corte` | tierra y sub de 42 Hz | grava, gota, crujido de presión | gota de un lado al otro |
| `mapa1519` | papel y sala | mapa que se despliega, lápiz, madera | papel de izquierda a derecha |
| `lago` | agua y juncos | ola, canoa, remo, ave | agua a ambos lados; remo a la derecha |
| `titulo` | drone corto | papel, golpe de piedra | centro |
| `capitulo` | sala | página, campana | página a la derecha |
| `auriculares` | sala | madera, papel, gota, campana | secuencia binaural completa |

## Niveles

- Voz: **−16 LUFS** integrados, true peak **−1,5 dBTP**.
- ASMR durante la voz: 6–10 dB por debajo de la voz; en pausas, 0–4 dB por debajo.
- Transitorios de contacto: −12 a −18 dBFS; no deben clipar.
- Música: si existe, −28 a −32 dB; sin melodía que compita con la voz.
- LRA alto es normal en ASMR, pero la voz debe mantener un nivel estable.

## Proceso de mezcla

1. Generar la narración normal (ElevenLabs, voz de Alberto).
2. Construir la cama ASMR con `herramientas/asmr.py` a partir de `tiempos.json`.
3. Colocar contactos al inicio de cada escena y en los cambios de objeto.
4. Bajar la cama con la envolvente de voz, sin que desaparezca.
5. Normalizar a −16 LUFS y true peak −1,5.
6. Escuchar con audífonos **y** en altavoz de teléfono.
7. Revisar que la voz no suene susurrada, que los efectos no tapen consonantes y que el estéreo no se colapse en mono.

## Señales de alarma

- La voz suena "cerca del oído" o con aire artificial: se quitó el cuerpo; volver a la toma normal.
- Los efectos están siempre al mismo nivel y saturan: falta dinámica; bajar la cama y subir contactos.
- Todo suena al centro: falta paneo/decorrelación.
- En mono desaparece un efecto o la voz: hay cancelación de fase.
- El espectador siente fatiga a los 5 minutos: demasiados agudos, demasiada compresión o efectos repetidos.
- La música tapa el foley: quitar música o bajarla.

## Herramientas

- `herramientas/asmr.py`: síntesis de foley, paneo binaural, sala, intro y pista por escena.
- `herramientas/mezclar.py`: mezcla voz + ASMR, ducking y loudness.
- `herramientas/muestra.py`: genera una muestra de una escena con intro y cola.
- `npm run muestra` / `python herramientas/muestra.py --episodio <slug>`.

## Criterio de aprobación

Una muestra ASMR se aprueba cuando, escuchada con audífonos:

1. La voz se entiende sin esfuerzo y no suena susurrada.
2. Se distingue al menos un efecto a la izquierda y uno a la derecha.
3. Los contactos tienen cuerpo y no sólo agudos.
4. En altavoz de teléfono la voz sigue clara y no desaparece nada esencial.
5. Dan ganas de subir el volumen, no de bajarlo.
