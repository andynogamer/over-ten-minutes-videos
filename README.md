# Bajo la superficie

Documentales animados de 10 a 20 minutos para YouTube, dibujados con código. La estética viene del taller de Shorts —personajes medio stickman, tinta, papel, objetos que vuelven— y la gramática es nueva: 16:9, capítulos, investigación con fuentes y puntos de control cada 3–4 minutos.

**Episodio piloto en desarrollo:** *La ciudad que se hunde* (Ciudad de México y el lago enterrado). El guion completo está en [`src/episodios/la-ciudad-que-se-hunde/GUION.md`](src/episodios/la-ciudad-que-se-hunde/GUION.md). La prueba visual está en `out/`.

## Empezar

Requiere Node.js 24, npm, Python 3.10+ y FFmpeg en el PATH.

```powershell
npm install
python -m pip install -r requirements.txt
npm run estudio
```

El estudio abre la composición `LaCiudadQueSeHunde`. La primera vez puede descargar el navegador de Remotion.

Para renderizar una prueba sin voz:

```powershell
node herramientas/render.mjs --episodio la-ciudad-que-se-hunde --timeline out/tiempos_prueba.json --salida out/prueba.mp4 --escala 0.5
```

Para renderizar un fotograma:

```powershell
npm run fotograma
```

## La regla de los puntos de control

Cada episodio se produce por capítulos. **Ningún tramo nuevo de más de 3–4 minutos avanza sin que la persona lo haya visto y confirmado.** Las puertas están en [`AGENTS.md`](AGENTS.md#0-principio-de-control-de-calidad): tema, guion, formato, capítulo, voz y máster.

La puerta de audio es especial: ElevenLabs cobra por carácter. Primero se muestra el plan de caracteres y créditos, luego una escena de muestra y sólo después un capítulo por lote. La herramienta no permite generar el episodio completo de una vez.

## Dónde va la clave de ElevenLabs

Copia [`elevenlabs.example.ini`](elevenlabs.example.ini) a `elevenlabs.local.ini` y pega la clave:

```ini
[cuenta]
api_key = sk_tu_clave

[ajustes]
voz_id = l1zE9xgNpUTaQCZzpNJa
modelo = eleven_multilingual_v2
estabilidad = 0.5
```

También puedes usar `.env`:

```text
ELEVENLABS_API_KEY=sk_tu_clave
```

Los dos archivos están ignorados por Git. La clave se crea en ElevenLabs → Developers → API Keys, con permiso de Text to Speech y Voices (Read). La clave que había en el repositorio anterior devolvió **401 (vencida)** al comprobarla; hay que crear una nueva.

Antes de gastar créditos:

```powershell
python herramientas/voz_eleven.py --episodio la-ciudad-que-se-hunde
```

Muestra escenas, caracteres y créditos estimados. No llama a la API.

## Flujo de producción

1. **Investigación.** `FUENTES.md` con fuentes primarias y alertas de rigor.
2. **Guion.** `GUION.md` con narración, capítulos, tiempos y acciones. Puerta G1.
3. **Formato.** Tras aprobar el guion, prepara 30–60 s de prueba y la animática del primer acto. Usa Edge TTS como voz provisional si hace falta. Puerta G2.
4. **Voz definitiva.** Presenta el presupuesto y una muestra autorizada antes de producir por capítulos. Puerta G4.
5. **Capítulos.** Un capítulo por lote; preview renderizado y revisión G3 antes del siguiente.
6. **Mezcla y publicación.** SRT, capítulos, dos miniaturas y ficha.

## Estructura

```text
src/motor/                 motor de dibujo, cámara, papel, mapas, cortes
src/episodios/<slug>/      guion, escenas, timeline, composición de Remotion
pruebas/materiales/        prueba de animación y foley independiente del piloto
herramientas/              voz, tiempos, mezcla, render, subtítulos, capítulos
public/fuentes/            Fraunces, Archivo, IBM Plex Mono, Caveat
public/episodios/<slug>/   narración y mezcla final
out/                       pruebas y renders (ignorado por Git)
```

## Sonido ASMR y audífonos

La voz de Alberto Rodríguez va a volumen conversacional, seca y al centro. El ASMR viene de grabaciones cercanas de materiales, editadas en los cuadros de contacto y colocadas según la posición del objeto. El episodio abre una sola vez con **2 segundos de «USA AUDÍFONOS»** y foley estéreo, sin voz. Los previews de actos posteriores empiezan en su primera escena.

La [prueba de materiales](pruebas/materiales/README.md) ilustra el flujo con papel, piedra y agua. El diseño de mezcla está en [`SONIDO.md`](SONIDO.md).

```powershell
npm run muestra     # genera timeline y narración de una escena ya sintetizada
npm run mezcla      # mezcla la narración completa con ASMR
```

Si la muestra de voz del borrador está guardada en la caché local, estos comandos reproducen la mezcla anterior:

```powershell
python herramientas/muestra.py --episodio la-ciudad-que-se-hunde
python herramientas/mezclar.py --episodio la-ciudad-que-se-hunde --timeline out/tiempos-muestra.json --narracion out/narracion-muestra.wav --salida out/muestra-asmr.m4a
node herramientas/render.mjs --episodio la-ciudad-que-se-hunde --timeline out/tiempos-muestra.json --audio out/muestra-asmr.m4a --salida out/muestra-asmr.mp4 --limpio
```

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run estudio` | Abre Remotion Studio |
| `npm run render` | Renderiza el episodio completo (sin audio) |
| `npm run render:prueba` | Renderiza 100 s a media resolución |
| `npm run fotograma` | Exporta un PNG |
| `npm run voz` | Plan de voz provisional (Edge) |
| `npm run voz:edge` | Genera voz provisional (requiere confirmación) |
| `npm run voz:final` | Plan de voz definitiva y créditos |
| `npm run voz:estado` | Qué escenas ya tienen voz |
| `npm run mezcla` | Mezcla narración, ASMR y efectos |
| `npm run muestra` | Genera la muestra de una escena con intro de audífonos |
| `npm run subtitulos` | Genera SRT |
| `npm run capitulos` | Genera capítulos para YouTube |
| `npm run miniaturas` | Genera dos miniaturas 16:9 |

## Estado del piloto

- [x] Dossier histórico y científico con fuentes.
- [x] Guion completo de ~15 minutos.
- [x] Motor 16:9 y escenas de apertura, corte, mapa, título, capítulo y lago.
- [x] Prueba visual inicial de 24 s y muestra de voz de Alberto Rodríguez (231 caracteres, 16,63 s).
- [x] Prueba independiente de materiales con foley grabado y sincronizado.
- [x] Repositorio publicado en GitHub.
- [ ] Guion aprobado (G1).
- [ ] Formato revisado y animática del primer acto (G2).
- [ ] Capítulos II–V.
- [ ] Voz definitiva por capítulos (G4).
- [ ] Mezcla, subtítulos y máster (G5).

La composición `LaCiudadQueSeHunde` reproduce la prueba inicial de 24 s con el `tiempos.json` versionado. El [guion del piloto](src/episodios/la-ciudad-que-se-hunde/GUION.md) sigue en revisión. Consulta el [registro de puertas](src/episodios/la-ciudad-que-se-hunde/REVISION.md) y el [plan de audio](src/episodios/la-ciudad-que-se-hunde/PLAN-AUDIO.md).

## Documentos

- [`FORMATO.md`](FORMATO.md) · biblia del formato: arquitectura, retención, estética, publicación.
- [`AGENTS.md`](AGENTS.md) · reglas de producción, puertas y rigor.
- [`GUION.md`](GUION.md) · método para escribir un largo.
- [`DIRECCION.md`](DIRECCION.md) · gramática visual y revisión.
- [`SONIDO.md`](SONIDO.md) · biblia ASMR: foley, binaural, intro de audífonos y mezcla.
- [`TEMAS.md`](TEMAS.md) · criterios para elegir temas y lista de candidatos.
- [`PROMPT-MAESTRO.md`](PROMPT-MAESTRO.md) · encargo para un chat nuevo.

## Créditos y licencias

- Tipografías: Fraunces, Archivo, IBM Plex Mono y Caveat (SIL Open Font License).
- Imágenes: todas se construyen con código en este repositorio. No se usa difusión.
- Voz: ElevenLabs con la voz aprobada; la clave nunca se versiona.
- Fuentes: se citan en cada episodio. Los mapas son esquemas, no cartografía de precisión.
