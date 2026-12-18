import { T170_PLAN_BOXES } from './t170A1Layout';

const SERIF_FONT = "'Liberation Serif', 'Times New Roman', serif";
const SANS_FONT = "'Liberation Sans', 'Arial', sans-serif";

/**
 * Генерирует SVG-схему кинематической компоновки узлов трансмиссии трактора Т-170
 * для наглядной иллюстрации в разделе 1.1 пояснительной записки.
 */
export function buildTransmissionNodesSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 360" width="860" height="360">
  <rect x="0" y="0" width="860" height="360" fill="#ffffff" />
  <defs>
    <marker id="flowArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 2 L 10 5 L 0 8 z" fill="#1e293b" />
    </marker>
    <linearGradient id="steelBody" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f1f5f9" />
      <stop offset="50%" stop-color="#cbd5e1" />
      <stop offset="100%" stop-color="#94a3b8" />
    </linearGradient>
    <linearGradient id="steelVert" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f1f5f9" />
      <stop offset="50%" stop-color="#cbd5e1" />
      <stop offset="100%" stop-color="#94a3b8" />
    </linearGradient>
  </defs>

  <!-- Main longitudinal & transverse axes (trimmed cleanly to housing edges) -->
  <line x1="122" y1="168" x2="672" y2="168" stroke="#64748b" stroke-width="1.0" stroke-dasharray="14 4 2 4" />
  <line x1="636" y1="58" x2="636" y2="278" stroke="#64748b" stroke-width="1.0" stroke-dasharray="14 4 2 4" />

  <!-- Дизель Д-160 (источник момента) -->
  <rect x="26" y="122" width="96" height="92" rx="4" fill="#f8fafc" stroke="#334155" stroke-width="1.6" stroke-dasharray="5 3" />
  <text x="74" y="159" text-anchor="middle" font-family="${SERIF_FONT}" font-size="13" font-weight="700" fill="#1e293b">Двигатель</text>
  <text x="74" y="177" text-anchor="middle" font-family="${SERIF_FONT}" font-size="13" font-weight="700" fill="#1e293b">Д-160</text>
  <text x="74" y="195" text-anchor="middle" font-family="${SERIF_FONT}" font-size="11" fill="#475569">(125 кВт)</text>

  <!-- Shaft D-160 -> Clutch -->
  <rect x="122" y="160" width="24" height="16" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.4" />
  <line x1="126" y1="146" x2="142" y2="146" stroke="#1e293b" stroke-width="1.1" marker-end="url(#flowArr)" />

  <!-- 1. Главная муфта сцепления 18-14-126СП -->
  <g>
    <rect x="146" y="118" width="76" height="100" rx="3" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.8" />
    <!-- Friction discs inside housing -->
    <rect x="163" y="128" width="5" height="80" fill="#334155" />
    <rect x="176" y="126" width="6" height="84" fill="#0f172a" />
    <rect x="190" y="128" width="5" height="80" fill="#334155" />
    <rect x="202" y="138" width="12" height="60" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.1" />
    <text x="184" y="236" text-anchor="middle" font-family="${SERIF_FONT}" font-size="10.2" fill="#334155">18-14-126СП</text>
    <circle cx="184" cy="96" r="11" fill="#ffffff" stroke="#0f172a" stroke-width="1.3" />
    <text x="184" y="100" text-anchor="middle" font-family="${SERIF_FONT}" font-size="12" font-weight="700" fill="#0f172a">1</text>
    <line x1="184" y1="107" x2="184" y2="118" stroke="#0f172a" stroke-width="1.0" />
  </g>

  <!-- 2. Карданная передача -->
  <g>
    <rect x="222" y="156" width="13" height="24" rx="1" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.4" />
    <line x1="228.5" y1="156" x2="228.5" y2="180" stroke="#0f172a" stroke-width="1.1" />
    <rect x="235" y="161" width="52" height="14" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.4" />
    <rect x="287" y="156" width="13" height="24" rx="1" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.4" />
    <line x1="293.5" y1="156" x2="293.5" y2="180" stroke="#0f172a" stroke-width="1.1" />
    <circle cx="261" cy="126" r="11" fill="#ffffff" stroke="#0f172a" stroke-width="1.3" />
    <text x="261" y="130" text-anchor="middle" font-family="${SERIF_FONT}" font-size="12" font-weight="700" fill="#0f172a">2</text>
    <line x1="261" y1="137" x2="261" y2="161" stroke="#0f172a" stroke-width="1.0" />
  </g>

  <!-- 3. Коробка передач 50-12-100СП -->
  <g>
    <rect x="300" y="96" width="166" height="144" rx="4" fill="#f8fafc" stroke="#0f172a" stroke-width="2.0" />
    <!-- Shafts anchored cleanly to housing walls with bearing blocks -->
    ${[126, 168, 206]
      .map(
        (sy) => `
    <rect x="300" y="${sy - 7}" width="7" height="14" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.0" />
    <rect x="459" y="${sy - 7}" width="7" height="14" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.0" />
    <rect x="307" y="${sy - 3}" width="152" height="6" fill="#475569" stroke="#0f172a" stroke-width="0.9" />`,
      )
      .join('')}
    <!-- Meshing gear pairs -->
    <rect x="328" y="110" width="12" height="32" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <rect x="328" y="142" width="12" height="52" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <rect x="357" y="108" width="13" height="36" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <rect x="357" y="144" width="13" height="48" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <rect x="357" y="192" width="13" height="28" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <rect x="389" y="114" width="12" height="24" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <rect x="389" y="152" width="12" height="32" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <rect x="389" y="194" width="12" height="24" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <rect x="421" y="108" width="14" height="36" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <rect x="421" y="156" width="14" height="24" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <text x="383" y="254" text-anchor="middle" font-family="${SERIF_FONT}" font-size="10.4" font-weight="700" fill="#0f172a">50-12-100СП (8F / 4R)</text>
    <circle cx="383" cy="70" r="11" fill="#ffffff" stroke="#0f172a" stroke-width="1.3" />
    <text x="383" y="74" text-anchor="middle" font-family="${SERIF_FONT}" font-size="12" font-weight="700" fill="#0f172a">3</text>
    <line x1="383" y1="81" x2="383" y2="96" stroke="#0f172a" stroke-width="1.0" />
  </g>

  <!-- Coupling KP -> Rear Axle -->
  <rect x="466" y="159" width="42" height="18" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.4" />
  <line x1="474" y1="146" x2="498" y2="146" stroke="#1e293b" stroke-width="1.1" marker-end="url(#flowArr)" />

  <!-- 4. Задний мост и бортовые фрикционы 50-13-100 -->
  <g>
    <rect x="508" y="92" width="166" height="152" rx="4" fill="#f1f5f9" stroke="#0f172a" stroke-width="2.0" />
    <!-- Input pinion shaft -->
    <rect x="508" y="162" width="22" height="12" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <!-- Bevel pinion & crown gear -->
    <polygon points="528,156 549,146 549,190 528,180" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.4" />
    <polygon points="555,128 575,137 575,199 555,208" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.4" />
    <!-- Cross drive from crown gear to vertical axle shaft -->
    <rect x="575" y="161" width="53" height="14" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.3" />
    <!-- Vertical axle shaft running smoothly through both steering clutches -->
    <rect x="629" y="56" width="14" height="224" fill="url(#steelVert)" stroke="#0f172a" stroke-width="1.4" />
    <!-- Differential / central junction block -->
    <rect x="623" y="155" width="26" height="26" rx="2" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.4" />
    <!-- Top & bottom steering clutches (БФ) -->
    <rect x="602" y="102" width="68" height="32" rx="2" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.5" />
    <line x1="615" y1="102" x2="615" y2="134" stroke="#334155" stroke-width="1.2" />
    <line x1="628" y1="102" x2="628" y2="134" stroke="#334155" stroke-width="1.2" />
    <line x1="644" y1="102" x2="644" y2="134" stroke="#334155" stroke-width="1.2" />
    <line x1="657" y1="102" x2="657" y2="134" stroke="#334155" stroke-width="1.2" />
    <text x="582" y="122" text-anchor="end" font-family="${SERIF_FONT}" font-size="9.5" fill="#334155">БФ лев.</text>

    <rect x="602" y="202" width="68" height="32" rx="2" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.5" />
    <line x1="615" y1="202" x2="615" y2="234" stroke="#334155" stroke-width="1.2" />
    <line x1="628" y1="202" x2="628" y2="234" stroke="#334155" stroke-width="1.2" />
    <line x1="644" y1="202" x2="644" y2="234" stroke="#334155" stroke-width="1.2" />
    <line x1="657" y1="202" x2="657" y2="234" stroke="#334155" stroke-width="1.2" />
    <text x="582" y="222" text-anchor="end" font-family="${SERIF_FONT}" font-size="9.5" fill="#334155">БФ прав.</text>

    <circle cx="552" cy="70" r="11" fill="#ffffff" stroke="#0f172a" stroke-width="1.3" />
    <text x="552" y="74" text-anchor="middle" font-family="${SERIF_FONT}" font-size="12" font-weight="700" fill="#0f172a">4</text>
    <line x1="552" y1="81" x2="552" y2="92" stroke="#0f172a" stroke-width="1.0" />
    <text x="562" y="259" text-anchor="middle" font-family="${SERIF_FONT}" font-size="10.2" fill="#334155">50-13-100</text>
  </g>

  <!-- 5. Бортовые редукторы (левый и правый) 50-19-100 -->
  <g>
    <rect x="578" y="14" width="116" height="44" rx="3" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.8" />
    <text x="636" y="40" text-anchor="middle" font-family="${SERIF_FONT}" font-size="10.2" font-weight="700" fill="#0f172a">БР лев. 50-19-100</text>

    <rect x="578" y="278" width="116" height="44" rx="3" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.8" />
    <text x="636" y="304" text-anchor="middle" font-family="${SERIF_FONT}" font-size="10.2" font-weight="700" fill="#0f172a">БР прав. 50-19-100</text>

    <!-- Sprockets & Track drive -->
    <rect x="694" y="20" width="24" height="32" rx="2" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.5" />
    <line x1="700" y1="20" x2="700" y2="52" stroke="#475569" stroke-width="1.0" />
    <line x1="706" y1="20" x2="706" y2="52" stroke="#475569" stroke-width="1.0" />
    <line x1="712" y1="20" x2="712" y2="52" stroke="#475569" stroke-width="1.0" />
    <line x1="718" y1="36" x2="736" y2="36" stroke="#1e293b" stroke-width="1.1" marker-end="url(#flowArr)" />
    <text x="742" y="40" text-anchor="start" font-family="${SERIF_FONT}" font-size="10.5" fill="#334155">К левой гусенице</text>

    <rect x="694" y="284" width="24" height="32" rx="2" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.5" />
    <line x1="700" y1="284" x2="700" y2="316" stroke="#475569" stroke-width="1.0" />
    <line x1="706" y1="284" x2="706" y2="316" stroke="#475569" stroke-width="1.0" />
    <line x1="712" y1="284" x2="712" y2="316" stroke="#475569" stroke-width="1.0" />
    <line x1="718" y1="300" x2="736" y2="300" stroke="#1e293b" stroke-width="1.1" marker-end="url(#flowArr)" />
    <text x="742" y="304" text-anchor="start" font-family="${SERIF_FONT}" font-size="10.5" fill="#334155">К правой гусенице</text>

    <!-- Callout circle (5) directly connected to both final drives -->
    <polyline points="694,50 726,112 726,224 694,286" fill="none" stroke="#475569" stroke-width="0.9" stroke-dasharray="3 2" />
    <circle cx="726" cy="168" r="11" fill="#ffffff" stroke="#0f172a" stroke-width="1.3" />
    <text x="726" y="172" text-anchor="middle" font-family="${SERIF_FONT}" font-size="12" font-weight="700" fill="#0f172a">5</text>
    <text x="744" y="171" text-anchor="start" font-family="${SERIF_FONT}" font-size="9.5" fill="#475569">Бортовые</text>
    <text x="744" y="182" text-anchor="start" font-family="${SERIF_FONT}" font-size="9.5" fill="#475569">редукторы</text>
  </g>

  <!-- Legend footer inside SVG -->
  <text x="430" y="346" text-anchor="middle" font-family="${SERIF_FONT}" font-size="10.2" fill="#0f172a">
    1 — главная муфта сцепления (16 %); 2 — карданная передача (6 %); 3 — коробка передач (34 %); 4 — задний мост и фрикционы (24 %); 5 — бортовые редукторы (20 %).
  </text>
</svg>`;
}

/**
 * Генерирует наглядный иллюстративный рисунок детали «Опорный каток» (50-21-147СП)
 * с выносками конструктивных элементов для вставки в текст пояснительной записки.
 * Показывает реальную геометрию двубортного катка с утопленной беговой дорожкой Ø210 и двумя ребордами Ø246.
 */
export function buildRollerIllustrationSvg(): string {
  const bCx = 398; // back outer flange center
  const bIn = 374; // back flange inner face
  const fIn = 278; // front flange inner face
  const fCx = 254; // front outer flange center
  const cy = 158;

  const rxF = 88;
  const ryF = 122; // Ø246
  const rxT = 74;
  const ryT = 102; // Ø210 (recessed tread!)

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 340" width="820" height="340">
  <rect x="0" y="0" width="820" height="340" fill="#ffffff" />
  <defs>
    <linearGradient id="rimGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#e2e8f0" />
      <stop offset="22%" stop-color="#f8fafc" />
      <stop offset="68%" stop-color="#cbd5e1" />
      <stop offset="100%" stop-color="#64748b" />
    </linearGradient>
    <linearGradient id="flangeBand" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#cbd5e1" />
      <stop offset="30%" stop-color="#f1f5f9" />
      <stop offset="72%" stop-color="#94a3b8" />
      <stop offset="100%" stop-color="#475569" />
    </linearGradient>
    <linearGradient id="treadGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#94a3b8" />
      <stop offset="25%" stop-color="#e2e8f0" />
      <stop offset="62%" stop-color="#cbd5e1" />
      <stop offset="100%" stop-color="#334155" />
    </linearGradient>
    <radialGradient id="hubGrad" cx="42%" cy="40%" r="62%">
      <stop offset="0%" stop-color="#f8fafc" />
      <stop offset="62%" stop-color="#cbd5e1" />
      <stop offset="100%" stop-color="#64748b" />
    </radialGradient>
  </defs>

  <!-- Subtle ground shadow -->
  <ellipse cx="326" cy="296" rx="176" ry="13" fill="#e2e8f0" />

  <!-- 1) Back raised flange (outer rim thickness) -->
  <path d="M ${bIn} ${cy - ryF} L ${bCx} ${cy - ryF} A ${rxF} ${ryF} 0 0 1 ${bCx} ${cy + ryF} L ${bIn} ${cy + ryF} Z" fill="url(#flangeBand)" stroke="#0f172a" stroke-width="2.0" />
  <!-- Back flange inner front-facing wall -->
  <ellipse cx="${bIn}" cy="${cy}" rx="${rxF}" ry="${ryF}" fill="url(#rimGrad)" stroke="#0f172a" stroke-width="1.9" />

  <!-- 2) Recessed central tread cylinder (Ø210 — visibly smaller than flanges!) -->
  <path d="M ${fIn} ${cy - ryT} L ${bIn} ${cy - ryT} A ${rxT} ${ryT} 0 0 1 ${bIn} ${cy + ryT} L ${fIn} ${cy + ryT} Z" fill="url(#treadGrad)" stroke="#0f172a" stroke-width="2.0" />
  <!-- Subtle shadow band under back flange lip -->
  <path d="M ${bIn - 10} ${cy - ryT} L ${bIn} ${cy - ryT} A ${rxT} ${ryT} 0 0 1 ${bIn} ${cy + ryT} L ${bIn - 10} ${cy + ryT} A ${rxT} ${ryT} 0 0 0 ${bIn - 10} ${cy - ryT} Z" fill="#64748b" fill-opacity="0.28" />

  <!-- 3) Front raised flange outer band -->
  <path d="M ${fCx} ${cy - ryF} L ${fIn} ${cy - ryF} A ${rxF} ${ryF} 0 0 1 ${fIn} ${cy + ryF} L ${fCx} ${cy + ryF} Z" fill="url(#flangeBand)" stroke="#0f172a" stroke-width="2.0" />
  <!-- Front outer face -->
  <ellipse cx="${fCx}" cy="${cy}" rx="${rxF}" ry="${ryF}" fill="url(#rimGrad)" stroke="#0f172a" stroke-width="2.2" />

  <!-- Hub face & inner bearing step -->
  <ellipse cx="${fCx}" cy="${cy}" rx="70" ry="97" fill="url(#hubGrad)" stroke="#0f172a" stroke-width="1.4" />
  <!-- Conical seal chamfer Ø146x15° -->
  <ellipse cx="${fCx}" cy="${cy}" rx="52" ry="72" fill="#94a3b8" stroke="#0f172a" stroke-width="1.3" />
  <!-- Bearing seat Ø130H7 -->
  <ellipse cx="${fCx + 4}" cy="${cy}" rx="45" ry="62" fill="#475569" stroke="#0f172a" stroke-width="1.6" />
  <!-- Inner collar & Ø86 bore -->
  <ellipse cx="${fCx + 16}" cy="${cy}" rx="32" ry="44" fill="#1e293b" stroke="#0f172a" stroke-width="1.3" />
  <ellipse cx="${fCx + 21}" cy="${cy}" rx="25" ry="34" fill="#f8fafc" stroke="#0f172a" stroke-width="1.2" />

  <!-- 8 M12 threaded bolt holes around bolt circle -->
  ${Array.from({ length: 8 }, (_, idx) => {
    const a = (idx * Math.PI) / 4 + Math.PI / 8;
    const bx = fCx + Math.cos(a) * 60;
    const by = cy + Math.sin(a) * 83;
    return `<ellipse cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" rx="4.5" ry="5.6" fill="#334155" stroke="#0f172a" stroke-width="1.1" />`;
  }).join('\n  ')}

  <!-- Axis centerline -->
  <line x1="138" y1="${cy}" x2="500" y2="${cy}" stroke="#334155" stroke-width="0.9" stroke-dasharray="14 4 2 4" />

  <!-- Callouts 1..5 on right side (zero crossing, exact targets) -->
  <g font-family="${SERIF_FONT}" font-size="13" fill="#0f172a">
    <!-- 1: Поверхность катания Ø210h11 -> directly onto recessed tread cylinder -->
    <circle cx="332" cy="56" r="3.4" fill="#0f172a" />
    <polyline points="332,56 490,46 520,46" fill="none" stroke="#0f172a" stroke-width="1.2" />
    <text x="526" y="50"><tspan font-weight="700">1</tspan> — Поверхность катания (Ø210h11)</text>

    <!-- 2: Реборды направляющие -> directly onto back raised flange rim -->
    <circle cx="386" cy="40" r="3.4" fill="#0f172a" />
    <polyline points="386,40 490,94 520,94" fill="none" stroke="#0f172a" stroke-width="1.2" />
    <text x="526" y="98"><tspan font-weight="700">2</tspan> — Реборды направляющие (98<tspan dy="-4" font-size="9.5">+0,87</tspan><tspan dy="4">)</tspan></text>

    <!-- 3: Гнездо подшипника Ø130H7 -> inner bore wall on right -->
    <circle cx="300" cy="142" r="3.4" fill="#ffffff" stroke="#0f172a" stroke-width="1.2" />
    <polyline points="300,142 490,142 520,142" fill="none" stroke="#0f172a" stroke-width="1.2" />
    <text x="526" y="146"><tspan font-weight="700">3</tspan> — Посадочные гнёзда (Ø130H7)</text>

    <!-- 4: Резьбовые отв. М12-6H (8 отв.) -> lower-right bolt hole -->
    <circle cx="309" cy="190" r="3.4" fill="#0f172a" />
    <polyline points="309,190 490,192 520,192" fill="none" stroke="#0f172a" stroke-width="1.2" />
    <text x="526" y="196"><tspan font-weight="700">4</tspan> — Резьбовые отв. М12-6H (8 отв.)</text>

    <!-- 5: Фаска уплотнения (Ø146x15°) -> lower chamfer ring, exiting cleanly right-down without crossing bore -->
    <circle cx="277" cy="222" r="3.4" fill="#ffffff" stroke="#0f172a" stroke-width="1.2" />
    <polyline points="277,222 490,244 520,244" fill="none" stroke="#0f172a" stroke-width="1.2" />
    <text x="526" y="248"><tspan font-weight="700">5</tspan> — Фаска уплотнения (Ø146×15°)</text>
  </g>
</svg>`;
}

/**
 * Генерирует SVG-схему планировки участка по ремонту узлов трансмиссии трактора Т-170 (24 х 12 м).
 * Использует единые координаты T170_PLAN_BOXES (все 28 напольных единиц оборудования).
 */
export function buildWorkshopPlanSvg(): string {
  const scale = 30;
  const ox = 85;
  const oy = 65;
  const wPx = 24 * scale; // 720
  const hPx = 12 * scale; // 360

  const px = (m: number) => ox + m * scale;
  const py = (m: number) => oy + m * scale;
  const pm = (m: number) => m * scale;

  const cols = [0, 6, 12, 18, 24];

  const equipmentRects = T170_PLAN_BOXES.map((eq) => {
    const cx = px(eq.x);
    const cy = py(eq.y);
    const rw = pm(eq.w);
    const rh = pm(eq.h);
    return `
        <g>
          <rect x="${(cx - rw / 2).toFixed(1)}" y="${(cy - rh / 2).toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="#ffffff" stroke="#0f172a" stroke-width="1.4" />
          <text x="${cx.toFixed(1)}" y="${(cy + 4).toFixed(1)}" text-anchor="middle" font-family="${SANS_FONT}" font-size="11" font-weight="700" fill="#0f172a">${eq.pos}</text>
        </g>`;
  }).join('\n');

  const columnNodes = cols
    .flatMap((cxM) => [0, 12].map((cyM) => ({ x: px(cxM), y: py(cyM) })))
    .map(
      (pt) =>
        `<rect x="${pt.x - 5}" y="${pt.y - 5}" width="10" height="10" fill="#ffffff" stroke="#0f172a" stroke-width="1.6" />`,
    )
    .join('\n');

  const axisMarkers = cols
    .map((cxM, idx) => {
      const x = px(cxM);
      return `
        <line x1="${x}" y1="${oy - 28}" x2="${x}" y2="${oy + hPx + 20}" stroke="#64748b" stroke-width="0.8" stroke-dasharray="10 4 2 4" />
        <circle cx="${x}" cy="${oy - 38}" r="11" fill="#ffffff" stroke="#0f172a" stroke-width="1.2" />
        <text x="${x}" y="${oy - 34}" text-anchor="middle" font-family="${SANS_FONT}" font-size="11" font-weight="600" fill="#0f172a">${idx + 1}</text>`;
    })
    .join('\n');

  const horizAxes = [
    { label: 'Б', yM: 0 },
    { label: 'А', yM: 12 },
  ]
    .map((ax) => {
      const y = py(ax.yM);
      return `
        <line x1="${ox - 28}" y1="${y}" x2="${ox + wPx + 24}" y2="${y}" stroke="#64748b" stroke-width="0.8" stroke-dasharray="10 4 2 4" />
        <circle cx="${ox - 40}" cy="${y}" r="11" fill="#ffffff" stroke="#0f172a" stroke-width="1.2" />
        <text x="${ox - 40}" y="${y + 4}" text-anchor="middle" font-family="${SANS_FONT}" font-size="11" font-weight="600" fill="#0f172a">${ax.label}</text>`;
    })
    .join('\n');

  // Helper for single hinged door on horizontal wall
  const doorH = (xHinge: number, yWall: number, widthM: number, dirY: 1 | -1) => {
    const hx = px(xHinge);
    const hy = py(yWall);
    const r = pm(widthM);
    const ex = hx + r * 0.707;
    const ey = hy + dirY * r * 0.707;
    const sweep = dirY === -1 ? 0 : 1;
    return `
      <rect x="${hx}" y="${hy - 3}" width="${r}" height="6" fill="#ffffff" />
      <circle cx="${hx}" cy="${hy}" r="2" fill="#0f172a" />
      <line x1="${hx}" y1="${hy}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="#0f172a" stroke-width="1.5" />
      <path d="M ${(hx + r).toFixed(1)} ${hy} A ${r} ${r} 0 0 ${sweep} ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="#475569" stroke-width="0.9" stroke-dasharray="3 2" />`;
  };

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 515" width="880" height="515">
  <rect x="0" y="0" width="880" height="515" fill="#ffffff" />

  <!-- Building axes -->
  ${axisMarkers}
  ${horizAxes}

  <!-- Outer double-lined walls (24m x 12m) -->
  <rect x="${ox - 4}" y="${oy - 4}" width="${wPx + 8}" height="${hPx + 8}" fill="#ffffff" stroke="#0f172a" stroke-width="1.8" />
  <rect x="${ox + 2}" y="${oy + 2}" width="${wPx - 4}" height="${hPx - 4}" fill="#ffffff" stroke="#0f172a" stroke-width="1.4" />

  <!-- Internal partitions -->
  <!-- Wash room -->
  <line x1="${px(4.3)}" y1="${py(0.1)}" x2="${px(4.3)}" y2="${py(5.5)}" stroke="#0f172a" stroke-width="2.0" />
  <line x1="${px(0.1)}" y1="${py(5.5)}" x2="${px(4.3)}" y2="${py(5.5)}" stroke="#0f172a" stroke-width="2.0" />
  ${doorH(2.0, 5.5, 1.1, -1)}

  <!-- Welding / TVCh room -->
  <line x1="${px(18.7)}" y1="${py(0.1)}" x2="${px(18.7)}" y2="${py(5.5)}" stroke="#0f172a" stroke-width="2.0" />
  <line x1="${px(18.7)}" y1="${py(5.5)}" x2="${px(23.9)}" y2="${py(5.5)}" stroke="#0f172a" stroke-width="2.0" />
  ${doorH(20.6, 5.5, 1.1, -1)}

  <!-- Paint room -->
  <line x1="${px(19.6)}" y1="${py(8.2)}" x2="${px(19.6)}" y2="${py(11.9)}" stroke="#0f172a" stroke-width="2.0" />
  <line x1="${px(19.6)}" y1="${py(8.2)}" x2="${px(23.9)}" y2="${py(8.2)}" stroke="#0f172a" stroke-width="2.0" />
  <rect x="${px(20.7)}" y="${py(8.2) - 3}" width="${pm(1.8)}" height="6" fill="#ffffff" />
  <circle cx="${px(20.7)}" cy="${py(8.2)}" r="2" fill="#0f172a" />
  <circle cx="${px(22.5)}" cy="${py(8.2)}" r="2" fill="#0f172a" />
  <line x1="${px(20.7)}" y1="${py(8.2)}" x2="${(px(20.7) + pm(0.9) * 0.707).toFixed(1)}" y2="${(py(8.2) - pm(0.9) * 0.707).toFixed(1)}" stroke="#0f172a" stroke-width="1.5" />
  <line x1="${px(22.5)}" y1="${py(8.2)}" x2="${(px(22.5) - pm(0.9) * 0.707).toFixed(1)}" y2="${(py(8.2) - pm(0.9) * 0.707).toFixed(1)}" stroke="#0f172a" stroke-width="1.5" />
  <path d="M ${px(21.6)} ${py(8.2)} A ${pm(0.9)} ${pm(0.9)} 0 0 0 ${(px(20.7) + pm(0.9) * 0.707).toFixed(1)} ${(py(8.2) - pm(0.9) * 0.707).toFixed(1)}" fill="none" stroke="#475569" stroke-width="0.9" stroke-dasharray="3 2" />
  <path d="M ${px(21.6)} ${py(8.2)} A ${pm(0.9)} ${pm(0.9)} 0 0 1 ${(px(22.5) - pm(0.9) * 0.707).toFixed(1)} ${(py(8.2) - pm(0.9) * 0.707).toFixed(1)}" fill="none" stroke="#475569" stroke-width="0.9" stroke-dasharray="3 2" />

  <!-- Zone dashed dividers -->
  <line x1="${px(8.4)}" y1="${py(0.1)}" x2="${px(8.4)}" y2="${py(5.8)}" stroke="#475569" stroke-width="0.9" stroke-dasharray="6 3 2 3" />
  <line x1="${px(11.4)}" y1="${py(0.1)}" x2="${px(11.4)}" y2="${py(5.8)}" stroke="#475569" stroke-width="0.9" stroke-dasharray="6 3 2 3" />
  <line x1="${px(5.4)}" y1="${py(8.1)}" x2="${px(5.4)}" y2="${py(11.9)}" stroke="#475569" stroke-width="0.9" stroke-dasharray="6 3 2 3" />
  <line x1="${px(11.4)}" y1="${py(8.1)}" x2="${px(11.4)}" y2="${py(11.9)}" stroke="#475569" stroke-width="0.9" stroke-dasharray="6 3 2 3" />

  <!-- Central transport aisle -->
  <line x1="${px(0.1)}" y1="${py(5.9)}" x2="${px(23.9)}" y2="${py(5.9)}" stroke="#475569" stroke-width="1.0" stroke-dasharray="6 4" />
  <line x1="${px(0.1)}" y1="${py(8.0)}" x2="${px(23.9)}" y2="${py(8.0)}" stroke="#475569" stroke-width="1.0" stroke-dasharray="6 4" />

  <!-- Overhead crane bridge symbol (centered on axis 3 = 12 m) -->
  <rect x="${px(11.7)}" y="${py(0.2)}" width="${pm(0.6)}" height="${pm(11.6)}" fill="none" stroke="#334155" stroke-width="1.3" stroke-dasharray="8 3" />
  <rect x="${px(11.82)}" y="${py(6.65)}" width="${pm(0.36)}" height="${pm(0.6)}" fill="#ffffff" stroke="#0f172a" stroke-width="1.4" />

  <!-- Aisle & crane labels kept completely clear of dashed crane lines -->
  <text x="${px(6.0)}" y="${py(7.08)}" text-anchor="middle" font-family="${SANS_FONT}" font-size="11" fill="#1e293b">ТРАНСПОРТНЫЙ ПРОЕЗД (ШИР. 2,1 М)</text>
  <text x="${px(17.7)}" y="${py(7.08)}" text-anchor="middle" font-family="${SANS_FONT}" font-size="11" fill="#1e293b">КРАН-БАЛКА Q = 2,0 Т (ПОЗ. 18)</text>

  <!-- Double-leaf entrance Gate 2100 on Left Wall with hinges & swing arcs -->
  <rect x="${ox - 6}" y="${py(5.9)}" width="10" height="${pm(2.1)}" fill="#ffffff" />
  <line x1="${ox - 4}" y1="${py(5.9)}" x2="${ox + 2}" y2="${py(5.9)}" stroke="#0f172a" stroke-width="1.6" />
  <line x1="${ox - 4}" y1="${py(8.0)}" x2="${ox + 2}" y2="${py(8.0)}" stroke="#0f172a" stroke-width="1.6" />
  <circle cx="${ox - 4}" cy="${py(5.9)}" r="2.2" fill="#0f172a" />
  <circle cx="${ox - 4}" cy="${py(8.0)}" r="2.2" fill="#0f172a" />
  <line x1="${ox - 4}" y1="${py(5.9)}" x2="${(ox - 4 - pm(1.05) * 0.707).toFixed(1)}" y2="${(py(5.9) + pm(1.05) * 0.707).toFixed(1)}" stroke="#0f172a" stroke-width="1.8" />
  <line x1="${ox - 4}" y1="${py(8.0)}" x2="${(ox - 4 - pm(1.05) * 0.707).toFixed(1)}" y2="${(py(8.0) - pm(1.05) * 0.707).toFixed(1)}" stroke="#0f172a" stroke-width="1.8" />
  <path d="M ${ox - 4} ${py(6.95)} A ${pm(1.05)} ${pm(1.05)} 0 0 1 ${(ox - 4 - pm(1.05) * 0.707).toFixed(1)} ${(py(5.9) + pm(1.05) * 0.707).toFixed(1)}" fill="none" stroke="#475569" stroke-width="0.9" stroke-dasharray="3 2" />
  <path d="M ${ox - 4} ${py(6.95)} A ${pm(1.05)} ${pm(1.05)} 0 0 0 ${(ox - 4 - pm(1.05) * 0.707).toFixed(1)} ${(py(8.0) - pm(1.05) * 0.707).toFixed(1)}" fill="none" stroke="#475569" stroke-width="0.9" stroke-dasharray="3 2" />
  <text x="${ox - 10}" y="${py(5.45)}" text-anchor="end" font-family="${SANS_FONT}" font-size="10" font-weight="600" fill="#0f172a">Ворота 2100</text>

  <!-- Right wall hinged door -->
  <rect x="${px(24) - 4}" y="${py(6.3)}" width="10" height="${pm(1.2)}" fill="#ffffff" />
  <circle cx="${px(24) - 2}" cy="${py(6.3)}" r="2" fill="#0f172a" />
  <line x1="${px(24) - 2}" y1="${py(6.3)}" x2="${(px(24) - 2 - pm(1.2) * 0.707).toFixed(1)}" y2="${(py(6.3) + pm(1.2) * 0.707).toFixed(1)}" stroke="#0f172a" stroke-width="1.6" />
  <path d="M ${px(24) - 2} ${py(7.5)} A ${pm(1.2)} ${pm(1.2)} 0 0 1 ${(px(24) - 2 - pm(1.2) * 0.707).toFixed(1)} ${(py(6.3) + pm(1.2) * 0.707).toFixed(1)}" fill="none" stroke="#475569" stroke-width="0.9" stroke-dasharray="3 2" />

  <!-- Columns -->
  ${columnNodes}

  <!-- All 28 equipment units -->
  ${equipmentRects}

  <!-- Zone Captions (positioned clear of axis lines) -->
  <text x="${px(2.15)}" y="${oy + 18}" text-anchor="middle" font-family="${SANS_FONT}" font-size="10" font-weight="600" fill="#1e293b">I. Моечная</text>
  <text x="${px(6.9)}" y="${oy + 18}" text-anchor="middle" font-family="${SANS_FONT}" font-size="10" font-weight="600" fill="#1e293b">II. Разборочная</text>
  <text x="${px(9.9)}" y="${oy + 18}" text-anchor="middle" font-family="${SANS_FONT}" font-size="10" font-weight="600" fill="#1e293b">III. Дефектация</text>
  <text x="${px(15.5)}" y="${oy + 18}" text-anchor="middle" font-family="${SANS_FONT}" font-size="10" font-weight="600" fill="#1e293b">IV. Станочный участок</text>
  <text x="${px(21.3)}" y="${oy + 18}" text-anchor="middle" font-family="${SANS_FONT}" font-size="10" font-weight="600" fill="#1e293b">Наплавка и ТВЧ</text>

  <text x="${px(2.7)}" y="${oy + hPx - 10}" text-anchor="middle" font-family="${SANS_FONT}" font-size="10" font-weight="600" fill="#1e293b">V. Склад фонда</text>
  <text x="${px(8.2)}" y="${oy + hPx - 10}" text-anchor="middle" font-family="${SANS_FONT}" font-size="10" font-weight="600" fill="#1e293b">Слесарно-сборочные посты</text>
  <text x="${px(15.8)}" y="${oy + hPx - 10}" text-anchor="middle" font-family="${SANS_FONT}" font-size="10" font-weight="600" fill="#1e293b">VI. Испытательная</text>
  <text x="${px(21.7)}" y="${oy + hPx - 10}" text-anchor="middle" font-family="${SANS_FONT}" font-size="10" font-weight="600" fill="#1e293b">Окрасочная</text>

  <!-- 6000 mm spans (upper dimension chain) -->
  <line x1="${ox - 6}" y1="${oy + hPx + 20}" x2="${ox + wPx + 6}" y2="${oy + hPx + 20}" stroke="#0f172a" stroke-width="0.9" />
  ${[0, 6, 12, 18, 24]
    .map((m) => {
      const tx = px(m);
      return `<line x1="${tx}" y1="${oy + hPx}" x2="${tx}" y2="${oy + hPx + (m === 0 || m === 24 ? 54 : 26)}" stroke="#0f172a" stroke-width="0.8" />
      <line x1="${tx - 4}" y1="${oy + hPx + 24}" x2="${tx + 4}" y2="${oy + hPx + 16}" stroke="#0f172a" stroke-width="1.2" />`;
    })
    .join('')}
  ${[3, 9, 15, 21]
    .map((m) => `<text x="${px(m)}" y="${oy + hPx + 15}" text-anchor="middle" font-family="${SANS_FONT}" font-size="10" fill="#0f172a">6 000</text>`)
    .join('')}

  <!-- 24 000 overall dimension (lower chain — completely clear of 6 000 ticks!) -->
  <line x1="${ox - 6}" y1="${oy + hPx + 48}" x2="${ox + wPx + 6}" y2="${oy + hPx + 48}" stroke="#0f172a" stroke-width="1.0" />
  <line x1="${ox - 4}" y1="${oy + hPx + 52}" x2="${ox + 4}" y2="${oy + hPx + 44}" stroke="#0f172a" stroke-width="1.2" />
  <line x1="${ox + wPx - 4}" y1="${oy + hPx + 52}" x2="${ox + wPx + 4}" y2="${oy + hPx + 44}" stroke="#0f172a" stroke-width="1.2" />
  <rect x="${ox + wPx / 2 - 28}" y="${oy + hPx + 33}" width="56" height="14" fill="#ffffff" />
  <text x="${ox + wPx / 2}" y="${oy + hPx + 44}" text-anchor="middle" font-family="${SANS_FONT}" font-size="12" font-weight="600" fill="#0f172a">24 000</text>

  <!-- 12 000 mm right dimension -->
  <line x1="${ox + wPx}" y1="${oy}" x2="${ox + wPx + 38}" y2="${oy}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${ox + wPx}" y1="${oy + hPx}" x2="${ox + wPx + 38}" y2="${oy + hPx}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${ox + wPx + 30}" y1="${oy - 6}" x2="${ox + wPx + 30}" y2="${oy + hPx + 6}" stroke="#0f172a" stroke-width="1.0" />
  <line x1="${ox + wPx + 26}" y1="${oy + 4}" x2="${ox + wPx + 34}" y2="${oy - 4}" stroke="#0f172a" stroke-width="1.2" />
  <line x1="${ox + wPx + 26}" y1="${oy + hPx + 4}" x2="${ox + wPx + 34}" y2="${oy + hPx - 4}" stroke="#0f172a" stroke-width="1.2" />
  <text x="${ox + wPx + 45}" y="${oy + hPx / 2}" text-anchor="middle" font-family="${SANS_FONT}" font-size="12" font-weight="600" fill="#0f172a" transform="rotate(-90 ${ox + wPx + 45} ${oy + hPx / 2})">12 000</text>
</svg>`;
}

/**
 * Генерирует SVG-эскиз (половина вида / половина разреза по ГОСТ 2.305-2008)
 * детали «Опорный каток гусеничного движителя» (50-21-147СП) трактора Т-170
 * с обозначением ремонтных поверхностей (дефекты 1..5).
 */
export function buildRollerSketchSvg(): string {
  const cx = 430;
  const cy = 252;
  const s = 1.3;

  const halfW = (166 / 2) * s; // 107.9
  const halfGroove = (98 / 2) * s; // 63.7
  const rFlange = 123 * s; // 159.9
  const rTread = 105 * s; // 136.5
  const rBore = 65 * s; // 84.5
  const rInner = 43 * s; // 55.9
  const rCone = 73 * s; // 94.9 (Ø146)
  const boreDepth = 46 * s; // 59.8
  const chamferLen = 10 * s; // 13.0
  const boltR = 84 * s; // 109.2
  const boltDepth = 18 * s; // 23.4
  const boltMinorHalf = 5.1 * s;
  const boltMajorHalf = 6.0 * s;

  const xL = cx - halfW;
  const xR = cx + halfW;
  const xGL = cx - halfGroove;
  const xGR = cx + halfGroove;
  const xBL = xL + boreDepth;
  const xBR = xR - boreDepth;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 510" width="860" height="510">
  <rect x="0" y="0" width="860" height="510" fill="#ffffff" />
  <defs>
    <pattern id="hatch45" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="8" stroke="#334155" stroke-width="0.9" />
    </pattern>
    <marker id="arrLeft" viewBox="0 0 10 10" refX="0" refY="5" markerWidth="6" markerHeight="6" orient="0">
      <path d="M 10 2 L 0 5 L 10 8 z" fill="#0f172a" />
    </marker>
    <marker id="arrRight" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="0">
      <path d="M 0 2 L 10 5 L 0 8 z" fill="#0f172a" />
    </marker>
    <marker id="arrUp" viewBox="0 0 10 10" refX="5" refY="0" markerWidth="6" markerHeight="6" orient="0">
      <path d="M 2 10 L 5 0 L 8 10 z" fill="#0f172a" />
    </marker>
    <marker id="arrDown" viewBox="0 0 10 10" refX="5" refY="10" markerWidth="6" markerHeight="6" orient="0">
      <path d="M 2 0 L 5 10 L 8 0 z" fill="#0f172a" />
    </marker>
  </defs>

  <!-- Centerlines -->
  <line x1="${xL - 52}" y1="${cy}" x2="${xR + 52}" y2="${cy}" stroke="#0f172a" stroke-width="0.9" stroke-dasharray="16 4 2 4" />
  <line x1="${cx}" y1="${cy - rFlange - 18}" x2="${cx}" y2="${cy + rFlange + 18}" stroke="#64748b" stroke-width="0.8" stroke-dasharray="12 4 2 4" />

  <!-- TOP HALF: SECTION VIEW -->
  <path d="
    M ${xL} ${cy - rCone}
    L ${xL} ${cy - rFlange}
    L ${xGL - 5} ${cy - rFlange}
    L ${xGL} ${cy - rTread}
    L ${xGR} ${cy - rTread}
    L ${xGR + 5} ${cy - rFlange}
    L ${xR} ${cy - rFlange}
    L ${xR} ${cy - rCone}
    L ${xR - chamferLen} ${cy - rBore}
    L ${xBR} ${cy - rBore}
    L ${xBR} ${cy - rInner}
    L ${xBL} ${cy - rInner}
    L ${xBL} ${cy - rBore}
    L ${xL + chamferLen} ${cy - rBore}
    Z
  " fill="url(#hatch45)" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round" />

  <!-- Blind threaded bolt holes M12-6H with drill-tip cones & thread lines -->
  ${[
    { startX: xL, dir: 1 },
    { startX: xR, dir: -1 },
  ]
    .map((h) => {
      const yc = cy - boltR;
      const xTh = h.startX + h.dir * (boltDepth - 4);
      const xDr = h.startX + h.dir * boltDepth;
      const xTip = h.startX + h.dir * (boltDepth + 4);
      return `
  <g>
    <polygon points="${h.startX},${yc - boltMinorHalf} ${xDr},${yc - boltMinorHalf} ${xTip},${yc} ${xDr},${yc + boltMinorHalf} ${h.startX},${yc + boltMinorHalf}" fill="#ffffff" stroke="#0f172a" stroke-width="1.6" />
    <line x1="${xTh}" y1="${yc - boltMajorHalf}" x2="${xTh}" y2="${yc + boltMajorHalf}" stroke="#0f172a" stroke-width="1.5" />
    <line x1="${h.startX}" y1="${yc - boltMajorHalf}" x2="${xTh}" y2="${yc - boltMajorHalf}" stroke="#0f172a" stroke-width="0.9" />
    <line x1="${h.startX}" y1="${yc + boltMajorHalf}" x2="${xTh}" y2="${yc + boltMajorHalf}" stroke="#0f172a" stroke-width="0.9" />
    <line x1="${h.startX - h.dir * 8}" y1="${yc}" x2="${xTip + h.dir * 6}" y2="${yc}" stroke="#0f172a" stroke-width="0.7" stroke-dasharray="7 2 1.5 2" />
  </g>`;
    })
    .join('\n')}

  <!-- BOTTOM HALF: EXTERNAL VIEW (clean flange bevel lines, zero stray lines) -->
  <path d="
    M ${xL} ${cy}
    L ${xL} ${cy + rFlange}
    L ${xGL - 5} ${cy + rFlange}
    L ${xGL} ${cy + rTread}
    L ${xGR} ${cy + rTread}
    L ${xGR + 5} ${cy + rFlange}
    L ${xR} ${cy + rFlange}
    L ${xR} ${cy}
  " fill="#f8fafc" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round" />
  <line x1="${xGL - 5}" y1="${cy}" x2="${xGL - 5}" y2="${cy + rFlange}" stroke="#0f172a" stroke-width="1.2" />
  <line x1="${xGL}" y1="${cy}" x2="${xGL}" y2="${cy + rTread}" stroke="#0f172a" stroke-width="1.2" />
  <line x1="${xGR}" y1="${cy}" x2="${xGR}" y2="${cy + rTread}" stroke="#0f172a" stroke-width="1.2" />
  <line x1="${xGR + 5}" y1="${cy}" x2="${xGR + 5}" y2="${cy + rFlange}" stroke="#0f172a" stroke-width="1.2" />

  <!-- Hardened tread band highlight -->
  <line x1="${xGL}" y1="${cy - rTread}" x2="${xGR}" y2="${cy - rTread}" stroke="#dc2626" stroke-width="2.8" />

  <!-- DIMENSIONS (GOST rotated vertical diameter labels) -->
  <!-- Ø210h11 -->
  <line x1="${xGL}" y1="${cy - rTread}" x2="${xL - 36}" y2="${cy - rTread}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xGL}" y1="${cy + rTread}" x2="${xL - 36}" y2="${cy + rTread}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xL - 30}" y1="${cy - rTread}" x2="${xL - 30}" y2="${cy + rTread}" stroke="#0f172a" stroke-width="1.0" marker-start="url(#arrUp)" marker-end="url(#arrDown)" />
  <rect x="${xL - 44}" y="${cy + 14}" width="12" height="58" fill="#ffffff" />
  <text x="${xL - 35}" y="${cy + 43}" text-anchor="middle" font-family="${SANS_FONT}" font-size="11.5" font-weight="600" fill="#0f172a" transform="rotate(-90 ${xL - 35} ${cy + 43})">Ø210h11</text>

  <!-- Ø130H7 -->
  <line x1="${xR - chamferLen}" y1="${cy - rBore}" x2="${xR + 36}" y2="${cy - rBore}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xR - chamferLen}" y1="${cy + rBore}" x2="${xR + 36}" y2="${cy + rBore}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xR + 30}" y1="${cy - rBore}" x2="${xR + 30}" y2="${cy + rBore}" stroke="#0f172a" stroke-width="1.0" marker-start="url(#arrUp)" marker-end="url(#arrDown)" />
  <rect x="${xR + 18}" y="${cy + 10}" width="12" height="56" fill="#ffffff" />
  <text x="${xR + 27}" y="${cy + 38}" text-anchor="middle" font-family="${SANS_FONT}" font-size="11.5" font-weight="600" fill="#0f172a" transform="rotate(-90 ${xR + 27} ${cy + 38})">Ø130H7</text>

  <!-- 98+0,87 -->
  <line x1="${xGL}" y1="${cy + rTread}" x2="${xGL}" y2="${cy + rFlange + 28}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xGR}" y1="${cy + rTread}" x2="${xGR}" y2="${cy + rFlange + 28}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xGL}" y1="${cy + rFlange + 22}" x2="${xGR}" y2="${cy + rFlange + 22}" stroke="#0f172a" stroke-width="1.0" marker-start="url(#arrLeft)" marker-end="url(#arrRight)" />
  <rect x="${cx - 28}" y="${cy + rFlange + 6}" width="56" height="14" fill="#ffffff" />
  <text x="${cx}" y="${cy + rFlange + 17}" text-anchor="middle" font-family="${SANS_FONT}" font-size="11.5" font-weight="600" fill="#0f172a">98<tspan dy="-4" font-size="8.5">+0,87</tspan></text>

  <!-- 166 -->
  <line x1="${xL}" y1="${cy + rFlange}" x2="${xL}" y2="${cy + rFlange + 56}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xR}" y1="${cy + rFlange}" x2="${xR}" y2="${cy + rFlange + 56}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xL}" y1="${cy + rFlange + 50}" x2="${xR}" y2="${cy + rFlange + 50}" stroke="#0f172a" stroke-width="1.0" marker-start="url(#arrLeft)" marker-end="url(#arrRight)" />
  <rect x="${cx - 18}" y="${cy + rFlange + 34}" width="36" height="13" fill="#ffffff" />
  <text x="${cx}" y="${cy + rFlange + 45}" text-anchor="middle" font-family="${SANS_FONT}" font-size="12" font-weight="600" fill="#0f172a">166</text>

  <!-- Hardened tread badge centered strictly above roller, zero leader crossings -->
  <rect x="${cx - 108}" y="14" width="216" height="18" rx="2" fill="#ffffff" stroke="#dc2626" stroke-width="0.9" />
  <text x="${cx}" y="26.5" text-anchor="middle" font-family="${SANS_FONT}" font-size="10" font-weight="600" fill="#dc2626">Наплавка + закалка ТВЧ 45...52 HRC</text>
  <line x1="${cx}" y1="32" x2="${cx}" y2="${cy - rTread}" stroke="#dc2626" stroke-width="0.9" stroke-dasharray="3 2" />

  <!-- Defect callouts 1..5 (clean non-crossing lanes) -->
  <!-- Деф. 1: Износ обода (right top lane) -->
  <circle cx="${cx + 28}" cy="${cy - rTread}" r="3" fill="#0f172a" />
  <polyline points="${cx + 28},${cy - rTread} ${xR + 34},64 ${xR + 225},64" fill="none" stroke="#0f172a" stroke-width="1.0" />
  <text x="${xR + 40}" y="59" font-family="${SANS_FONT}" font-size="11" fill="#0f172a">Деф. 1: Износ обода (Ra 3,2)</text>

  <!-- Деф. 2: Износ реборд (left top lane) -->
  <circle cx="${xGL}" cy="${cy - rTread - 12}" r="3" fill="#0f172a" />
  <polyline points="${xGL},${cy - rTread - 12} ${xL - 36},64 ${xL - 210},64" fill="none" stroke="#0f172a" stroke-width="1.0" />
  <text x="${xL - 208}" y="59" font-family="${SANS_FONT}" font-size="11" fill="#0f172a">Деф. 2: Износ реборд</text>

  <!-- Деф. 4: Резьба М12-6H (left mid lane — completely clear of Ø210h11 line!) -->
  <circle cx="${xL + 10}" cy="${cy - boltR}" r="3" fill="#0f172a" />
  <polyline points="${xL + 10},${cy - boltR} ${xL - 36},104 ${xL - 245},104" fill="none" stroke="#0f172a" stroke-width="1.0" />
  <text x="${xL - 243}" y="99" font-family="${SANS_FONT}" font-size="11" fill="#0f172a">Деф. 4: Резьба М12-6H (8 отв.)</text>

  <!-- Деф. 3: Гнездо Ø130H7 (right mid lane) -->
  <circle cx="${xR - 34}" cy="${cy - rBore}" r="3" fill="#0f172a" />
  <polyline points="${xR - 34},${cy - rBore} ${xR + 46},118 ${xR + 238},118" fill="none" stroke="#0f172a" stroke-width="1.0" />
  <text x="${xR + 50}" y="113" font-family="${SANS_FONT}" font-size="11" fill="#0f172a">Деф. 3: Гнездо Ø130H7 (Ra 1,6)</text>

  <!-- Деф. 5: Фаска уплотнения (right lower lane — directly onto chamfer bevel!) -->
  <circle cx="${xR - 6}" cy="${cy - (rBore + rCone) / 2}" r="3" fill="#0f172a" />
  <polyline points="${xR - 6},${cy - (rBore + rCone) / 2} ${xR + 46},162 ${xR + 225},162" fill="none" stroke="#0f172a" stroke-width="1.0" />
  <text x="${xR + 50}" y="157" font-family="${SANS_FONT}" font-size="11" fill="#0f172a">Деф. 5: Фаска уплотнения</text>
</svg>`;
}
