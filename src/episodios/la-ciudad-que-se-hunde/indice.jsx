import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {
  AbsoluteFill, Audio, Composition, continueRender, delayRender, registerRoot,
  staticFile, useCurrentFrame,
} from 'remotion';
import {pintar} from './pelicula.mjs';
import {configurar} from '../../motor/tinta.mjs';
import tiempos from './tiempos.json';

let configurado = false;
function prepararLienzo() {
  if (configurado) return;
  configurar((w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  });
  configurado = true;
}

const FUENTES = `
@font-face{font-family:"Fraunces";src:url("${staticFile('fuentes/Fraunces.ttf')}") format("truetype");font-weight:100 900;font-display:block}
@font-face{font-family:"Archivo";src:url("${staticFile('fuentes/Archivo.ttf')}") format("truetype");font-weight:100 900;font-display:block}
@font-face{font-family:"IBM Plex Mono";src:url("${staticFile('fuentes/IBMPlexMono-Regular.ttf')}") format("truetype");font-weight:400;font-display:block}
@font-face{font-family:"Caveat";src:url("${staticFile('fuentes/Caveat.ttf')}") format("truetype");font-weight:400 700;font-display:block}
`;

function Pelicula({subtitulos = false, audio = false}) {
  const ref = useRef(null);
  const frame = useCurrentFrame();
  const [listo, setListo] = useState(false);
  const [handle] = useState(() => delayRender('Cargando fuentes'));

  useEffect(() => {
    document.fonts.ready.then(() => {
      setListo(true);
      continueRender(handle);
    });
  }, [handle]);

  useLayoutEffect(() => {
    if (ref.current && listo) {
      prepararLienzo();
      pintar(ref.current, frame, tiempos, {subtitulos});
    }
  }, [frame, listo, subtitulos]);

  return (
    <AbsoluteFill style={{backgroundColor: '#efe0c3'}}>
      <style>{FUENTES}</style>
      <canvas ref={ref} width={1920} height={1080} style={{width: '100%', height: '100%'}} />
      {audio ? <Audio src={staticFile('episodios/la-ciudad-que-se-hunde/mezcla.m4a')} /> : null}
    </AbsoluteFill>
  );
}

function Proyecto() {
  return (
    <Composition
      id="LaCiudadQueSeHunde"
      component={Pelicula}
      durationInFrames={tiempos.frames}
      width={1920}
      height={1080}
      fps={tiempos.fps}
      defaultProps={{subtitulos: false, audio: false}}
    />
  );
}

registerRoot(Proyecto);
