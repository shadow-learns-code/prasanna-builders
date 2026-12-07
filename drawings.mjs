// Engineer's line drawings. Plain SVG, drawn in the page's own ink and accent colours.
const S = 'fill="none" stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
const T = 'fill="none" stroke="var(--muted)" stroke-width="1"';
const A = 'fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-linecap="round"';
const hatch = (x, y, w, n = 8) =>
  Array.from({ length: n }, (_, i) => `<path d="M${x + (i * w) / n} ${y + 14}l8-14" ${T}/>`).join('');

const grid = `<defs><pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="var(--muted)" stroke-opacity=".18" stroke-width=".8"/></pattern></defs><rect width="400" height="300" fill="url(#g)"/>`;

export function elevation(stage, label) {
  // stage 1 foundation, 2 walls, 3 roof slab, 4 finished
  let s = `<svg viewBox="0 0 400 300" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${grid}`;
  s += `<path d="M20 220H380" ${S}/>`; // ground line
  s += hatch(24, 222, 352, 22).replace(/y="/g, 'y="');
  // footings and plinth always
  s += `<rect x="80" y="220" width="240" height="22" ${S} stroke-dasharray="${stage > 1 ? '3 4' : '0'}"/>`;
  s += `<path d="M70 242h260v10H70z" ${S} stroke-dasharray="${stage > 1 ? '3 4' : '0'}"/>`;
  s += `<path d="M80 220V200h240v20" ${S}/>`; // plinth beam
  s += `<path d="M96 200V220M160 200V220M240 200V220M304 200V220" ${T}/>`;
  if (stage === 1) {
    s += `<path d="M330 170v-40M340 130h-20" ${A}/><text x="296" y="122" font-size="11" fill="var(--accent)">1.5 m</text>`;
  }
  if (stage >= 2) {
    // walls
    s += `<path d="M84 200V96h232v104" ${S}/>`;
    s += `<path d="M84 150h232" ${T}/>`; // lintel line
    // columns
    s += `<path d="M96 96v104M304 96v104M200 96v104" ${T}/>`;
    // openings
    s += `<rect x="110" y="120" width="60" height="50" ${S}/>`;
    s += `<rect x="228" y="120" width="60" height="50" ${S}/>`;
    s += `<path d="M178 200v-62h32v62" ${S}/>`;
  }
  if (stage >= 3) {
    s += `<path d="M72 96h256" ${S}/><path d="M72 96v-10h256v10" ${S}/>`; // slab + parapet
    s += `<path d="M104 120h72M222 120h72" ${S}/>`; // sunshade
    s += `<rect x="150" y="60" width="26" height="26" ${S}/>`; // water tank
  }
  if (stage >= 4) {
    s += `<path d="M110 145h60M228 145h60M140 120v50M258 120v50" ${T}/>`; // window frames
    s += `<path d="M178 168h32M194 138v62" ${T}/>`; // door panels
    s += `<path d="M170 200h48v6h-48zM164 206h60v6h-60z" ${S}/>`; // steps
    s += `<path d="M20 190h56v30M324 190h56v30" ${S}/>`; // compound wall
    s += `<path d="M334 70l24-8M334 80l24-8" ${A}/>`;
  }
  s += `</svg>`;
  return s;
}

export function foundation(label) {
  return `<svg viewBox="0 0 400 300" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${grid}
<path d="M20 90H380" ${S}/>${hatch(24, 92, 352, 22)}
<path d="M20 190H380" stroke="var(--accent)" stroke-width="1.4" stroke-dasharray="6 5"/>
<text x="26" y="184" font-size="11" fill="var(--accent)">water table</text>
<path d="M150 90V150H120v26h160v-26H250V90" ${S}/>
<path d="M130 160h140M130 168h140" ${T}/>
<path d="M170 100v70M200 100v70M230 100v70" ${T}/>
<path d="M290 90v86" ${T}/><path d="M285 100h10M285 170h10" ${T}/>
<text x="300" y="140" font-size="11" fill="var(--muted)">depth by soil test</text>
<path d="M120 200h160v10H120z" ${S}/><text x="120" y="232" font-size="11" fill="var(--muted)">PCC bed, plinth tied with beam</text>
</svg>`;
}

export function plan(label) {
  return `<svg viewBox="0 0 400 300" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${grid}
<rect x="60" y="40" width="280" height="220" ${S} stroke-width="3"/>
<path d="M60 150h130M190 40v110M190 150v110M260 150h80M260 150v110" ${S}/>
<path d="M190 100h0M175 150a15 15 0 0 1 15-15" ${T}/>
<path d="M130 40h40M70 40h20M250 40h60" stroke="var(--paper,#fff)" stroke-width="5"/>
<path d="M130 40h40M250 40h60M60 210v30" ${T}/>
<text x="90" y="100" font-size="12" fill="var(--ink)">Hall</text>
<text x="230" y="100" font-size="12" fill="var(--ink)">Bedroom</text>
<text x="86" y="210" font-size="12" fill="var(--ink)">Kitchen</text>
<text x="208" y="210" font-size="12" fill="var(--ink)">Bedroom</text>
<text x="272" y="210" font-size="12" fill="var(--ink)">Bath</text>
<path d="M60 275h280M60 270v10M340 270v10" ${A}/><text x="176" y="292" font-size="11" fill="var(--accent)">12 m</text>
</svg>`;
}

export function sheet(label) {
  const strip = x => x.replace(/<\/?svg[^>]*>/g, '').replace(/<defs>.*?<\/defs><rect[^>]*\/>/, '');
  return `<svg viewBox="0 0 400 500" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
<defs><pattern id="g2" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="var(--muted)" stroke-opacity=".18" stroke-width=".8"/></pattern></defs><rect width="400" height="500" fill="url(#g2)"/>
<g transform="translate(0 14)">${strip(elevation(4, ''))}</g>
<g transform="translate(196 292) scale(.5)">${strip(plan(''))}</g>
<rect x="8" y="8" width="384" height="484" ${S}/>
<path d="M8 440h384" ${T}/>
</svg>`;
}

export function portrait(label) {
  return `<svg viewBox="0 0 400 480" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="480" fill="var(--surface)"/>
<circle cx="200" cy="190" r="62" ${S}/><path d="M80 430c10-90 60-120 120-120s110 30 120 120" ${S}/>
<path d="M150 150c10-30 90-30 100 0" ${T}/>
<text x="200" y="460" text-anchor="middle" font-size="13" fill="var(--muted)">Photo of Er. Prasanna goes here</text></svg>`;
}

export function favicon() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#26251e"/><path d="M12 50V30L32 14l20 16v20z M26 50V36h12v14" fill="none" stroke="#dfdedb" stroke-width="3.5" stroke-linejoin="round"/></svg>`;
}
