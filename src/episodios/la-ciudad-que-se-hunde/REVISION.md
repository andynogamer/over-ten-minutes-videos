# Revisión y puertas · La ciudad que se hunde

Cada puerta se cierra con una respuesta explícita de la persona. Una puerta abierta detiene la producción del siguiente tramo.

## Estado

| Puerta | Entregable | Estado | Fecha | Respuesta |
|---|---|---|---|---|
| **G0 · Tema** | Dossier histórico y científico, tesis, público | Cerrada | 2026-11-29 | Aprobado el enfoque para el piloto |
| **G1 · Guion** | Guion completo de 15:30 y fuentes | **Abierta** | 2026-11-29 | Pendiente de lectura |
| **G2 · Formato** | Prueba visual de 22 s (sin voz) | **Abierta** | 2026-11-29 | Pendiente de ver |
| **G3 · Capítulo** | Preview de cada capítulo | Bloqueada por G1/G2 | — | — |
| **G4 · Voz** | Plan de caracteres, muestra, capítulos | Bloqueada | — | — |
| **G5 · Máster** | MP4, mezcla, SRT, miniaturas | Bloqueada | — | — |

## G1 · Preguntas para el guion

1. ¿La tesis es la correcta: «no es el peso, es el agua que falta»?
2. ¿El tono es el de la serie?
3. ¿Qué capítulo sobra, falta o se siente flojo?
4. ¿La duración de 15:30 es la adecuada o se prefiere 12–13?
5. ¿Se aprueba la voz de Alberto Rodríguez para la serie?

## G2 · Preguntas para la prueba visual

**Archivo:** `out/prueba-formato.mp4` · 22 s · 1920 × 1080 · sin voz.  
**Composición de Remotion:** `LaCiudadQueSeHunde` · 660 cuadros.  
**Timeline versionado:** `src/episodios/la-ciudad-que-se-hunde/tiempos.json` (prueba; se reemplaza al generar la narración completa).

1. ¿La estética de papel funciona en 16:9?
2. ¿La catedral y el corte del subsuelo se leen a tamaño de móvil?
3. ¿El mapa de 1519 se entiende sin explicación?
4. ¿El ritmo de la apertura es demasiado lento o demasiado rápido?
5. ¿Se aprueba extender este acabado a los capítulos?

## G4 · Plan de audio

Se completa al ejecutar:

```powershell
python herramientas/voz_eleven.py --episodio la-ciudad-que-se-hunde
```

| Concepto | Valor |
|---|---|
| Voz | Alberto Rodríguez (`l1zE9xgNpUTaQCZzpNJa`) |
| Modelo | `eleven_multilingual_v2` |
| Estabilidad | 0,5 |
| Caracteres del episodio | ~12.132 |
| Créditos estimados | ~12.132 (1 carácter = 1 crédito) |
| Muestra propuesta | Escena `frio-01` (prólogo, 281 caracteres) |
| Coste de la muestra | ~281 créditos |

**Regla:** no se genera la muestra hasta que la persona apruebe el guion y el plan. No se genera un capítulo hasta que apruebe la muestra. No se genera el episodio completo de una vez.

## Bitácora

### 2026-11-29

- Se cerró G0 con dos dossiers: histórico y científico.
- Se escribió el guion completo y el desglose de 34 escenas.
- Se construyó el motor 16:9 y seis escenas de la apertura.
- Se renderizó una prueba visual de 22 s sin voz.
- La clave de ElevenLabs del repositorio anterior devolvió **401**: está vencida. Hay que crear una nueva y guardarla en `elevenlabs.local.ini` o `.env`.
- Se detuvo la generación de audio hasta recibir confirmación (G4).

## Cómo se registra una respuesta

Copia la respuesta de la persona en la tabla, con fecha y la decisión concreta. Si pide cambios, escribe la versión nueva y vuelve a abrir la puerta. No se interpreta el silencio como aprobación.
