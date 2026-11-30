# Sonido ASMR de «Bajo la superficie»

**Alberto Rodríguez habla a volumen conversacional, al centro y con claridad.** El ASMR viene del foley de contacto grabado cerca: la fricción antes de que ceda el papel, el grano del mineral y la breve cola de una gota.

## Cómo editar un contacto

1. Marca en el montaje el cuadro en que se tocan los materiales y el cuadro de suelta. En roces, conserva el cambio de presión desde que empieza a moverse el objeto hasta que se detiene.
2. Escoge una toma propia o con licencia compatible con YouTube. Recorta el tramo útil y guarda autor, enlace, licencia y tratamiento. Conserva la diferencia entre el ataque, el roce y la cola. Haz fades cortos en los extremos.
3. Sitúa el directo cerca del lado del objeto. Cambia el paneo sólo si la fuente cruza el encuadre. Para la sala usa un nivel discreto y una pista aparte; reserva los graves sostenidos para una causa audible.
4. Escucha el contacto en solo, en mezcla y en mono. Si parece un pitido, aire continuo o un golpe fuera de cuadro, cambia la toma o la marca antes de subir el nivel. El silencio entre contactos deja oír sus colas.

El arreglo `foley` del timeline define `archivo` (relativo al JSON), `cuadro` de inicio, `fin` exclusivo opcional, `paneo` de −1 a 1, `paneo_final` opcional y `pico_dbfs` por contacto. Con ese arreglo, la mezcla usa los contactos declarados. Los timelines anteriores siguen siendo reproducibles con la síntesis del borrador.

## Regla de oro

Si al escuchar el episodio con audífonos el espectador no siente que los objetos están cerca, el diseño sonoro falló. Si la voz suena susurrada o "ASMR de susurro", también falló.

- **Voz:** normal, seca, al centro, inteligible. Nunca se procesa como susurro.
- **Efectos:** close-mic, con cuerpo, con espacio. Son los que producen la sensación ASMR.
- **Mezcla:** la voz manda; los efectos rodean. La cama baja cuando habla el narrador, pero los contactos siguen audibles.

## Intro obligatoria: «USA AUDÍFONOS»

Cada episodio abre una sola vez con **2 segundos** de «USA AUDÍFONOS» sin voz. Los previews de actos posteriores abren con su primera acción. Para la intro usa uno o dos contactos visibles con posiciones diferenciables. En la prueba de materiales, el roce sigue una tira de papel que atraviesa el plano.

## Campo estéreo

- **Paneo binaural:** diferencia de tiempo (hasta 0,62 ms) y de intensidad entre oídos. No es un simple `pan` de mesa.
- **Sala decorrelacionada:** las dos orejas reciben texturas distintas; el centro se reserva para la voz.
- **Posición del contacto:** asigna el paneo al directo. La pista editada por cuadros conserva ese paneo al mezclar.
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

## Materiales y causas posibles

| Escena | Cama | Contactos | Movimiento |
|---|---|---|---|
| `catedral` | aire de la plaza si se oye | grava desplazada por un pie | sigue el lado del apoyo |
| `corte` | silencio o aire discreto | granos que ceden, si se dibuja el movimiento | posición de la junta que se abre |
| `mapa1519` | papel y sala | mapa que se despliega, lápiz, madera | papel de izquierda a derecha |
| `lago` | agua y juncos | ola, canoa, remo, ave | agua a ambos lados; remo a la derecha |
| `titulo` o `capitulo` | silencio | página, si se ve girar | sigue el borde de la página |
| `auriculares` | silencio | contacto visible de la intro | presentación breve del estéreo |

## Niveles

- Voz: **−16 LUFS** integrados, true peak **−1,5 dBTP**.
- ASMR durante la voz: 6–10 dB por debajo de la voz; en pausas, 0–4 dB por debajo.
- Transitorios de contacto: −12 a −18 dBFS; no deben clipar.
- Música: si existe, −28 a −32 dB; sin melodía que compita con la voz.
- LRA alto es normal en ASMR, pero la voz debe mantener un nivel estable.

## Proceso de mezcla

1. Generar la narración normal (ElevenLabs, voz de Alberto).
2. Montar las grabaciones en `tiempos.json` con una marca por contacto.
3. Escuchar los ataques contra la imagen y corregir los desfases.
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

- `herramientas/asmr.py`: paneo binaural y síntesis del borrador.
- `herramientas/mezclar.py`: contactos por cuadro, mezcla con voz y exportación aislada con `--solo-foley`.
- `herramientas/muestra.py`: genera una muestra de una escena con intro y cola.
- `npm run muestra` / `python herramientas/muestra.py --episodio <slug>`.

## Criterio de aprobación

Una muestra ASMR se aprueba cuando, escuchada con audífonos:

1. La voz se entiende sin esfuerzo y no suena susurrada.
2. Se distingue al menos un efecto a la izquierda y uno a la derecha.
3. Los contactos tienen cuerpo y no sólo agudos.
4. En altavoz de teléfono la voz sigue clara y no desaparece nada esencial.
5. Dan ganas de subir el volumen, no de bajarlo.
