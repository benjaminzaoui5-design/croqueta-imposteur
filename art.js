/* La Croqueta — icônes (style trait 24 px) et illustrations originales de chaque jeu */
const ICONS={
 play:'<path d="M7 4v16l13-8z" fill="currentColor" stroke="none"/>',pause:'<path d="M8 5v14M16 5v14"/>',
 vol:'<path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
 volLow:'<path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>',
 volOff:'<path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="m16 9 5 6M21 9l-5 6"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 13.6a6.5 6.5 0 0 1 3.5 6.4"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 crown:'<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="currentColor" fill-opacity=".18"/>',
 copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
 link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
 share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
 logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
 left:'<path d="m15 18-6-6 6-6"/>',right:'<path d="m9 18 6-6-6-6"/>',arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 check:'<path d="M20 6 9 17l-5-5"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor" fill-opacity=".2"/>',
 flame:'<path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-9-1 2-2 3-4 3 0-2 0-4-2-6-1 3-4 6-4 11 0 5 3 8 7 8z" fill="currentColor" fill-opacity=".2"/>',
 trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a4 4 0 0 1-4 4M7 5H4v2a4 4 0 0 0 4 4"/>',
 star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
 heart:'<path d="M12 20s-7-4.4-9-9A5 5 0 0 1 12 6a5 5 0 0 1 9 5c-2 4.6-9 9-9 9z" fill="currentColor"/>',
 eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 eyeOff:'<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.5 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
 lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>',
 music:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
 disc:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 6.5a5.5 5.5 0 0 1 5.5 5.5"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
 chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z"/>',
 send:'<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
 sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
 refresh:'<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5"/>',
 sparkles:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
 upload:'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',download:'<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
 alert:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.01"/>',
 flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 dice:'<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
 chef:'<path d="M7 14a4 4 0 1 1 1.3-7.8A4 4 0 0 1 16 5.5 4 4 0 1 1 17 14v6H7zM7 17h10"/>',
 utensils:'<path d="M7 2v20M4 2v6a3 3 0 0 0 6 0V2M17 22V2c-2 0-4 3-4 7s2 5 4 5"/>',
 headphones:'<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 book:'<path d="M4 19V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0 0 4h14"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 ghost:'<path d="M5 21V10a7 7 0 0 1 14 0v11l-2.5-2-2.3 2-2.2-2-2.2 2-2.3-2z"/><path d="M9.5 10.5h.01M14.5 10.5h.01"/>',
 shuffle:'<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
 shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
 mask:'<path d="M3 8c3-2 15-2 18 0 0 6-3 9-6 9-1.5 0-2-2-3-2s-1.5 2-3 2c-3 0-6-3-6-9z"/><path d="M7 11h3M14 11h3"/>',
 tv:'<rect x="2" y="6" width="20" height="13" rx="2"/><path d="M8 2l4 4 4-4M7 22h10"/>',
 buzzer:'<path d="M4 18h16v3H4zM6 18a6 6 0 0 1 12 0M12 4v3M5 7l2 2M19 7l-2 2"/>',
 medal:'<circle cx="12" cy="15" r="6"/><path d="M8 3h8l-2 6h-4z"/>',
 home:'<path d="M3 11 12 3l9 8v10H3z"/><path d="M9 21v-6h6v6"/>',
 skip:'<path d="M5 4v16l11-8zM19 5v14"/>',
 gamepad:'<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="12" r="1" fill="currentColor"/><circle cx="18" cy="14" r="1" fill="currentColor"/>',
 layers:'<path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5"/>',
 join:'<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>',
 ballot:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="m9 6 2 2 4-5M8 15h8"/>',
 roulette:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5"/>',
 folder:'<path d="M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 hat:'<path d="M2 17h20M5 17c0-5 2-11 7-11s7 6 7 11"/><path d="M5 14h14"/>',
 wand:'<path d="m15 4 5 5L9 20l-5-5zM13 6l5 5"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
 pin:'<path d="M12 21s-7-6.3-7-12a7 7 0 0 1 14 0c0 5.7-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
 dots:'<circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/>',
 hand:'<path d="M8 13V5a1.5 1.5 0 0 1 3 0v6M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5a1.5 1.5 0 0 1 3 0v8M17 13v-2a1.5 1.5 0 0 1 3 0v4a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.8-3L3.5 15a1.6 1.6 0 0 1 2.5-2l2 2"/>'
};
const ic=(n,c='')=>`<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||ICONS.info}</svg>`;
const SHAPE=['<path d="M12 3 22 20H2z"/>','<path d="M12 2 22 12 12 22 2 12z"/>','<circle cx="12" cy="12" r="9.5"/>','<rect x="3" y="3" width="18" height="18" rx="3"/>'];
const shape=(i,s=28)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="currentColor" aria-hidden="true">${SHAPE[i]}</svg>`;

/* Logo : la croquette dorée de La Croqueta */
const LOGO=`<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="lgC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe066"/><stop offset="1" stop-color="#f0a51c"/></linearGradient></defs><rect x="8" y="4" width="32" height="40" rx="16" fill="url(#lgC)" transform="rotate(-14 24 24)"/><g transform="rotate(-14 24 24)" fill="#b8740b" opacity=".55"><circle cx="16" cy="30" r="1.5"/><circle cx="31" cy="34" r="1.3"/><circle cx="29" cy="13" r="1.2"/><circle cx="20" cy="38" r="1"/></g><circle cx="19.5" cy="21" r="3.2" fill="#fff"/><circle cx="28.5" cy="19" r="3.2" fill="#fff"/><circle cx="20.3" cy="21.5" r="1.7" fill="#0b1424"/><circle cx="29.3" cy="19.5" r="1.7" fill="#0b1424"/><path d="M20 28q5 3.5 9.5-1" stroke="#0b1424" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`;

/* ---------- Illustrations (viewBox 400 x 250) ---------- */
const ART={
 imposteur:()=>`<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="aiS" cx=".62" cy=".08" r=".9"><stop offset="0" stop-color="#5b2a6e"/><stop offset=".55" stop-color="#1d1030"/><stop offset="1" stop-color="#0e0818"/></radialGradient><linearGradient id="aiF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9a66b"/><stop offset="1" stop-color="#a88350"/></linearGradient><linearGradient id="aiL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4" stop-opacity=".35"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient></defs>
 <rect width="400" height="250" fill="url(#aiS)"/><path d="M250 0 330 0 400 250 150 250z" fill="url(#aiL)"/>
 <g transform="rotate(-8 170 150)"><rect x="70" y="80" width="190" height="130" rx="6" fill="#8a6a3c"/><path d="M70 86a6 6 0 0 1 6-6h52l10 12h116a6 6 0 0 1 6 6v106a6 6 0 0 1-6 6H76a6 6 0 0 1-6-6z" fill="url(#aiF)"/>
 <rect x="94" y="120" width="120" height="8" rx="3" fill="#7d5d32" opacity=".5"/><rect x="94" y="136" width="90" height="8" rx="3" fill="#7d5d32" opacity=".5"/><rect x="94" y="152" width="104" height="8" rx="3" fill="#7d5d32" opacity=".5"/>
 <g transform="rotate(-10 180 180)"><rect x="128" y="166" width="118" height="30" rx="4" fill="none" stroke="#d6324a" stroke-width="4"/><text x="187" y="187" text-anchor="middle" font-family="Special Elite,Courier New,monospace" font-size="15" font-weight="700" fill="#d6324a" letter-spacing="1">CONFIDENTIEL</text></g></g>
 <g transform="translate(262 52) rotate(12)"><rect width="78" height="110" rx="9" fill="#24123a" stroke="#e5484d" stroke-width="3"/><rect x="8" y="8" width="62" height="94" rx="5" fill="none" stroke="#e5484d" stroke-opacity=".5" stroke-dasharray="3 4"/><path d="M39 34c-14 0-17 10-17 22h34c0-12-3-22-17-22z" fill="#e5484d" opacity=".9"/><path d="M16 56h46" stroke="#e5484d" stroke-width="4" stroke-linecap="round"/><text x="39" y="86" text-anchor="middle" font-family="Bricolage Grotesque,sans-serif" font-size="22" font-weight="800" fill="#f6d6db">?</text></g>
 <g transform="translate(300 170)"><circle r="30" fill="#ffffff" fill-opacity=".08" stroke="#f2f4f8" stroke-width="7"/><path d="M20 22 46 48" stroke="#f2f4f8" stroke-width="10" stroke-linecap="round"/><path d="M-14-14a18 18 0 0 1 16-6" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/></g>
 <g fill="#e5484d" opacity=".9"><circle cx="40" cy="40" r="2"/><circle cx="58" cy="26" r="1.5"/><circle cx="360" cy="30" r="2"/></g></svg>`,
 jeopardy:()=>{let t='';const v=[100,200,300,400,500];for(let r=0;r<4;r++)for(let c=0;c<5;c++){const x=40+c*66,y=62+r*42;t+=`<rect x="${x}" y="${y}" width="60" height="36" rx="5" fill="${(r+c)%3?'#123d9c':'#0f3486'}" stroke="#2f7bff" stroke-opacity=".5"/><text x="${x+30}" y="${y+25}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="17" fill="#f5c542">${v[r+ (c%2)]||500}</text>`}
  return `<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="ajB" cx=".5" cy="0" r="1.1"><stop offset="0" stop-color="#1a4fd6"/><stop offset=".55" stop-color="#071b4d"/><stop offset="1" stop-color="#030b22"/></radialGradient><linearGradient id="ajL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc3ff" stop-opacity=".35"/><stop offset="1" stop-color="#9cc3ff" stop-opacity="0"/></linearGradient></defs><rect width="400" height="250" fill="url(#ajB)"/><path d="M60 0h30L170 250H40z" fill="url(#ajL)"/><path d="M310 0h30l20 250H230z" fill="url(#ajL)"/>
  <rect x="30" y="20" width="340" height="226" rx="12" fill="#041038" stroke="#f5c542" stroke-width="3"/>${[0,1,2,3,4].map(c=>`<rect x="${40+c*66}" y="30" width="60" height="26" rx="5" fill="#0a2a73"/><rect x="${48+c*66}" y="40" width="${30+c*3%14}" height="6" rx="3" fill="#cfe0ff" opacity=".8"/>`).join('')}${t}<g fill="#f5c542">${[0,1,2,3,4,5,6,7,8].map(i=>`<circle cx="${50+i*38}" cy="246" r="3"/>`).join('')}</g></svg>`},
 blindtest:()=>`<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="abG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4d6d"/><stop offset="1" stop-color="#ffb703"/></linearGradient><radialGradient id="abB" cx=".3" cy=".3" r="1"><stop offset="0" stop-color="#2a1430"/><stop offset="1" stop-color="#0b0b10"/></radialGradient><radialGradient id="abV" cx=".5" cy=".5" r=".5"><stop offset=".18" stop-color="#111"/><stop offset=".19" stop-color="#1c1c1c"/><stop offset="1" stop-color="#0a0a0a"/></radialGradient></defs>
 <rect width="400" height="250" fill="url(#abB)"/><circle cx="300" cy="40" r="120" fill="#ff4d6d" opacity=".12"/>
 <g transform="translate(205 125)"><circle r="92" fill="url(#abV)"/>${[80,70,60,50,40].map(r=>`<circle r="${r}" fill="none" stroke="#fff" stroke-opacity=".06"/>`).join('')}<circle r="30" fill="url(#abG)"/><circle r="4" fill="#0b0b10"/><path d="M-60-50a80 80 0 0 1 40-20" stroke="#fff" stroke-opacity=".25" stroke-width="5" stroke-linecap="round"/></g>
 <rect x="42" y="40" width="170" height="170" rx="14" fill="url(#abG)"/><g fill="#0b0b10" opacity=".85">${Array.from({length:13},(_,i)=>{const h=[30,60,90,50,110,70,40,96,64,120,56,80,36][i];return `<rect x="${58+i*11.5}" y="${170-h}" width="7" height="${h}" rx="3.5"/>`}).join('')}</g>
 <text x="58" y="70" font-family="Bricolage Grotesque,sans-serif" font-weight="800" font-size="20" fill="#0b0b10">? ? ?</text></svg>`,
 quiz:()=>`<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="aqB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#191c2b"/><stop offset="1" stop-color="#0b0d16"/></linearGradient></defs><rect width="400" height="250" fill="url(#aqB)"/>
 <g transform="skewX(-8) translate(40 0)">${[['#ff4757',0],['#2e86ff',1],['#ffc312',2],['#2ed573',3]].map(([c,i])=>{const x=40+(i%2)*150,y=70+Math.floor(i/2)*82;return `<rect x="${x}" y="${y}" width="140" height="70" rx="12" fill="${c}"/><g transform="translate(${x+16} ${y+21})" fill="#fff">${SHAPE[i].replace('/>',' transform="scale(1.15)"/>')}</g><rect x="${x+58}" y="${y+26}" width="${60-i*6}" height="9" rx="4.5" fill="#fff" opacity=".85"/>`}).join('')}</g>
 <g transform="translate(332 42)"><circle r="28" fill="#0b0d16" stroke="#2a2f45" stroke-width="6"/><circle r="28" fill="none" stroke="#ffc312" stroke-width="6" stroke-dasharray="176" stroke-dashoffset="60" transform="rotate(-90)" stroke-linecap="round"/><text y="9" text-anchor="middle" font-family="Bricolage Grotesque,sans-serif" font-weight="800" font-size="26" fill="#fff">7</text></g>
 <path d="M48 26 34 52h12l-4 20 16-28H46z" fill="#ffc312"/></svg>`,
 foodle:()=>`<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="afB" cx=".5" cy=".35" r=".9"><stop offset="0" stop-color="#fff6e6"/><stop offset="1" stop-color="#f6dfc0"/></radialGradient><linearGradient id="afD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset="1" stop-color="#b9c1cb"/></linearGradient></defs><rect width="400" height="250" fill="url(#afB)"/>
 <circle cx="60" cy="60" r="70" fill="#e8743b" opacity=".12"/><circle cx="350" cy="210" r="80" fill="#3f7d3a" opacity=".1"/>
 <ellipse cx="200" cy="200" rx="128" ry="26" fill="#d8b892" opacity=".5"/><ellipse cx="200" cy="192" rx="118" ry="24" fill="#fff"/><ellipse cx="200" cy="190" rx="92" ry="16" fill="#f2ebe1"/>
 <g transform="translate(0 -14) rotate(-6 200 150)"><path d="M108 182a92 80 0 0 1 184 0z" fill="url(#afD)"/><path d="M124 168a76 70 0 0 1 60-58" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/><rect x="100" y="178" width="200" height="10" rx="5" fill="#9aa4b0"/><circle cx="200" cy="96" r="10" fill="#9aa4b0"/></g>
 <g stroke="#c9a27a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"><path d="M170 62q-8-14 0-26"/><path d="M200 56q-8-14 0-26"/><path d="M230 62q-8-14 0-26"/></g>
 <g fill="#3f7d3a"><path d="M330 70q30-24 46 2-26 18-46-2z"/><path d="M318 96q18-30 46-16-14 26-46 16z" opacity=".8"/></g><path d="M332 72l40 2" stroke="#2c5a28" stroke-width="2"/>
 <g transform="translate(34 120) rotate(-12)" fill="#3b2a1e"><rect x="0" y="0" width="7" height="100" rx="3.5"/><rect x="-6" y="0" width="3" height="30" rx="1.5"/><rect x="10" y="0" width="3" height="30" rx="1.5"/></g>
 <circle cx="96" cy="44" r="6" fill="#e8743b"/><circle cx="114" cy="30" r="3" fill="#e8743b"/></svg>`,
 rapdle:()=>`<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><pattern id="arH" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.4" fill="#f2efe8" opacity=".14"/></pattern></defs><rect width="400" height="250" fill="#0b0b0b"/><rect width="400" height="250" fill="url(#arH)"/>
 <text x="-6" y="214" font-family="Anton,Impact,sans-serif" font-size="210" fill="#f2efe8" opacity=".95" letter-spacing="-4">RAP</text>
 <rect x="248" y="26" width="128" height="128" fill="#d4ff3a"/><g transform="translate(312 90)"><circle r="52" fill="#0b0b0b"/>${[46,38,30].map(r=>`<circle r="${r}" fill="none" stroke="#fff" stroke-opacity=".12"/>`).join('')}<circle r="16" fill="#d4ff3a"/><circle r="3" fill="#0b0b0b"/></g>
 <g transform="translate(184 22) rotate(18)"><rect x="-13" y="0" width="26" height="44" rx="13" fill="#f2efe8"/><path d="M-13 14h26M-13 22h26M-13 30h26" stroke="#0b0b0b" stroke-width="2"/><rect x="-4" y="44" width="8" height="58" rx="3" fill="#f2efe8"/></g>
 <rect x="22" y="22" width="100" height="20" fill="#d4ff3a"/><text x="29" y="37" font-family="JetBrains Mono,monospace" font-size="12" font-weight="700" fill="#0b0b0b">EXPLICIT ID</text></svg>`,
 langue:()=>`<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="alB" cx=".5" cy=".1" r="1"><stop offset="0" stop-color="#14508f"/><stop offset=".55" stop-color="#0c3a6b"/><stop offset="1" stop-color="#061a33"/></radialGradient></defs><rect width="400" height="250" fill="url(#alB)"/>
 <g transform="translate(200 140)" fill="none" stroke="#f9d71c" stroke-opacity=".55" stroke-width="2"><circle r="84"/><ellipse rx="36" ry="84"/><ellipse rx="70" ry="84"/><path d="M-84 0h168M-74-38h148M-74 38h148"/></g>
 ${[['Hola',58,58,-6],['Привет',262,48,5],['こんにちは',236,206,-4],['Jambo',52,192,6],['مرحبا',300,128,-3]].map(([t,x,y,r])=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-6" y="-24" width="${t.length*13+30}" height="38" rx="14" fill="#fff"/><path d="M8 13l-6 12 16-12z" fill="#fff"/><text x="9" y="2" font-family="Bricolage Grotesque,sans-serif" font-weight="800" font-size="18" fill="#0c3a6b">${t}</text></g>`).join('')}
 <g transform="translate(176 104)"><rect width="48" height="72" rx="24" fill="#f9d71c"/><path d="M10 38a14 14 0 0 0 28 0" stroke="#0c3a6b" stroke-width="4" fill="none" stroke-linecap="round"/></g></svg>`,
 qpuc:()=>`<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="aqcB" cx=".5" cy=".2" r="1"><stop offset="0" stop-color="#1c2d5e"/><stop offset=".6" stop-color="#0a1330"/><stop offset="1" stop-color="#050a1a"/></radialGradient><linearGradient id="aqcG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a1"/><stop offset="1" stop-color="#d9a441"/></linearGradient><linearGradient id="aqcL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="400" height="250" fill="url(#aqcB)"/><path d="M180 0h40l70 250H110z" fill="url(#aqcL)"/>
 ${[70,200,330].map((x,i)=>`<g transform="translate(${x} 150)"><path d="M-46 70l8-62h76l8 62z" fill="#0e1b45" stroke="#d9a441" stroke-width="2"/><rect x="-40" y="10" width="80" height="22" rx="4" fill="#050a1a"/><text y="27" text-anchor="middle" font-family="Bricolage Grotesque,sans-serif" font-weight="800" font-size="18" fill="${i===1?'#ffe7a1':'#9fb3e8'}">${[7,9,4][i]}</text><ellipse cy="2" rx="16" ry="6" fill="${i===1?'url(#aqcG)':'#c23b4c'}"/></g>`).join('')}
 <circle cx="200" cy="66" r="34" fill="none" stroke="url(#aqcG)" stroke-width="4"/><text x="200" y="78" text-anchor="middle" font-family="Bricolage Grotesque,sans-serif" font-weight="800" font-size="34" fill="#ffe7a1">?</text></svg>`,
 studio:()=>`<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="250" fill="#16181d"/>${[[40,40,'#8b5cf6'],[150,40,'#3b82f6'],[260,40,'#22c55e'],[40,140,'#f59e0b'],[150,140,'#ef4444'],[260,140,'#14b8a6']].map(([x,y,c],i)=>`<g transform="translate(${x} ${y})"><rect width="100" height="80" rx="12" fill="#202329" stroke="#30343c"/><rect x="12" y="14" width="22" height="22" rx="6" fill="${c}" opacity=".9"/><rect x="12" y="46" width="${50+i*4}" height="7" rx="3.5" fill="#e5e7eb" opacity=".8"/><rect x="12" y="60" width="${36+i*5}" height="6" rx="3" fill="#9ca3af" opacity=".5"/></g>`).join('')}</svg>`
};
