# Bajo la superficie

Documentales animados de 10 a 20 minutos para YouTube, dibujados con código. La estética viene del taller de Shorts —personajes medio stickman, tinta, papel, objetos que vuelven— y la gramática es nueva: 16:9, capítulos, investigación con fuentes y puntos de control cada 3–4 minutos.

**Episodio piloto en desarrollo:** *La ciudad que se hunde* (Ciudad de México y el lago enterrado). El guion completo está en [`src/episodios/la-ciudad-que-se-hunde/GUION.md`](src/episodios/la-ciudad-que-se-hunde/GUION.md). La prueba visual está en `out/`.

## Empezar

Requiere Node.js 24, npm, Python 3.10+ y FFmpeg en el PATH.

```powershell
npm install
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
3. **Prueba visual.** 30–60 s con la estética final. Puerta G2.
4. **Voz provisional.** Edge TTS, gratuita, para la animática. La definitiva se aprueba en G4.
5. **Capítulos.** Un capítulo por lote; preview renderizado y revisión G3 antes del siguiente.
6. **Mezcla y publicación.** SRT, capítulos, dos miniaturas y ficha.

## Estructura

```text
src/motor/                 motor de dibujo, cámara, papel, mapas, cortes
src/episodios/<slug>/      guion, escenas, timeline, composición de Remotion
herramientas/              voz, tiempos, mezcla, render, subtítulos, capítulos
public/fuentes/            Fraunces, Archivo, IBM Plex Mono, Caveat
public/episodios/<slug>/   narración y mezcla final
out/                       pruebas y renders (ignorado por Git)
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
| `npm run mezcla` | Mezcla narración, música y efectos |
| `npm run subtitulos` | Genera SRT |
| `npm run capitulos` | Genera capítulos para YouTube |
| `npm run miniaturas` | Genera dos miniaturas 16:9 |

## Estado del piloto

- [x] Dossier histórico y científico con fuentes.
- [x] Guion completo de ~15 minutos.
- [x] Motor 16:9 y escenas de apertura, corte, mapa, título, capítulo y lago.
- [x] Prueba visual renderizada de 22 s (G2 pendiente de aprobación).
- [x] Repositorio publicado en GitHub.
- [ ] Voz definitiva (G4).
- [ ] Capítulos II–V.
- [ ] Mezcla, subtítulos y máster (G5).

La composición `LaCiudadQueSeHunde` reproduce la **prueba de formato de 22 s** con el `tiempos.json` versionado. El guion completo está en [`GUION.md`](src/episodios/la-ciudad-que-se-hunde/GUION.md); las escenas de los capítulos II–V se añadirán después de cerrar G1 y G2. El plan de audio completo (12.132 caracteres) está en [`PLAN-AUDIO.md`](src/episodios/la-ciudad-que-se-hunde/PLAN-AUDIO.md).

## Documentos

- [`FORMATO.md`](FORMATO.md) · biblia del formato: arquitectura, retención, estética, publicación.
- [`AGENTS.md`](AGENTS.md) · reglas de producción, puertas y rigor.
- [`GUION.md`](GUION.md) · método para escribir un largo.
- [`DIRECCION.md`](DIRECCION.md) · gramática visual y revisión.
- [`TEMAS.md`](TEMAS.md) · criterios para elegir temas y lista de candidatos.
- [`PROMPT-MAESTRO.md`](PROMPT-MAESTRO.md) · encargo para un chat nuevo.

## Créditos y licencias

- Tipografías: Fraunces, Archivo, IBM Plex Mono y Caveat (SIL Open Font License).
- Imágenes: todas se construyen con código en este repositorio. No se usa difusión.
- Voz: ElevenLabs con la voz aprobada; la clave nunca se versiona.
- Fuentes: se citan en cada episodio. Los mapas son esquemas, no cartografía de precisión.
