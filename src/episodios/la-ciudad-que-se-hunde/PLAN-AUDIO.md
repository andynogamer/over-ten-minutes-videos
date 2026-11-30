# Plan de audio · La ciudad que se hunde

Este plan se calcula sobre el guion completo (`GUION.md`), no sobre la prueba de 22 s. No se ha llamado a la API.

## Voz

| Campo | Valor |
|---|---|
| Voz | Alberto Rodríguez (`l1zE9xgNpUTaQCZzpNJa`) |
| Modelo | `eleven_multilingual_v2` |
| Idioma | `es` |
| Estabilidad | 0,5 |
| Velocidad de referencia | 150–160 palabras por minuto |

## Caracteres por capítulo

| Tramo | Palabras | Caracteres aprox. | Créditos aprox. |
|---|---:|---:|---:|
| Prólogo | 198 | 1.077 | 1.077 |
| I. El lago | 295 | 1.711 | 1.711 |
| II. La guerra contra el agua | 306 | 1.795 | 1.795 |
| III. El suelo que se acuerda | 415 | 2.318 | 2.318 |
| IV. La ciudad partida | 411 | 2.372 | 2.372 |
| V. El arreglo | 378 | 2.169 | 2.169 |
| Epílogo | 136 | 690 | 690 |
| **Total** | **2.139** | **12.132** | **12.132** |

**Nota:** 1 crédito por carácter es la equivalencia estándar de `eleven_multilingual_v2`; el costo real depende del plan contratado. Los caracteres incluyen espacios y puntuación. La cifra es una estimación de planificación, no una factura.

## Estrategia de gasto

1. **Muestra:** prólogo, escena `frio-01` (281 caracteres). **Ya generada:** 18,25 s, 53 palabras. Sirve para escuchar timbre, ritmo y pronunciación de «Catedral Metropolitana», «Nezahualcóyotl» y las cifras.
2. **Primer lote:** capítulo I completo (1.711 caracteres). Se escucha con el preview visual.
3. **Lotes siguientes:** un capítulo por vez, después de la revisión G3 de cada uno. No se genera el episodio completo de una vez.
4. **Caché:** cada texto idéntico se reutiliza; si se corrige una frase, sólo se paga esa escena.
5. **Provisional:** la animática usa Edge TTS (`es-MX-JorgeNeural`), gratuito, para no gastar créditos antes de la aprobación visual.

## Antes de generar

- [ ] G1 aprobado (guion). → **Pendiente**; la muestra se generó por autorización expresa.
- [x] G2 aprobado (prueba visual). → **Aprobada**.
- [x] Clave nueva en `elevenlabs.local.ini` o `.env`.
- [x] Plan mostrado y confirmado por la persona.
- [ ] Muestra escuchada y aprobada.

## Comandos

```powershell
# Plan: no llama a la API
python herramientas/voz_eleven.py --episodio la-ciudad-que-se-hunde

# Muestra del prólogo (sólo con confirmación)
python herramientas/voz_eleven.py --episodio la-ciudad-que-se-hunde --escena frio-01 --confirmar

# Capítulo I (sólo después de aprobar la muestra)
python herramientas/voz_eleven.py --episodio la-ciudad-que-se-hunde --capitulo 1 --confirmar

# Estado de lo generado
python herramientas/voz_eleven.py --episodio la-ciudad-que-se-hunde --estado
```

La clave **no** se guarda en este archivo ni en el repositorio.
