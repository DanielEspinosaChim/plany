/** Hoja de estilos de la landing web, construida solo con valores de tokens.ts. */
import { colors as c, fonts as f, motion as m, space as s, type as t } from '@/theme/tokens';

export const landingCss = `
/* Expo web fija body{overflow:hidden} y #root a 100% de alto: se libera para que la página haga scroll. */
html,body{height:auto!important;min-height:100%}
body{overflow-x:hidden!important;overflow-y:visible!important}
#root{display:block!important;height:auto!important;min-height:100vh}

*,*::before,*::after{box-sizing:border-box}
body{margin:0;background:${c.white};color:${c.black};font-family:${f.sans};font-weight:400;font-size:${t.body};letter-spacing:-.01em;-webkit-font-smoothing:antialiased}
#top{background:${c.white}}
a{color:inherit;text-decoration:none}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}
:focus-visible{outline:1px solid currentColor;outline-offset:4px}
.pl-small{font-size:${t.small};font-weight:500;letter-spacing:0}
.pl-muted{color:${c.gray}}

/* Header — PDA: logo, enlaces chicos en línea y pill oscuro */
.pl-header{position:fixed;inset:0 0 auto 0;z-index:40;display:flex;align-items:center;justify-content:space-between;padding:${s.gutter};color:${c.white};text-shadow:0 0 20px ${c.textShadow}}
.pl-header{transition:color ${m.base} ${m.easeOut},background ${m.base} ${m.easeOut}}
.pl-header.is-dark{color:${c.black};text-shadow:none;background:${c.white}}
.pl-header.is-dark .pl-burger{background:${c.black};color:${c.white}}
.pl-logo{font-weight:600;font-size:1.6rem;letter-spacing:-.05em}
.pl-nav{display:flex;gap:.25rem;align-items:center;padding:.35rem;border-radius:999px;background:${c.glass};border:1px solid ${c.glassLine};-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);transition:background ${m.base} ${m.easeOut},border-color ${m.base} ${m.easeOut}}
.pl-header.is-dark .pl-nav{background:${c.surface};border-color:${c.line}}
.pl-nav a{font-size:${t.nav};font-weight:500;padding:0 1.1rem;height:2.9rem;display:inline-flex;align-items:center;border-radius:999px;transition:background ${m.fast},color ${m.fast}}
.pl-nav a:not(.pl-pill):hover{background:${c.glassLine}}
.pl-header.is-dark .pl-nav a:not(.pl-pill):hover{background:${c.white}}
.pl-pill{display:inline-flex;align-items:center;gap:.5rem;height:2.4rem;padding:0 1.2rem;border-radius:999px;background:${c.black};color:${c.white};font-size:${t.small};font-weight:500;text-shadow:none;transition:background ${m.fast},color ${m.fast}}
.pl-pill:hover{background:${c.white};color:${c.black}}
.pl-pill--light{background:${c.white};color:${c.black}}
.pl-pill--light:hover{background:${c.black};color:${c.white}}
.pl-pill.is-soon{opacity:.6;cursor:default}
.pl-nav .pl-pill{height:2.9rem;padding:0 1.5rem;font-size:${t.nav};background:${c.white};color:${c.black}}
.pl-nav .pl-pill:hover{background:${c.black};color:${c.white}}
.pl-header.is-dark .pl-nav .pl-pill{background:${c.black};color:${c.white}}
.pl-burger{display:none;width:2.9rem;height:2.9rem;border-radius:999px;background:${c.white};color:${c.black};place-items:center;text-shadow:none}
.pl-burger i{display:block;width:14px;height:1px;background:currentColor;box-shadow:0 4px 0 currentColor;transform:translateY(-2px)}

/* Menú fullscreen (móvil) — blanco WSM */
.pl-menu{position:fixed;inset:0;z-index:50;background:${c.white};color:${c.black};display:grid;grid-template-rows:auto 1fr auto;padding:${s.gutter};opacity:0;visibility:hidden;transition:opacity ${m.base} ${m.easeOut},visibility 0s linear ${m.base}}
.pl-menu.is-open{opacity:1;visibility:visible;transition:opacity ${m.base} ${m.easeOut}}
.pl-menu-top{display:flex;justify-content:space-between;align-items:center}
.pl-menu-list{list-style:none;margin:0;padding:0;align-self:end}
.pl-menu-list a{display:block;font-size:${t.hero};font-weight:500;letter-spacing:-.04em;line-height:1.02;transform:translateY(16px);opacity:0;transition:transform ${m.base} ${m.easeOut},opacity ${m.base} ${m.easeOut}}
.pl-menu.is-open .pl-menu-list a{transform:none;opacity:1}
.pl-menu-foot{display:flex;justify-content:space-between;margin-top:2rem}

/* Video-scroll */
.pl-hero{position:relative;background:${c.black}}
.pl-anchor{position:absolute;left:0;width:1px;height:1px;pointer-events:none}
.pl-stage{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden}
.pl-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.pl-tint{position:absolute;inset:0;background:${c.videoTint};pointer-events:none}
.pl-veil{position:absolute;inset:0;background:${c.veil};opacity:0;pointer-events:none;will-change:opacity}
.pl-beat{position:absolute;color:${c.white};text-shadow:0 0 30px ${c.textShadow};opacity:0;will-change:opacity,transform;pointer-events:none}
.pl-beat.is-live{pointer-events:auto}
.pl-beat h1,.pl-beat h2{font-weight:500;letter-spacing:-.045em;line-height:.98;margin:0}

/* Intro — composición centrada (portada de Susie & Jay) */
.pl-beat--intro{inset:0;display:grid;place-items:center;align-content:center;text-align:center;gap:1.6rem;padding:0 ${s.gutter}}
.pl-kicker{font-size:.7rem;font-weight:500;letter-spacing:.24em;text-transform:uppercase}
.pl-beat--intro h1{font-size:${t.hero};max-width:12ch;line-height:.95}
.pl-sub{margin:0;font-size:${t.body};font-weight:400;letter-spacing:.02em;opacity:.9}
.pl-boxbtn{display:inline-block;padding:.7rem 1.4rem;border:1px solid currentColor;font-size:.68rem;font-weight:500;letter-spacing:.2em;text-transform:uppercase;transition:background ${m.fast},color ${m.fast}}
.pl-boxbtn:hover{background:${c.white};color:${c.black};text-shadow:none}

/* Paneles de información — enunciado + filas */
.pl-beat--panel{left:${s.gutter};right:${s.gutter};top:0;bottom:0;display:grid;grid-template-columns:1fr 1fr;align-items:end;gap:2rem;padding-bottom:15vh}
.pl-beat--panel h2{font-size:${t.title};max-width:16ch}
.pl-rows{list-style:none;margin:0;padding:0;border-top:1px solid ${c.lineOnVideo}}
.pl-rows li{display:flex;justify-content:space-between;align-items:baseline;gap:1rem;padding:.9rem 0;border-bottom:1px solid ${c.lineOnVideo}}
.pl-row-name{font-size:${t.row};font-weight:500;letter-spacing:-.03em}
.pl-row-meta{font-size:${t.small};font-weight:500;text-align:right}

/* Velo — texto negro centrado sobre blanco */
.pl-beat--velo{inset:0;display:grid;place-items:center;text-align:center;color:${c.black};text-shadow:none}
.pl-beat--velo h2{font-size:${t.hero}}

/* Pasos */
.pl-beat--steps{left:${s.gutter};right:${s.gutter};bottom:15vh}
.pl-beat--steps ol{list-style:none;margin:1rem 0 0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:1.2rem;border-top:1px solid ${c.lineOnVideo}}
.pl-beat--steps li{display:grid;gap:.5rem;padding-top:1rem}
.pl-beat--steps b{font-size:${t.small};font-weight:500}
.pl-beat--steps strong{font-size:${t.row};font-weight:500;letter-spacing:-.03em;line-height:1.05}
.pl-beat--steps span{font-size:${t.body};line-height:1.45;max-width:28ch}

/* Final */
.pl-beat--final{inset:0;display:grid;place-items:center;align-content:center;text-align:center}
.pl-beat--final h2{font-size:${t.hero};margin-bottom:2rem}
.pl-btns{display:flex;gap:.6rem;justify-content:center;flex-wrap:wrap}

.pl-chapters{position:absolute;left:50%;bottom:3.2vh;transform:translateX(-50%);width:min(760px,calc(100% - 2 * ${s.gutter}));color:${c.white}}
.pl-chapters ol{list-style:none;margin:0 0 .7rem;padding:0;display:flex;justify-content:space-between}
.pl-chapters a{font-size:.68rem;font-weight:500;letter-spacing:.14em;text-transform:uppercase;opacity:.55;transition:opacity ${m.fast}}
.pl-chapters a:hover,.pl-chapters a.is-active{opacity:1}
.pl-progress{position:relative;height:1px;background:${c.lineOnVideo}}
.pl-progress b{position:absolute;inset:0;background:${c.white};transform-origin:left;transform:scaleX(0)}

/* Mapa interactivo de la península (globo de Susie & Jay) */
.pl-map-section{position:relative;padding:${s.section} ${s.gutter};background:${c.mapBg};overflow:hidden}
.pl-map-head{text-align:center;max-width:720px;margin:0 auto clamp(1rem,3vw,2.5rem)}
.pl-map-head h2{font-size:${t.title};font-weight:500;letter-spacing:-.04em;line-height:1.05;margin:.8rem 0}
.pl-map-stage{--px:0;--py:0;max-width:1500px;margin:0 auto;transform:perspective(1400px) rotateX(calc(var(--py) * -6deg)) rotateY(calc(var(--px) * 8deg));transition:transform ${m.slow} ${m.easeOut}}
.pl-map{display:block;width:100%;height:auto;overflow:visible}
.pl-layer{transition:transform ${m.slow} ${m.easeOut}}
.pl-layer--back{transform:translate(calc(var(--px) * -14px),calc(var(--py) * -10px))}
.pl-layer--front{transform:translate(calc(var(--px) * 22px),calc(var(--py) * 16px))}

/* Entrada: el contorno se dibuja y luego aparecen retícula, líneas, puntos y etiquetas */
.pl-map-land path{fill:${c.white};fill-opacity:0;stroke:${c.mapStroke};stroke-width:1.2;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 2.4s ${m.easeInOut},fill-opacity 1s ease 1.6s}
.pl-map-grid{fill:none;stroke:${c.mapGrid};stroke-width:1;opacity:0;transition:opacity 1.2s ease 1.2s}
.pl-leader{fill:none;stroke:${c.mapStroke};stroke-width:1;opacity:.35;stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 1s ${m.easeOut} calc(1.8s + var(--i) * 120ms),opacity ${m.fast},stroke ${m.fast}}
.pl-dot,.pl-tag{opacity:0;transition:opacity ${m.base} ease calc(1.6s + var(--i) * 120ms)}
.pl-map-stage.is-drawn .pl-map-land path{stroke-dashoffset:0;fill-opacity:1}
.pl-map-stage.is-drawn .pl-map-grid{opacity:1}
.pl-map-stage.is-drawn .pl-leader{stroke-dashoffset:0}
.pl-map-stage.is-drawn .pl-dot,.pl-map-stage.is-drawn .pl-tag{opacity:1}

/* Latido continuo de cada punto */
.pl-dot{fill:${c.black};cursor:pointer}
.pl-pulse{fill:none;stroke:${c.black};stroke-width:1;opacity:0;transform-box:fill-box;transform-origin:center}
.pl-map-stage.is-drawn .pl-pulse{animation:pl-pulse 2.8s ${m.easeOut} infinite;animation-delay:calc(2.2s + var(--i) * 400ms)}
@keyframes pl-pulse{0%{opacity:.5;transform:scale(.2)}70%,100%{opacity:0;transform:scale(1.6)}}
.pl-ripple{fill:none;stroke:${c.black};stroke-width:1.5;transform-box:fill-box;transform-origin:center;animation:pl-ripple 900ms ${m.easeOut} forwards}
@keyframes pl-ripple{from{opacity:.8;transform:scale(.1)}to{opacity:0;transform:scale(2.4)}}
.pl-dot-ring{fill:none;stroke:${c.black};stroke-width:1;opacity:0;transform-box:fill-box;transform-origin:center;transform:scale(.4);transition:opacity ${m.base} ${m.easeOut},transform ${m.base} ${m.easeOut}}

.pl-tag{cursor:pointer;outline:none}
.pl-tag rect{fill:${c.white};stroke:${c.line};stroke-width:1;transition:stroke ${m.fast}}
.pl-tag .pl-tag-bar{fill:${c.mapStroke};stroke:none;transition:fill ${m.fast}}
.pl-tag text{font-family:${f.sans};font-size:17px;font-weight:500;letter-spacing:.14em;fill:${c.gray};transition:fill ${m.fast}}
.pl-zone{transition:opacity ${m.base} ease}
.pl-zone:hover .pl-leader,.pl-zone.is-active .pl-leader,.pl-zone.is-tour .pl-leader{opacity:1;stroke:${c.black}}
.pl-zone:hover .pl-tag text,.pl-zone.is-active .pl-tag text,.pl-zone.is-tour .pl-tag text,.pl-tag:focus-visible text{fill:${c.black}}
.pl-zone:hover .pl-tag-bar,.pl-zone.is-active .pl-tag-bar,.pl-zone.is-tour .pl-tag-bar{fill:${c.black}}
.pl-zone.is-active .pl-dot-ring,.pl-zone.is-tour .pl-dot-ring{opacity:1;transform:scale(1)}
.pl-zone.is-active .pl-tag rect,.pl-tag:focus-visible rect{stroke:${c.black}}
.pl-map-stage.has-active .pl-zone:not(.is-active){opacity:.35}

.pl-map-chips{display:none;list-style:none;margin:1.5rem 0 0;padding:0;flex-wrap:wrap;gap:.5rem;justify-content:center}
.pl-map-chips button{padding:.55rem .9rem;border:1px solid ${c.line};background:${c.white};font-size:.68rem;font-weight:500;letter-spacing:.14em;text-transform:uppercase;color:${c.gray}}
.pl-map-chips button.is-active{border-color:${c.black};color:${c.black}}

/* Panel que se despliega con la galería de la zona */
.pl-map-panel{display:grid;grid-template-rows:0fr;transition:grid-template-rows ${m.slow} ${m.easeOut};max-width:1100px;margin:0 auto}
.pl-map-panel.is-open{grid-template-rows:1fr}
.pl-map-panel>*{overflow:hidden}
.pl-map-panel-inner{margin-top:1.5rem;background:${c.white};border:1px solid ${c.line};padding:clamp(1.2rem,3vw,2rem);animation:pl-fade ${m.base} ${m.easeOut}}
@keyframes pl-fade{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.pl-map-panel-head{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid ${c.line};padding-bottom:.8rem}
.pl-map-panel h3{margin:0;font-size:${t.row};font-weight:600;letter-spacing:-.035em}
.pl-map-venue{display:grid;gap:1rem;padding:1.2rem 0;border-bottom:1px solid ${c.line}}
.pl-map-venue:last-child{border-bottom:0}
.pl-gallery{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:.6rem}
.pl-gallery figure{margin:0;overflow:hidden;background:${c.surface};aspect-ratio:4/3;animation:pl-reveal-img 900ms ${m.easeOut} both;animation-delay:var(--d)}
.pl-gallery img{display:block;width:100%;height:100%;object-fit:cover;transition:transform ${m.slow} ${m.easeOut}}
.pl-gallery figure:hover img{transform:scale(1.06)}
@keyframes pl-reveal-img{from{opacity:0;clip-path:inset(100% 0 0 0)}to{opacity:1;clip-path:inset(0 0 0 0)}}
.pl-map-venue-top{display:flex;justify-content:space-between;align-items:baseline;gap:1rem}
.pl-map-venue p{margin:.4rem 0 .7rem;color:${c.gray};line-height:1.5}
.pl-map-events{display:flex;flex-wrap:wrap;gap:.4rem}
.pl-map-events span{font-size:.66rem;font-weight:500;letter-spacing:.12em;text-transform:uppercase;border:1px solid ${c.line};padding:.35rem .6rem}

.pl-footer{padding:${s.section} ${s.gutter} ${s.gutter};background:${c.white};color:${c.black}}
.pl-footer-grid{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:1.5rem;border-top:1px solid ${c.line};padding-top:1rem}
.pl-footer-grid ul{list-style:none;margin:.8rem 0 0;padding:0;display:grid;gap:.35rem}
.pl-footer-grid a:hover{text-decoration:underline;text-underline-offset:3px}
.pl-wordmark{font-size:${t.mega};font-weight:600;letter-spacing:-.075em;line-height:.78;margin:${s.section} 0 0}
.pl-legal{display:flex;justify-content:space-between;margin-top:1.5rem}

[data-reveal]{opacity:0;transform:translateY(24px);transition:opacity ${m.slow} ${m.easeOut},transform ${m.slow} ${m.easeOut}}
[data-reveal].is-in{opacity:1;transform:none}

@media (max-width:900px){
  .pl-nav a{display:none}
  .pl-nav a.pl-pill{display:inline-flex;height:2.6rem;padding:0 1.1rem}
  .pl-burger{display:grid;width:2.6rem;height:2.6rem}
  .pl-map .pl-tag,.pl-map .pl-leader{display:none}
  .pl-map-chips{display:flex}
  .pl-beat--panel{grid-template-columns:1fr;align-content:end}
  .pl-beat--steps ol{grid-template-columns:1fr 1fr}
  .pl-beat--steps span{display:none}
  .pl-gallery{grid-auto-flow:row;grid-auto-columns:auto}
  .pl-map-stage{transform:none}
  .pl-chapters a{font-size:.56rem;letter-spacing:.08em}
  .pl-footer-grid{grid-template-columns:1fr 1fr}
}
@media (prefers-reduced-motion:reduce){
  .pl-map-land path,.pl-map-grid,.pl-leader,.pl-dot,.pl-tag{transition:none!important;stroke-dashoffset:0!important;opacity:1!important}
  .pl-pulse,.pl-ripple,.pl-gallery figure{animation:none!important}
  [data-reveal]{opacity:1;transform:none;transition:none}
  .pl-menu,.pl-menu-list a{transition:none}
}
`;
