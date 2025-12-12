'use client';

import { useEffect, useState } from 'react';

export default function ScrollLetter() {
  const [scrollPercent, setScrollPercent] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.body.scrollHeight - window.innerHeight;
      let percent = scrollTop / docHeight;
      percent = Math.max(0, Math.min(1, percent));
      setScrollPercent(percent);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Definir los rangos de las fases
  const p1Start = 0, p1End = 0.1;      // Abrir
  const p2Start = 0.08, p2End = 0.2;   // Salir
  const p3Start = 0.2, p3End = 0.35;   // Zoom y Reveal
  const p4Start = 0.35, p4End = 0.55;  // Fold 2
  const p5Start = 0.55, p5End = 0.75;  // Fold 3

  // --- 1. ABRIR SOLAPA (BISAGRA DESLIZANTE) ---
  let flapRot = 0;
  let flapZ = 20; // Empezamos en Z=20 (encima del bolsillo)
  let flapZIndex = 11;

  if (scrollPercent <= p1End) {
    const prog = scrollPercent / p1End;
    flapRot = prog * 180;
    // Truco de magia: Mientras se abre, empujamos la bisagra hacia atrás.
    // De 20px (frente) a 1px (justo detrás de la carta que está en 5px).
    flapZ = 20 - (prog * 19);
  } else {
    flapRot = 180;
    flapZ = 1; // Se queda atrás
  }

  // Ajustamos z-index para ayudar al navegador
  flapZIndex = flapRot > 90 ? 1 : 11;

  // --- 2. EYECTAR CARTA ---
  let letterY_Base = 0;
  let letterZ = 5; // Posición Z base de la carta
  let wrapperZ = 0; // Movimiento Z del sobre completo

  if (scrollPercent > p2Start) {
    const prog = Math.min(1, (scrollPercent - p2Start) / (p2End - p2Start));
    // AUMENTADO: La carta ahora sale mucho más arriba (-320px en vez de -200px)
    // Esto asegura que salga COMPLETAMENTE del sobre antes de cualquier movimiento Z
    letterY_Base = prog * -320;
  }

  // --- MOVIMIENTO Z CRÍTICO (Ocurre entre Fase 2 final y Fase 3 inicial) ---
  // Rango: 17% - 21% del scroll total (ANTES de que el zoom comience fuerte)
  const zStart = 0.17;
  const zEnd = 0.21;

  if (scrollPercent >= zStart && scrollPercent <= zEnd) {
    const zProg = (scrollPercent - zStart) / (zEnd - zStart);
    // Movimiento Z MUY AGRESIVO y RÁPIDO
    letterZ = 5 + (zProg * 145); // 5px -> 150px (MUCHO más adelante)
    wrapperZ = -(zProg * 60); // 0px -> -60px (MUCHO más atrás)
  } else if (scrollPercent > zEnd) {
    // Mantener valores finales después del rango
    letterZ = 150;
    wrapperZ = -60;
  }

  // --- 3. ZOOM + WIREFRAME REVEAL ---
  let wrapperY = 0;
  let letterScale = 1;
  // CORREGIDO: Usar 180deg positivo para que esté completamente doblado hacia atrás
  // 180deg positivo = -180deg matemáticamente, pero renderiza mejor en navegadores
  let fold1Rot = 180;
  let letterScrollY = 0;
  let skeletonOpacity = 1;

  if (scrollPercent > p3Start) {
    const prog = Math.min(1, (scrollPercent - p3Start) / (p3End - p3Start));
    const ease = 1 - Math.pow(1 - prog, 3);

    wrapperY = prog * -1500;
    letterScale = 1 + (ease * 0.5);
    // AJUSTADO: Rota de 180 a 0 (desplegándose)
    fold1Rot = 180 - (ease * 180);

    const targetOffset = 1300;
    letterScrollY = prog * targetOffset;

    // Lógica Wireframe: Desaparece al acercarse
    if (prog > 0.6) {
      skeletonOpacity = 1 - ((prog - 0.6) * 2.5); // Desvanecer rápido al final
    } else {
      skeletonOpacity = 1;
    }
  } else {
    skeletonOpacity = 1;
  }

  // --- 4. DESPLIEGUE 2 ---
  // CORREGIDO: Usar 180deg positivo para que esté completamente doblado hacia atrás
  let fold2Rot = 180;
  if (scrollPercent > p4Start) {
    const prog = Math.min(1, (scrollPercent - p4Start) / (p4End - p4Start));
    const ease = 1 - Math.pow(1 - prog, 3);
    fold2Rot = 180 - (ease * 180);
    letterScrollY -= (ease * 350);
  }

  // --- 5. DESPLIEGUE 3 ---
  // CORREGIDO: Usar 180deg positivo para que esté completamente doblado hacia atrás
  let fold3Rot = 180;
  if (scrollPercent > p5Start) {
    const prog = Math.min(1, (scrollPercent - p5Start) / (p5End - p5Start));
    const ease = 1 - Math.pow(1 - prog, 3);
    fold3Rot = 180 - (ease * 180);
    letterScrollY -= (ease * 350);
  }

  // --- APLICAR ---
  const finalLetterY = letterY_Base + letterScrollY;
  const showScrollIndicator = scrollPercent <= 0.9;

  return (
    <>
      {/* Título superior */}
      <div className="fixed top-10 left-0 w-full text-center text-gray-500 z-0 px-4 pointer-events-none">
        <h1 className="text-2xl font-bold mb-2">Carta Interactiva</h1>
        <p className="text-sm">Scroll para desvelar</p>
      </div>

      {/* Escenario fijo */}
      <div className="fixed top-0 left-0 w-full h-full flex justify-center items-center pointer-events-none z-10"
           style={{ perspective: '1200px' }}>

        {/* Contenedor del sobre */}
        <div
          className="relative w-[90vw] max-w-[500px] h-[300px]"
          style={{
            transformStyle: 'preserve-3d',
            willChange: 'transform',
            transform: `translateY(${wrapperY}px) translateZ(${wrapperZ}px)`
          }}
        >
          {/* Fondo del sobre */}
          <div
            className="absolute bottom-0 left-0 w-full h-full bg-gray-300 rounded-b-[10px]"
            style={{
              transform: 'translateZ(-2px)',
              zIndex: 1
            }}
          />

          {/* CARTA PRINCIPAL */}
          <div
            className="absolute top-[40px] left-[5%] w-[90%] h-[220px] bg-white rounded-t-[4px] shadow-[0_-2px_10px_rgba(0,0,0,0.1)]"
            style={{
              transform: `translateY(${finalLetterY}px) translateZ(${letterZ}px) scale(${letterScale})`,
              zIndex: 5,
              transformStyle: 'preserve-3d',
              transformOrigin: 'top center',
              willChange: 'transform'
            }}
          >
            {/* Sección principal */}
            <div className="w-full h-full p-[30px] bg-gradient-to-b from-white to-[#fdfbf7] overflow-hidden relative border-b border-dashed border-gray-200"
                 style={{ backfaceVisibility: 'visible' }}>

              {/* Skeleton Layer (Wireframe) */}
              <div
                className="absolute top-0 left-0 w-full h-full bg-white z-20 p-[30px] flex flex-col gap-[15px] pointer-events-none"
                style={{
                  opacity: Math.max(0, skeletonOpacity),
                  willChange: 'opacity',
                  transition: 'opacity 0.3s ease'
                }}
              >
                <div className="bg-gray-200 rounded h-6 w-[70%] mx-auto" />
                <div className="bg-gray-200 rounded h-0.5 w-[30px] mx-auto" />
                <div className="bg-gray-200 rounded h-3" />
                <div className="bg-gray-200 rounded h-3" />
                <div className="bg-gray-200 rounded h-3 w-[60%] mx-auto" />
                <div className="bg-gray-200 rounded h-3 mt-4" />
              </div>

              {/* Contenido real */}
              <div className="flex flex-col gap-2.5 h-full justify-center opacity-100">
                <h2 className="text-xl text-gray-800 mb-1 text-center font-serif">Hola, Explorador</h2>
                <div className="w-8 h-0.5 bg-red-400 mx-auto my-2" />
                <p className="font-['Courier_New',Courier,monospace] text-gray-700 leading-6 text-[13px] text-center">
                  Lo que ves ahora es el render final.<br />
                  Antes, era solo un boceto.
                </p>
                <p className="text-xs text-gray-400 text-center mt-4">⬇️ Despliega para ver más</p>
              </div>
            </div>

            {/* PLIEGUE 1 */}
            <div
              className="absolute top-full left-0 w-full h-full"
              style={{
                transformOrigin: 'top center',
                transform: `rotateX(${fold1Rot}deg) translateZ(-1px)`,
                transformStyle: 'preserve-3d',
                backfaceVisibility: 'hidden',
                boxShadow: 'inset 0 10px 20px -10px rgba(0,0,0,0.2)'
              }}
            >
              <div className="w-full h-full p-[30px] bg-gradient-to-b from-white to-[#fdfbf7] overflow-hidden relative border-b border-dashed border-gray-200"
                   style={{ backfaceVisibility: 'visible' }}>

                {/* Skeleton Layer */}
                <div
                  className="absolute top-0 left-0 w-full h-full bg-white z-20 p-[30px] flex flex-col gap-[15px] pointer-events-none"
                  style={{
                    opacity: Math.max(0, skeletonOpacity),
                    willChange: 'opacity',
                    transition: 'opacity 0.3s ease'
                  }}
                >
                  <div className="bg-gray-200 rounded h-3 w-[60%]" />
                  <div className="bg-gray-200 rounded h-3" />
                  <div className="bg-gray-200 rounded h-[120px] w-full rounded" />
                </div>

                {/* Contenido real */}
                <div className="flex flex-col gap-2.5 h-full opacity-100">
                  <p className="font-['Courier_New',Courier,monospace] text-gray-700 leading-6 text-[13px]">
                    <strong>Capítulo 1: El Viaje</strong><br />
                    Aquí comienza la aventura. La carta se ha extendido para contarte más detalles.
                  </p>
                  <div className="w-full h-[120px] bg-gray-100 rounded border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 text-xs my-2.5">
                    [Imagen del Viaje]
                  </div>
                </div>
              </div>

              {/* PLIEGUE 2 */}
              <div
                className="absolute top-full left-0 w-full h-full"
                style={{
                  transformOrigin: 'top center',
                  transform: `rotateX(${fold2Rot}deg) translateZ(-2px)`,
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'hidden',
                  boxShadow: 'inset 0 10px 20px -10px rgba(0,0,0,0.2)'
                }}
              >
                <div className="w-full h-full p-[30px] bg-gradient-to-b from-white to-[#fdfbf7] overflow-hidden relative border-b border-dashed border-gray-200"
                     style={{ backfaceVisibility: 'visible' }}>

                  {/* Skeleton Layer */}
                  <div
                    className="absolute top-0 left-0 w-full h-full bg-white z-20 p-[30px] flex flex-col gap-[15px] pointer-events-none"
                    style={{
                      opacity: Math.max(0, skeletonOpacity),
                      willChange: 'opacity',
                      transition: 'opacity 0.3s ease'
                    }}
                  >
                    <div className="bg-gray-200 rounded h-3 w-[60%]" />
                    <div className="bg-gray-200 rounded h-3" />
                    <div className="bg-gray-200 rounded h-[120px] w-full rounded" />
                  </div>

                  {/* Contenido real */}
                  <div className="flex flex-col gap-2.5 h-full opacity-100">
                    <p className="font-['Courier_New',Courier,monospace] text-gray-700 leading-6 text-[13px]">
                      <strong>Capítulo 2: Recuerdos</strong><br />
                      El recuerdo de la familia siempre viaja con nosotros.
                    </p>
                    <div className="w-full h-[120px] bg-gray-100 rounded border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 text-xs my-2.5">
                      [Foto Familiar]
                    </div>
                  </div>

                  {/* PLIEGUE 3 */}
                  <div
                    className="absolute top-full left-0 w-full h-full"
                    style={{
                      transformOrigin: 'top center',
                      transform: `rotateX(${fold3Rot}deg) translateZ(-3px)`,
                      transformStyle: 'preserve-3d',
                      backfaceVisibility: 'hidden',
                      boxShadow: 'inset 0 10px 20px -10px rgba(0,0,0,0.2)'
                    }}
                  >
                    <div className="w-full h-full p-[30px] bg-gradient-to-b from-white to-[#fdfbf7] overflow-hidden relative border-b border-dashed border-gray-200"
                         style={{ backfaceVisibility: 'visible' }}>

                      {/* Skeleton Layer */}
                      <div
                        className="absolute top-0 left-0 w-full h-full bg-white z-20 p-[30px] flex flex-col gap-[15px] pointer-events-none"
                        style={{
                          opacity: Math.max(0, skeletonOpacity),
                          willChange: 'opacity',
                          transition: 'opacity 0.3s ease'
                        }}
                      >
                        <div className="bg-gray-200 rounded h-3" />
                        <div className="bg-gray-200 rounded h-3" />
                        <div className="mt-auto text-center">
                          <div className="bg-gray-200 rounded h-3 w-[60%] mx-auto" />
                        </div>
                      </div>

                      {/* Contenido real */}
                      <div className="flex flex-col justify-between gap-2.5 h-full opacity-100">
                        <div className="font-['Courier_New',Courier,monospace] text-gray-700 leading-6 text-[13px]">
                          <p><strong>Epílogo</strong><br />Gracias por leer hasta el final.</p>
                          <p className="mt-2">Este diseño permite contar historias largas sin perder elegancia.</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-400">Fin del mensaje</p>
                          <div className="text-2xl mt-2">❤️</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bolsillo frontal */}
          <div
            className="absolute bottom-0 left-0 w-full h-full bg-gray-400 rounded-b-[10px] pointer-events-none"
            style={{
              clipPath: 'polygon(0 0, 50% 55%, 100% 0, 100% 100%, 0 100%)',
              transform: 'translateZ(20px)',
              zIndex: 10
            }}
          />

          {/* Solapa */}
          <div
            className="absolute top-0 left-0 w-full h-full bg-[#aeb5bc]"
            style={{
              clipPath: 'polygon(0 0, 50% 55%, 100% 0)',
              transformOrigin: 'top',
              transform: `translateZ(${flapZ}px) rotateX(${flapRot}deg)`,
              zIndex: flapZIndex,
              willChange: 'transform',
              backfaceVisibility: 'visible'
            }}
          />
        </div>

        {/* Indicador de scroll */}
        <div
          className="absolute bottom-[30px] left-1/2 -translate-x-1/2 text-gray-500 z-50 bg-white/90 px-4 py-2 rounded-full shadow-lg font-bold text-xs tracking-wider animate-bounce"
          style={{
            opacity: showScrollIndicator ? 1 : 0,
            transition: 'opacity 0.3s ease'
          }}
        >
          SCROLL DOWN
        </div>
      </div>

      {/* Spacer para scroll */}
      <div style={{ height: '1000vh' }} />
    </>
  );
}
