import { T170_EQUIPMENT } from './t170Data';

/**
 * Генерирует SVG-схему кинематической компоновки узлов трансмиссии трактора Т-170
 * для наглядной иллюстрации в разделе 1.1 пояснительной записки (по подобию образца стр. 6).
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
  </defs>

  <!-- Main axis -->
  <line x1="28" y1="168" x2="725" y2="168" stroke="#64748b" stroke-width="1.1" stroke-dasharray="14 4 2 4" />
  <line x1="650" y1="42" x2="650" y2="294" stroke="#64748b" stroke-width="1.1" stroke-dasharray="14 4 2 4" />

  <!-- Дизель Д-160 (источник момента) -->
  <rect x="28" y="122" width="94" height="92" rx="4" fill="#f8fafc" stroke="#334155" stroke-width="1.6" stroke-dasharray="5 3" />
  <text x="75" y="160" text-anchor="middle" font-family="Times New Roman, serif" font-size="13" font-weight="700" fill="#334155">Двигатель</text>
  <text x="75" y="178" text-anchor="middle" font-family="Times New Roman, serif" font-size="13" font-weight="700" fill="#334155">Д-160</text>
  <text x="75" y="196" text-anchor="middle" font-family="Times New Roman, serif" font-size="11" fill="#475569">(125 кВт)</text>

  <!-- Shaft D160 -> Clutch -->
  <rect x="122" y="160" width="24" height="16" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.4" />

  <!-- 1. Главная муфта сцепления 18-14-126СП -->
  <g>
    <rect x="146" y="118" width="76" height="100" rx="3" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.8" />
    <line x1="168" y1="126" x2="168" y2="210" stroke="#0f172a" stroke-width="1.6" />
    <line x1="184" y1="126" x2="184" y2="210" stroke="#0f172a" stroke-width="2.4" />
    <line x1="200" y1="126" x2="200" y2="210" stroke="#0f172a" stroke-width="1.6" />
    <circle cx="154" cy="108" r="11" fill="#ffffff" stroke="#0f172a" stroke-width="1.3" />
    <text x="154" y="112" text-anchor="middle" font-family="Times New Roman, serif" font-size="12" font-weight="700" fill="#0f172a">1</text>
  </g>

  <!-- 2. Карданная передача -->
  <g>
    <rect x="222" y="156" width="12" height="24" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.4" />
    <rect x="234" y="161" width="54" height="14" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.4" />
    <rect x="288" y="156" width="12" height="24" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.4" />
    <circle cx="261" cy="134" r="11" fill="#ffffff" stroke="#0f172a" stroke-width="1.3" />
    <text x="261" y="138" text-anchor="middle" font-family="Times New Roman, serif" font-size="12" font-weight="700" fill="#0f172a">2</text>
  </g>

  <!-- 3. Коробка передач 50-12-100СП -->
  <g>
    <rect x="300" y="96" width="166" height="144" rx="4" fill="#f8fafc" stroke="#0f172a" stroke-width="2.0" />
    <!-- Four shafts / gear pairs inside -->
    <line x1="316" y1="126" x2="450" y2="126" stroke="#334155" stroke-width="2.0" />
    <line x1="316" y1="168" x2="450" y2="168" stroke="#334155" stroke-width="2.2" />
    <line x1="316" y1="210" x2="450" y2="210" stroke="#334155" stroke-width="2.0" />
    <!-- Gear rectangles -->
    <rect x="330" y="112" width="12" height="28" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <rect x="358" y="108" width="14" height="36" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <rect x="390" y="114" width="12" height="24" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <rect x="420" y="108" width="14" height="36" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <rect x="330" y="154" width="12" height="28" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <rect x="358" y="150" width="14" height="36" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <rect x="390" y="152" width="12" height="32" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <rect x="420" y="156" width="14" height="24" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <rect x="358" y="192" width="14" height="24" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <rect x="390" y="194" width="12" height="20" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.2" />
    <text x="383" y="232" text-anchor="middle" font-family="Times New Roman, serif" font-size="10.5" font-weight="700" fill="#0f172a">50-12-100СП (8F / 4R)</text>
    <circle cx="383" cy="78" r="11" fill="#ffffff" stroke="#0f172a" stroke-width="1.3" />
    <text x="383" y="82" text-anchor="middle" font-family="Times New Roman, serif" font-size="12" font-weight="700" fill="#0f172a">3</text>
  </g>

  <!-- Coupling KP -> Rear Axle -->
  <rect x="466" y="158" width="44" height="20" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.5" />

  <!-- 4. Задний мост и бортовые фрикционы 50-13-100 -->
  <g>
    <!-- Central bevel pair housing -->
    <rect x="510" y="92" width="168" height="152" rx="4" fill="#f1f5f9" stroke="#0f172a" stroke-width="2.0" />
    <!-- Bevel pinion & crown gear -->
    <polygon points="520,156 544,148 544,188 520,180" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.4" />
    <polygon points="552,130 572,138 572,198 552,206" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.4" />
    <!-- Cross axle shaft -->
    <rect x="600" y="64" width="100" height="14" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.3" transform="rotate(90 650 71)" />
    <!-- Top & bottom steering clutches -->
    <rect x="614" y="102" width="72" height="32" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.4" />
    <rect x="614" y="202" width="72" height="32" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.4" />
    <!-- Vertical drive lines up/down to final drives -->
    <rect x="642" y="54" width="16" height="48" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.4" />
    <rect x="642" y="234" width="16" height="48" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.4" />
    <circle cx="546" cy="78" r="11" fill="#ffffff" stroke="#0f172a" stroke-width="1.3" />
    <text x="546" y="82" text-anchor="middle" font-family="Times New Roman, serif" font-size="12" font-weight="700" fill="#0f172a">4</text>
  </g>

  <!-- 5. Бортовые редукторы (левый и правый) 50-19-100 -->
  <g>
    <rect x="594" y="14" width="112" height="44" rx="3" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.8" />
    <text x="650" y="40" text-anchor="middle" font-family="Times New Roman, serif" font-size="10.2" font-weight="700" fill="#0f172a">БР лев. 50-19-100</text>
    <rect x="594" y="278" width="112" height="44" rx="3" fill="url(#steelBody)" stroke="#0f172a" stroke-width="1.8" />
    <text x="650" y="304" text-anchor="middle" font-family="Times New Roman, serif" font-size="10.2" font-weight="700" fill="#0f172a">БР прав. 50-19-100</text>

    <!-- Sprockets & Track drive -->
    <rect x="706" y="20" width="26" height="32" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.5" />
    <rect x="706" y="284" width="26" height="32" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.5" />
    <text x="740" y="39" text-anchor="start" font-family="Times New Roman, serif" font-size="10.5" fill="#334155">К левой гусенице</text>
    <text x="740" y="303" text-anchor="start" font-family="Times New Roman, serif" font-size="10.5" fill="#334155">К правой гусенице</text>

    <circle cx="722" cy="78" r="11" fill="#ffffff" stroke="#0f172a" stroke-width="1.3" />
    <text x="722" y="82" text-anchor="middle" font-family="Times New Roman, serif" font-size="12" font-weight="700" fill="#0f172a">5</text>
  </g>

  <!-- Legend footer inside SVG -->
  <text x="430" y="344" text-anchor="middle" font-family="Times New Roman, serif" font-size="10.0" fill="#0f172a">
    1 — главная муфта сцепления (16 %); 2 — карданная передача (6 %); 3 — коробка передач (34 %); 4 — задний мост и фрикционы (24 %); 5 — бортовые редукторы (20 %).
  </text>
</svg>`;
}

/**
 * Генерирует наглядный иллюстративный рисунок детали «Опорный каток» (50-21-147СП)
 * с выносками конструктивных элементов для вставки в текст пояснительной записки (как на образце стр. 6).
 */
export function buildRollerIllustrationSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 340" width="820" height="340">
  <rect x="0" y="0" width="820" height="340" fill="#ffffff" />
  <defs>
    <linearGradient id="rimGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#e2e8f0" />
      <stop offset="25%" stop-color="#ffffff" />
      <stop offset="70%" stop-color="#cbd5e1" />
      <stop offset="100%" stop-color="#64748b" />
    </linearGradient>
    <linearGradient id="treadGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#cbd5e1" />
      <stop offset="35%" stop-color="#f8fafc" />
      <stop offset="75%" stop-color="#94a3b8" />
      <stop offset="100%" stop-color="#475569" />
    </linearGradient>
    <radialGradient id="hubGrad" cx="45%" cy="42%" r="60%">
      <stop offset="0%" stop-color="#f8fafc" />
      <stop offset="65%" stop-color="#cbd5e1" />
      <stop offset="100%" stop-color="#64748b" />
    </radialGradient>
  </defs>

  <!-- Subtle ground shadow -->
  <ellipse cx="330" cy="296" rx="190" ry="14" fill="#e2e8f0" />

  <!-- Outer perspective roller body (3D orthographic projection of two-flange track roller) -->
  <!-- Back flange (shifted right-up) -->
  <ellipse cx="388" cy="158" rx="92" ry="126" fill="url(#rimGrad)" stroke="#0f172a" stroke-width="2.0" />
  <!-- Tread cylinder -->
  <path d="M 272 50 L 388 32 A 92 126 0 0 1 388 284 L 272 266 Z" fill="url(#treadGrad)" stroke="#0f172a" stroke-width="2.0" />
  <!-- Front groove back lip -->
  <ellipse cx="272" cy="158" rx="82" ry="108" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.6" />
  <!-- Front outer flange -->
  <ellipse cx="256" cy="158" rx="92" ry="126" fill="url(#rimGrad)" stroke="#0f172a" stroke-width="2.2" />
  <!-- Inner flange step -->
  <ellipse cx="256" cy="158" rx="74" ry="102" fill="url(#hubGrad)" stroke="#0f172a" stroke-width="1.6" />
  <!-- Bearing seat Ø130H7 -->
  <ellipse cx="256" cy="158" rx="48" ry="66" fill="#475569" stroke="#0f172a" stroke-width="1.8" />
  <!-- Inner recessed collar + Ø86 bore -->
  <ellipse cx="270" cy="158" rx="34" ry="46" fill="#1e293b" stroke="#0f172a" stroke-width="1.4" />
  <ellipse cx="276" cy="158" rx="26" ry="35" fill="#f8fafc" stroke="#0f172a" stroke-width="1.3" />

  <!-- 8 M12 threaded bolt holes around bolt circle -->
  ${Array.from({ length: 8 }, (_, idx) => {
    const a = (idx * Math.PI) / 4;
    const bx = 256 + Math.cos(a) * 61;
    const by = 158 + Math.sin(a) * 84;
    return `<ellipse cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" rx="4.5" ry="5.5" fill="#334155" stroke="#0f172a" stroke-width="1.1" />`;
  }).join('\n  ')}

  <!-- Centerline -->
  <line x1="138" y1="158" x2="500" y2="158" stroke="#334155" stroke-width="0.9" stroke-dasharray="14 4 2 4" />

  <!-- Callouts 1..5 on right side -->
  <g font-family="Times New Roman, serif" font-size="13" fill="#0f172a">
    <!-- 1: Поверхность катания Ø210h11 -->
    <circle cx="338" cy="54" r="3.5" fill="#0f172a" />
    <polyline points="338,54 488,42 520,42" fill="none" stroke="#0f172a" stroke-width="1.2" />
    <text x="526" y="46"><tspan font-weight="700">1</tspan> — Поверхность катания (Ø210h11)</text>

    <!-- 2: Реборда (98+0,87) -->
    <circle cx="395" cy="94" r="3.5" fill="#0f172a" />
    <polyline points="395,94 488,92 520,92" fill="none" stroke="#0f172a" stroke-width="1.2" />
    <text x="526" y="96"><tspan font-weight="700">2</tspan> — Реборды направляющие (98+0,87)</text>

    <!-- 3: Гнездо подшипника Ø130H7 -->
    <circle cx="298" cy="134" r="3.5" fill="#ffffff" stroke="#0f172a" stroke-width="1.2" />
    <polyline points="298,134 488,144 520,144" fill="none" stroke="#0f172a" stroke-width="1.2" />
    <text x="526" y="148"><tspan font-weight="700">3</tspan> — Посадочные гнёзда (Ø130H7)</text>

    <!-- 4: Отверстия крепления М12 -->
    <circle cx="299" cy="217" r="3.5" fill="#0f172a" />
    <polyline points="299,217 488,196 520,196" fill="none" stroke="#0f172a" stroke-width="1.2" />
    <text x="526" y="200"><tspan font-weight="700">4</tspan> — Резьбовые отв. М12-6H (8 отв.)</text>

    <!-- 5: Коническая фаска уплотнения -->
    <circle cx="295" cy="186" r="3.5" fill="#ffffff" stroke="#0f172a" stroke-width="1.2" />
    <polyline points="295,186 488,248 520,248" fill="none" stroke="#0f172a" stroke-width="1.2" />
    <text x="526" y="252"><tspan font-weight="700">5</tspan> — Фаска уплотнения (Ø146×15°)</text>
  </g>
</svg>`;
}

/**
 * Генерирует SVG-схему планировки участка по ремонту узлов трансмиссии трактора Т-170 (24 х 12 м).
 * Масштаб на схеме: 1 м = 30 px (720 x 360 px чертёжное поле внутри отступов).
 */
export function buildWorkshopPlanSvg(): string {
  const scale = 30;
  const ox = 85;
  const oy = 65;
  const wPx = 24 * scale; // 720
  const hPx = 12 * scale; // 360

  const cols = [0, 6, 12, 18, 24];

  const equipmentRects = T170_EQUIPMENT.filter((e) => e.planW > 0 && e.planH > 0)
    .map((eq) => {
      const cx = ox + eq.planX * scale;
      const cy = oy + eq.planY * scale;
      const rw = eq.planW * scale;
      const rh = eq.planH * scale;
      const x = cx - rw / 2;
      const y = cy - rh / 2;
      return `
        <g>
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="#ffffff" stroke="#0f172a" stroke-width="1.4" />
          <text x="${cx.toFixed(1)}" y="${(cy + 4).toFixed(1)}" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="700" fill="#0f172a">${eq.pos}</text>
        </g>`;
    })
    .join('\n');

  const columnNodes = cols
    .flatMap((cxM) => [0, 12].map((cyM) => ({ x: ox + cxM * scale, y: oy + cyM * scale })))
    .map(
      (pt) =>
        `<rect x="${pt.x - 5}" y="${pt.y - 5}" width="10" height="10" fill="#ffffff" stroke="#0f172a" stroke-width="1.6" />`,
    )
    .join('\n');

  const axisMarkers = cols
    .map((cxM, idx) => {
      const x = ox + cxM * scale;
      return `
        <line x1="${x}" y1="${oy - 28}" x2="${x}" y2="${oy + hPx + 24}" stroke="#64748b" stroke-width="0.8" stroke-dasharray="10 4 2 4" />
        <circle cx="${x}" cy="${oy - 38}" r="11" fill="#ffffff" stroke="#0f172a" stroke-width="1.2" />
        <text x="${x}" y="${oy - 34}" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="600" fill="#0f172a">${idx + 1}</text>`;
    })
    .join('\n');

  const horizAxes = [
    { label: 'Б', yM: 0 },
    { label: 'А', yM: 12 },
  ]
    .map((ax) => {
      const y = oy + ax.yM * scale;
      return `
        <line x1="${ox - 28}" y1="${y}" x2="${ox + wPx + 24}" y2="${y}" stroke="#64748b" stroke-width="0.8" stroke-dasharray="10 4 2 4" />
        <circle cx="${ox - 40}" cy="${y}" r="11" fill="#ffffff" stroke="#0f172a" stroke-width="1.2" />
        <text x="${ox - 40}" y="${y + 4}" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="600" fill="#0f172a">${ax.label}</text>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 500" width="880" height="500">
  <rect x="0" y="0" width="880" height="500" fill="#ffffff" />

  <!-- Building axes -->
  ${axisMarkers}
  ${horizAxes}

  <!-- Outer double-lined walls (24m x 12m) -->
  <rect x="${ox - 4}" y="${oy - 4}" width="${wPx + 8}" height="${hPx + 8}" fill="#ffffff" stroke="#0f172a" stroke-width="1.8" />
  <rect x="${ox + 2}" y="${oy + 2}" width="${wPx - 4}" height="${hPx - 4}" fill="#ffffff" stroke="#0f172a" stroke-width="1.4" />

  <!-- Internal light partitions -->
  <line x1="${ox + 4.3 * scale}" y1="${oy}" x2="${ox + 4.3 * scale}" y2="${oy + 5.6 * scale}" stroke="#0f172a" stroke-width="1.8" />
  <line x1="${ox}" y1="${oy + 5.6 * scale}" x2="${ox + 4.3 * scale}" y2="${oy + 5.6 * scale}" stroke="#0f172a" stroke-width="1.8" />
  <line x1="${ox + 2.0 * scale}" y1="${oy + 5.6 * scale}" x2="${ox + 3.2 * scale}" y2="${oy + 5.6 * scale}" stroke="#ffffff" stroke-width="3.6" />
  <line x1="${ox + 2.0 * scale}" y1="${oy + 5.6 * scale}" x2="${ox + 2.85 * scale}" y2="${oy + 4.75 * scale}" stroke="#0f172a" stroke-width="1.3" />

  <!-- Welding / induction hardening partition -->
  <line x1="${ox + 18.8 * scale}" y1="${oy}" x2="${ox + 18.8 * scale}" y2="${oy + 5.6 * scale}" stroke="#0f172a" stroke-width="1.8" />
  <line x1="${ox + 18.8 * scale}" y1="${oy + 5.6 * scale}" x2="${ox + 24 * scale}" y2="${oy + 5.6 * scale}" stroke="#0f172a" stroke-width="1.8" />
  <line x1="${ox + 20.5 * scale}" y1="${oy + 5.6 * scale}" x2="${ox + 21.8 * scale}" y2="${oy + 5.6 * scale}" stroke="#ffffff" stroke-width="3.6" />
  <line x1="${ox + 20.5 * scale}" y1="${oy + 5.6 * scale}" x2="${ox + 21.35 * scale}" y2="${oy + 4.75 * scale}" stroke="#0f172a" stroke-width="1.3" />

  <!-- Central transport aisle -->
  <line x1="${ox}" y1="${oy + 5.9 * scale}" x2="${ox + wPx}" y2="${oy + 5.9 * scale}" stroke="#475569" stroke-width="1.0" stroke-dasharray="6 4" />
  <line x1="${ox}" y1="${oy + 8.0 * scale}" x2="${ox + wPx}" y2="${oy + 8.0 * scale}" stroke="#475569" stroke-width="1.0" stroke-dasharray="6 4" />
  <text x="${ox + 12 * scale}" y="${oy + 7.1 * scale}" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" fill="#334155" letter-spacing="1.2">ТРАНСПОРТНЫЙ ПРОЕЗД (ШИР. 2,1 М) · КРАН-БАЛКА Q = 2,0 Т (ПОЗ. 18)</text>

  <!-- Overhead crane bridge symbol -->
  <line x1="${ox + 11.4 * scale}" y1="${oy + 4}" x2="${ox + 11.4 * scale}" y2="${oy + hPx - 4}" stroke="#334155" stroke-width="1.4" stroke-dasharray="8 3" />
  <line x1="${ox + 12.6 * scale}" y1="${oy + 4}" x2="${ox + 12.6 * scale}" y2="${oy + hPx - 4}" stroke="#334155" stroke-width="1.4" stroke-dasharray="8 3" />

  <!-- Entrance Gate on Left Wall (flared 45°) -->
  <line x1="${ox}" y1="${oy + 6.0 * scale}" x2="${ox}" y2="${oy + 8.0 * scale}" stroke="#ffffff" stroke-width="10" />
  <line x1="${ox - 4}" y1="${oy + 6.0 * scale}" x2="${ox - 24}" y2="${oy + 6.7 * scale}" stroke="#0f172a" stroke-width="1.6" />
  <line x1="${ox - 4}" y1="${oy + 8.0 * scale}" x2="${ox - 24}" y2="${oy + 7.3 * scale}" stroke="#0f172a" stroke-width="1.6" />
  <text x="${ox - 14}" y="${oy + 5.6 * scale}" text-anchor="end" font-family="Arial, sans-serif" font-size="10" fill="#0f172a">Ворота 2100</text>

  <!-- Columns -->
  ${columnNodes}

  <!-- Equipment -->
  ${equipmentRects}

  <!-- Zone Captions -->
  <text x="${ox + 2.15 * scale}" y="${oy + 18}" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="600" fill="#1e293b">Мойка</text>
  <text x="${ox + 6.2 * scale}" y="${oy + 18}" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="600" fill="#1e293b">Разборка</text>
  <text x="${ox + 9.2 * scale}" y="${oy + 18}" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="600" fill="#1e293b">Дефектация</text>
  <text x="${ox + 15.2 * scale}" y="${oy + 18}" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="600" fill="#1e293b">Станочный участок</text>
  <text x="${ox + 21.4 * scale}" y="${oy + 18}" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="600" fill="#1e293b">Наплавка и ТВЧ</text>

  <text x="${ox + 2.4 * scale}" y="${oy + hPx - 10}" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="600" fill="#1e293b">Склад фонда</text>
  <text x="${ox + 7.4 * scale}" y="${oy + hPx - 10}" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="600" fill="#1e293b">Слесарно-сборочные посты</text>
  <text x="${ox + 15.5 * scale}" y="${oy + hPx - 10}" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="600" fill="#1e293b">Стендовая обкатка и регулировка</text>
  <text x="${ox + 21.2 * scale}" y="${oy + hPx - 10}" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="600" fill="#1e293b">Окраска</text>

  <!-- Dimension lines with 45-deg SPDS ticks -->
  <line x1="${ox}" y1="${oy + hPx}" x2="${ox}" y2="${oy + hPx + 36}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${ox + wPx}" y1="${oy + hPx}" x2="${ox + wPx}" y2="${oy + hPx + 36}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${ox - 6}" y1="${oy + hPx + 30}" x2="${ox + wPx + 6}" y2="${oy + hPx + 30}" stroke="#0f172a" stroke-width="1.0" />
  <line x1="${ox - 4}" y1="${oy + hPx + 34}" x2="${ox + 4}" y2="${oy + hPx + 26}" stroke="#0f172a" stroke-width="1.2" />
  <line x1="${ox + wPx - 4}" y1="${oy + hPx + 34}" x2="${ox + wPx + 4}" y2="${oy + hPx + 26}" stroke="#0f172a" stroke-width="1.2" />
  <text x="${ox + wPx / 2}" y="${oy + hPx + 26}" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#0f172a">24 000</text>

  <!-- 6000 mm spans -->
  <line x1="${ox - 6}" y1="${oy + hPx + 14}" x2="${ox + wPx + 6}" y2="${oy + hPx + 14}" stroke="#0f172a" stroke-width="0.9" />
  ${[0, 6, 12, 18, 24]
    .map((m) => {
      const tx = ox + m * scale;
      return `<line x1="${tx}" y1="${oy + hPx}" x2="${tx}" y2="${oy + hPx + 18}" stroke="#0f172a" stroke-width="0.8" />
      <line x1="${tx - 4}" y1="${oy + hPx + 18}" x2="${tx + 4}" y2="${oy + hPx + 10}" stroke="#0f172a" stroke-width="1.2" />`;
    })
    .join('')}
  ${[3, 9, 15, 21]
    .map((m) => `<text x="${ox + m * scale}" y="${oy + hPx + 11}" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" fill="#0f172a">6 000</text>`)
    .join('')}

  <!-- 12000 mm right dimension -->
  <line x1="${ox + wPx}" y1="${oy}" x2="${ox + wPx + 38}" y2="${oy}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${ox + wPx}" y1="${oy + hPx}" x2="${ox + wPx + 38}" y2="${oy + hPx}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${ox + wPx + 30}" y1="${oy - 6}" x2="${ox + wPx + 30}" y2="${oy + hPx + 6}" stroke="#0f172a" stroke-width="1.0" />
  <line x1="${ox + wPx + 26}" y1="${oy + 4}" x2="${ox + wPx + 34}" y2="${oy - 4}" stroke="#0f172a" stroke-width="1.2" />
  <line x1="${ox + wPx + 26}" y1="${oy + hPx + 4}" x2="${ox + wPx + 34}" y2="${oy + hPx - 4}" stroke="#0f172a" stroke-width="1.2" />
  <text x="${ox + wPx + 45}" y="${oy + hPx / 2}" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#0f172a" transform="rotate(-90 ${ox + wPx + 45} ${oy + hPx / 2})">12 000</text>
</svg>`;
}

/**
 * Генерирует SVG-эскиз (половина вида / половина разреза по ГОСТ 2.305-2008)
 * детали «Опорный каток гусеничного движителя» (50-21-147СП) трактора Т-170
 * с обозначением ремонтных поверхностей (дефекты 1..5).
 */
export function buildRollerSketchSvg(): string {
  const cx = 420;
  const cy = 235;
  const s = 1.35;

  const halfW = (166 / 2) * s; // 112.05
  const halfGroove = (98 / 2) * s; // 66.15
  const rFlange = 123 * s; // 166.05
  const rTread = 105 * s; // 141.75
  const rBore = 65 * s; // 87.75
  const rInner = 43 * s; // 58.05
  const rCone = 73 * s; // 98.55 (Ø146)
  const halfStep = (54 / 2) * s;
  const boreDepth = 46 * s;

  const xL = cx - halfW;
  const xR = cx + halfW;
  const xGL = cx - halfGroove;
  const xGR = cx + halfGroove;
  const xBL = xL + boreDepth;
  const xBR = xR - boreDepth;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 480" width="840" height="480">
  <rect x="0" y="0" width="840" height="480" fill="#ffffff" />
  <defs>
    <pattern id="hatch45" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="8" stroke="#334155" stroke-width="0.9" />
    </pattern>
    <marker id="arrR" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 2 L 10 5 L 0 8 z" fill="#0f172a" />
    </marker>
  </defs>

  <!-- Centerline (axis of symmetry) -->
  <line x1="${xL - 50}" y1="${cy}" x2="${xR + 50}" y2="${cy}" stroke="#0f172a" stroke-width="1.0" stroke-dasharray="16 4 2 4" />
  <line x1="${cx}" y1="${cy - rFlange - 20}" x2="${cx}" y2="${cy + rFlange + 20}" stroke="#64748b" stroke-width="0.8" stroke-dasharray="12 4 2 4" />

  <!-- TOP HALF: SECTION VIEW -->
  <path d="
    M ${xL} ${cy - rBore}
    L ${xL} ${cy - rFlange}
    L ${xGL - 6} ${cy - rFlange}
    L ${xGL} ${cy - rTread}
    L ${xGR} ${cy - rTread}
    L ${xGR + 6} ${cy - rFlange}
    L ${xR} ${cy - rFlange}
    L ${xR} ${cy - rBore}
    L ${xBR} ${cy - rBore}
    L ${xBR} ${cy - rInner}
    L ${xBL} ${cy - rInner}
    L ${xBL} ${cy - rBore}
    Z
  " fill="url(#hatch45)" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round" />

  <!-- Seal chamfer pocket -->
  <line x1="${xL}" y1="${cy - rCone}" x2="${xL + 8}" y2="${cy - rBore}" stroke="#0f172a" stroke-width="1.4" />
  <line x1="${xR}" y1="${cy - rCone}" x2="${xR - 8}" y2="${cy - rBore}" stroke="#0f172a" stroke-width="1.4" />

  <!-- Bolt holes M12 -->
  <rect x="${xL}" y="${cy - rBore - 22}" width="22" height="10" fill="#ffffff" stroke="#0f172a" stroke-width="1.2" />
  <line x1="${xL - 6}" y1="${cy - rBore - 17}" x2="${xL + 28}" y2="${cy - rBore - 17}" stroke="#0f172a" stroke-width="0.8" stroke-dasharray="8 2 2 2" />
  <rect x="${xR - 22}" y="${cy - rBore - 22}" width="22" height="10" fill="#ffffff" stroke="#0f172a" stroke-width="1.2" />
  <line x1="${xR - 28}" y1="${cy - rBore - 17}" x2="${xR + 6}" y2="${cy - rBore - 17}" stroke="#0f172a" stroke-width="0.8" stroke-dasharray="8 2 2 2" />

  <!-- BOTTOM HALF: EXTERNAL VIEW -->
  <path d="
    M ${xL} ${cy}
    L ${xL} ${cy + rFlange}
    L ${xGL - 6} ${cy + rFlange}
    L ${xGL} ${cy + rTread}
    L ${xGR} ${cy + rTread}
    L ${xGR + 6} ${cy + rFlange}
    L ${xR} ${cy + rFlange}
    L ${xR} ${cy}
  " fill="#f8fafc" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round" />
  <line x1="${xL}" y1="${cy + rCone}" x2="${xL}" y2="${cy + rFlange}" stroke="#0f172a" stroke-width="2.2" />
  <line x1="${xL + halfStep * 0.25}" y1="${cy + rBore}" x2="${xL + halfStep * 0.25}" y2="${cy + rFlange - 24}" stroke="#475569" stroke-width="1.0" />
  <line x1="${xR - halfStep * 0.25}" y1="${cy + rBore}" x2="${xR - halfStep * 0.25}" y2="${cy + rFlange - 24}" stroke="#475569" stroke-width="1.0" />

  <!-- Hardened tread band highlight -->
  <line x1="${xGL}" y1="${cy - rTread}" x2="${xGR}" y2="${cy - rTread}" stroke="#dc2626" stroke-width="2.6" />

  <!-- DIMENSIONS -->
  <line x1="${xGL}" y1="${cy - rTread}" x2="${xL - 36}" y2="${cy - rTread}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xGL}" y1="${cy + rTread}" x2="${xL - 36}" y2="${cy + rTread}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xL - 30}" y1="${cy - rTread}" x2="${xL - 30}" y2="${cy + rTread}" stroke="#0f172a" stroke-width="1.0" marker-start="url(#arrR)" marker-end="url(#arrR)" />
  <text x="${xL - 36}" y="${cy - 4}" text-anchor="end" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#0f172a">Ø210h11</text>

  <line x1="${xR}" y1="${cy - rBore}" x2="${xR + 36}" y2="${cy - rBore}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xR}" y1="${cy + rBore}" x2="${xR + 36}" y2="${cy + rBore}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xR + 30}" y1="${cy - rBore}" x2="${xR + 30}" y2="${cy + rBore}" stroke="#0f172a" stroke-width="1.0" marker-start="url(#arrR)" marker-end="url(#arrR)" />
  <text x="${xR + 36}" y="${cy - 4}" text-anchor="start" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#0f172a">Ø130H7</text>

  <line x1="${xGL}" y1="${cy + rTread}" x2="${xGL}" y2="${cy + rFlange + 26}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xGR}" y1="${cy + rTread}" x2="${xGR}" y2="${cy + rFlange + 26}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xGL}" y1="${cy + rFlange + 20}" x2="${xGR}" y2="${cy + rFlange + 20}" stroke="#0f172a" stroke-width="1.0" marker-start="url(#arrR)" marker-end="url(#arrR)" />
  <rect x="${cx - 26}" y="${cy + rFlange + 4}" width="52" height="14" fill="#ffffff" />
  <text x="${cx}" y="${cy + rFlange + 15}" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="600" fill="#0f172a">98+0,87</text>

  <line x1="${xL}" y1="${cy + rFlange}" x2="${xL}" y2="${cy + rFlange + 52}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xR}" y1="${cy + rFlange}" x2="${xR}" y2="${cy + rFlange + 52}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xL}" y1="${cy + rFlange + 46}" x2="${xR}" y2="${cy + rFlange + 46}" stroke="#0f172a" stroke-width="1.0" marker-start="url(#arrR)" marker-end="url(#arrR)" />
  <text x="${cx}" y="${cy + rFlange + 42}" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#0f172a">166</text>

  <!-- Defect callouts 1..5 -->
  <circle cx="${cx + 28}" cy="${cy - rTread}" r="3" fill="#0f172a" />
  <polyline points="${cx + 28},${cy - rTread} ${xR + 18},${cy - rFlange - 36} ${xR + 190},${cy - rFlange - 36}" fill="none" stroke="#0f172a" stroke-width="1.0" />
  <text x="${xR + 22}" y="${cy - rFlange - 40}" font-family="Arial, sans-serif" font-size="10.5" fill="#0f172a">Деф. 1: Износ обода (Ra 3,2)</text>

  <circle cx="${xGL}" cy="${cy - rTread - 14}" r="3" fill="#0f172a" />
  <polyline points="${xGL},${cy - rTread - 14} ${xL - 18},${cy - rFlange - 36} ${xL - 165},${cy - rFlange - 36}" fill="none" stroke="#0f172a" stroke-width="1.0" />
  <text x="${xL - 163}" y="${cy - rFlange - 40}" font-family="Arial, sans-serif" font-size="10.5" fill="#0f172a">Деф. 2: Износ реборд</text>

  <circle cx="${xR - 25}" cy="${cy - rBore}" r="3" fill="#0f172a" />
  <polyline points="${xR - 25},${cy - rBore} ${xR + 40},${cy - rBore - 48} ${xR + 215},${cy - rBore - 48}" fill="none" stroke="#0f172a" stroke-width="1.0" />
  <text x="${xR + 44}" y="${cy - rBore - 52}" font-family="Arial, sans-serif" font-size="10.5" fill="#0f172a">Деф. 3: Гнездо Ø130H7 (Ra 1,6)</text>

  <circle cx="${xL + 10}" cy="${cy - rBore - 17}" r="3" fill="#0f172a" />
  <polyline points="${xL + 10},${cy - rBore - 17} ${xL - 25},${cy - rBore - 48} ${xL - 195},${cy - rBore - 48}" fill="none" stroke="#0f172a" stroke-width="1.0" />
  <text x="${xL - 192}" y="${cy - rBore - 52}" font-family="Arial, sans-serif" font-size="10.5" fill="#0f172a">Деф. 4: Резьба М12-6H (8 отв.)</text>

  <circle cx="${xR - 4}" cy="${cy - rBore - 4}" r="3" fill="#0f172a" />
  <polyline points="${xR - 4},${cy - rBore - 4} ${xR + 44},${cy - rBore - 14} ${xR + 195},${cy - rBore - 14}" fill="none" stroke="#0f172a" stroke-width="1.0" />
  <text x="${xR + 48}" y="${cy - rBore - 18}" font-family="Arial, sans-serif" font-size="10.5" fill="#0f172a">Деф. 5: Фаска уплотнения</text>

  <!-- Hardened tread badge drawn last so leader corners stay cleanly masked -->
  <rect x="${cx - 102}" y="${cy - rFlange - 22}" width="204" height="16" rx="2" fill="#ffffff" stroke="#dc2626" stroke-width="0.7" />
  <text x="${cx}" y="${cy - rFlange - 10.5}" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" font-weight="600" fill="#dc2626">Наплавка + закалка ТВЧ 45...52 HRC</text>
</svg>`;
}
