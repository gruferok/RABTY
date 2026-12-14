import { T170_EQUIPMENT } from './t170Data';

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
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="#f8fafc" stroke="#0f172a" stroke-width="1.4" />
          <text x="${cx.toFixed(1)}" y="${(cy + 4).toFixed(1)}" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="700" fill="#0f172a">${eq.pos}</text>
        </g>`;
    })
    .join('\n');

  const columnNodes = cols
    .flatMap((cxM) => [0, 12].map((cyM) => ({ x: ox + cxM * scale, y: oy + cyM * scale })))
    .map(
      (pt) =>
        `<rect x="${pt.x - 5}" y="${pt.y - 5}" width="10" height="10" fill="#0f172a" />`,
    )
    .join('\n');

  const axisMarkers = cols
    .map((cxM, idx) => {
      const x = ox + cxM * scale;
      return `
        <line x1="${x}" y1="${oy - 28}" x2="${x}" y2="${oy + hPx + 24}" stroke="#94a3b8" stroke-width="0.8" stroke-dasharray="10 4 2 4" />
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
        <line x1="${ox - 28}" y1="${y}" x2="${ox + wPx + 24}" y2="${y}" stroke="#94a3b8" stroke-width="0.8" stroke-dasharray="10 4 2 4" />
        <circle cx="${ox - 40}" cy="${y}" r="11" fill="#ffffff" stroke="#0f172a" font-family="Arial, sans-serif" stroke-width="1.2" />
        <text x="${ox - 40}" y="${y + 4}" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="600" fill="#0f172a">${ax.label}</text>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 500" width="880" height="500">
  <rect x="0" y="0" width="880" height="500" fill="#ffffff" />
  <defs>
    <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 2 L 10 5 L 0 8 z" fill="#0f172a" />
    </marker>
  </defs>

  <!-- Building axes -->
  ${axisMarkers}
  ${horizAxes}

  <!-- Outer walls (24m x 12m) -->
  <rect x="${ox}" y="${oy}" width="${wPx}" height="${hPx}" fill="#ffffff" stroke="#0f172a" stroke-width="3.2" />

  <!-- Internal light partitions -->
  <line x1="${ox + 4.3 * scale}" y1="${oy}" x2="${ox + 4.3 * scale}" y2="${oy + 5.6 * scale}" stroke="#0f172a" stroke-width="1.6" />
  <line x1="${ox}" y1="${oy + 5.6 * scale}" x2="${ox + 4.3 * scale}" y2="${oy + 5.6 * scale}" stroke="#0f172a" stroke-width="1.6" />
  <!-- Door opening into washing room -->
  <line x1="${ox + 2.0 * scale}" y1="${oy + 5.6 * scale}" x2="${ox + 3.2 * scale}" y2="${oy + 5.6 * scale}" stroke="#ffffff" stroke-width="3.2" />

  <!-- Welding / induction hardening partition -->
  <line x1="${ox + 18.8 * scale}" y1="${oy}" x2="${ox + 18.8 * scale}" y2="${oy + 5.6 * scale}" stroke="#0f172a" stroke-width="1.6" />
  <line x1="${ox + 18.8 * scale}" y1="${oy + 5.6 * scale}" x2="${ox + 24 * scale}" y2="${oy + 5.6 * scale}" stroke="#0f172a" stroke-width="1.6" />
  <line x1="${ox + 20.5 * scale}" y1="${oy + 5.6 * scale}" x2="${ox + 21.8 * scale}" y2="${oy + 5.6 * scale}" stroke="#ffffff" stroke-width="3.2" />

  <!-- Central transport aisle -->
  <line x1="${ox}" y1="${oy + 5.9 * scale}" x2="${ox + wPx}" y2="${oy + 5.9 * scale}" stroke="#475569" stroke-width="1.0" stroke-dasharray="6 4" />
  <line x1="${ox}" y1="${oy + 8.0 * scale}" x2="${ox + wPx}" y2="${oy + 8.0 * scale}" stroke="#475569" stroke-width="1.0" stroke-dasharray="6 4" />
  <text x="${ox + 12 * scale}" y="${oy + 7.1 * scale}" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" fill="#475569" letter-spacing="1.5">ТРАНСПОРТНЫЙ ПРОЕЗД (ШИР. 2,1 М) · КРАН-БАЛКА Q = 2,0 Т (ПОЗ. 18)</text>

  <!-- Overhead crane bridge symbol -->
  <line x1="${ox + 11.4 * scale}" y1="${oy + 4}" x2="${ox + 11.4 * scale}" y2="${oy + hPx - 4}" stroke="#334155" stroke-width="1.4" stroke-dasharray="8 3" />
  <line x1="${ox + 12.6 * scale}" y1="${oy + 4}" x2="${ox + 12.6 * scale}" y2="${oy + hPx - 4}" stroke="#334155" stroke-width="1.4" stroke-dasharray="8 3" />

  <!-- Entrance Gate on Left Wall -->
  <line x1="${ox}" y1="${oy + 6.0 * scale}" x2="${ox}" y2="${oy + 8.0 * scale}" stroke="#ffffff" stroke-width="5" />
  <line x1="${ox - 6}" y1="${oy + 6.0 * scale}" x2="${ox + 6}" y2="${oy + 6.0 * scale}" stroke="#0f172a" stroke-width="1.8" />
  <line x1="${ox - 6}" y1="${oy + 8.0 * scale}" x2="${ox + 6}" y2="${oy + 8.0 * scale}" stroke="#0f172a" stroke-width="1.8" />
  <text x="${ox - 12}" y="${oy + 7.1 * scale}" text-anchor="end" font-family="Arial, sans-serif" font-size="10" fill="#0f172a">Ворота</text>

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

  <!-- Dimension lines: 24000 mm bottom, 12000 mm right -->
  <line x1="${ox}" y1="${oy + hPx}" x2="${ox}" y2="${oy + hPx + 36}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${ox + wPx}" y1="${oy + hPx}" x2="${ox + wPx}" y2="${oy + hPx + 36}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${ox}" y1="${oy + hPx + 30}" x2="${ox + wPx}" y2="${oy + hPx + 30}" stroke="#0f172a" stroke-width="1.0" marker-start="url(#arr)" marker-end="url(#arr)" />
  <text x="${ox + wPx / 2}" y="${oy + hPx + 26}" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#0f172a">24 000</text>

  <!-- 6000 mm span dimension -->
  <line x1="${ox}" y1="${oy + hPx + 14}" x2="${ox + 6 * scale}" y2="${oy + hPx + 14}" stroke="#0f172a" stroke-width="0.9" marker-start="url(#arr)" marker-end="url(#arr)" />
  <text x="${ox + 3 * scale}" y="${oy + hPx + 11}" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" fill="#0f172a">6 000</text>

  <!-- 12000 mm right dimension -->
  <line x1="${ox + wPx}" y1="${oy}" x2="${ox + wPx + 38}" y2="${oy}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${ox + wPx}" y1="${oy + hPx}" x2="${ox + wPx + 38}" y2="${oy + hPx}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${ox + wPx + 30}" y1="${oy}" x2="${ox + wPx + 30}" y2="${oy + hPx}" stroke="#0f172a" stroke-width="1.0" marker-start="url(#arr)" marker-end="url(#arr)" />
  <text x="${ox + wPx + 45}" y="${oy + hPx / 2}" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#0f172a" transform="rotate(-90 ${ox + wPx + 45} ${oy + hPx / 2})">12 000</text>
</svg>`;
}

/**
 * Генерирует SVG-эскиз (половина вида / половина разреза по ГОСТ 2.305-2008)
 * детали «Опорный каток гусеничного движителя» (50-21-147СП) трактора Т-170
 * с обозначением ремонтных поверхностей (дефекты 1..5).
 */
export function buildRollerSketchSvg(): string {
  // Center of roller at (420, 235), horizontal axis along X
  // Scale 1.8 px = 1 mm
  // Total width ~ 166 mm -> 298.8 px (half = 149.4 px -> x from 270.6 to 569.4)
  // Outer flange Ø 250 mm -> R = 125 mm -> 225 px? Let's use 1.4 px = 1 mm:
  // Width 166 mm -> 232.4 px (x = 303.8 .. 536.2)
  // Groove width 98 mm -> 137.2 px (x = 351.4 .. 488.6)
  // Flange OD 246 mm -> R = 123 mm -> 172.2 px (y = 235 ± 172.2)
  // Tread OD 210 mm -> R = 105 mm -> 147.0 px (y = 235 ± 147.0)
  // Bearing bore Ø 130H7 -> R = 65 mm -> 91.0 px (y = 235 ± 91.0)
  // Inner hub bore Ø 86 mm -> R = 43 mm -> 60.2 px (y = 235 ± 60.2)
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
  const halfStep = (54 / 2) * s; // central rib width 54 mm -> 36.45
  const boreDepth = 46 * s; // 62.1 from outer face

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

  <!-- TOP HALF: SECTION VIEW (верхняя половина - разрез) -->
  <!-- Cross-section body polygon (upper half above axis) -->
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

  <!-- Seal chamfer pocket on left and right top bore -->
  <line x1="${xL}" y1="${cy - rCone}" x2="${xL + 8}" y2="${cy - rBore}" stroke="#0f172a" stroke-width="1.4" />
  <line x1="${xR}" y1="${cy - rCone}" x2="${xR - 8}" y2="${cy - rBore}" stroke="#0f172a" stroke-width="1.4" />

  <!-- Bolt holes M12 in top half (dashed / section) -->
  <rect x="${xL}" y="${cy - rBore - 22}" width="22" height="10" fill="#ffffff" stroke="#0f172a" stroke-width="1.2" />
  <line x1="${xL - 6}" y1="${cy - rBore - 17}" x2="${xL + 28}" y2="${cy - rBore - 17}" stroke="#0f172a" stroke-width="0.8" stroke-dasharray="8 2 2 2" />
  <rect x="${xR - 22}" y="${cy - rBore - 22}" width="22" height="10" fill="#ffffff" stroke="#0f172a" stroke-width="1.2" />
  <line x1="${xR - 28}" y1="${cy - rBore - 17}" x2="${xR + 6}" y2="${cy - rBore - 17}" stroke="#0f172a" stroke-width="0.8" stroke-dasharray="8 2 2 2" />

  <!-- BOTTOM HALF: EXTERNAL VIEW (нижняя половина - вид) -->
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
  <!-- Internal hidden rib contour in bottom view -->
  <line x1="${xL}" y1="${cy + rCone}" x2="${xL}" y2="${cy + rFlange}" stroke="#0f172a" stroke-width="2.2" />
  <line x1="${xL + halfStep * 0.25}" y1="${cy + rBore}" x2="${xL + halfStep * 0.25}" y2="${cy + rFlange - 24}" stroke="#475569" stroke-width="1.0" />
  <line x1="${xR - halfStep * 0.25}" y1="${cy + rBore}" x2="${xR - halfStep * 0.25}" y2="${cy + rFlange - 24}" stroke="#475569" stroke-width="1.0" />

  <!-- Hardened tread band highlight (ТВЧ 45..52 HRC) -->
  <line x1="${xGL}" y1="${cy - rTread}" x2="${xGR}" y2="${cy - rTread}" stroke="#dc2626" stroke-width="2.4" />
  <text x="${cx}" y="${cy - rTread - 7}" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="600" fill="#dc2626">Наплавка + закалка ТВЧ 45...52 HRC</text>

  <!-- DIMENSIONS -->
  <!-- Ø210h11 tread diameter (left extension) -->
  <line x1="${xGL}" y1="${cy - rTread}" x2="${xL - 36}" y2="${cy - rTread}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xGL}" y1="${cy + rTread}" x2="${xL - 36}" y2="${cy + rTread}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xL - 30}" y1="${cy - rTread}" x2="${xL - 30}" y2="${cy + rTread}" stroke="#0f172a" stroke-width="1.0" marker-start="url(#arrR)" marker-end="url(#arrR)" />
  <text x="${xL - 36}" y="${cy - 4}" text-anchor="end" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#0f172a">Ø210h11</text>

  <!-- Ø130H7 bearing bore (right extension) -->
  <line x1="${xR}" y1="${cy - rBore}" x2="${xR + 36}" y2="${cy - rBore}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xR}" y1="${cy + rBore}" x2="${xR + 36}" y2="${cy + rBore}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xR + 30}" y1="${cy - rBore}" x2="${xR + 30}" y2="${cy + rBore}" stroke="#0f172a" stroke-width="1.0" marker-start="url(#arrR)" marker-end="url(#arrR)" />
  <text x="${xR + 36}" y="${cy - 4}" text-anchor="start" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#0f172a">Ø130H7</text>

  <!-- Groove width 98+0.87 (bottom) -->
  <line x1="${xGL}" y1="${cy + rTread}" x2="${xGL}" y2="${cy + rFlange + 26}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xGR}" y1="${cy + rTread}" x2="${xGR}" y2="${cy + rFlange + 26}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xGL}" y1="${cy + rFlange + 20}" x2="${xGR}" y2="${cy + rFlange + 20}" stroke="#0f172a" stroke-width="1.0" marker-start="url(#arrR)" marker-end="url(#arrR)" />
  <text x="${cx}" y="${cy + rFlange + 16}" text-anchor="middle" font-family="GOSTTypeB, Arial, sans-serif" font-size="11" font-weight="600" fill="#0f172a">98<tspan dy="-4" font-size="8">+0,87</tspan></text>

  <!-- Total width 166 mm (bottom) -->
  <line x1="${xL}" y1="${cy + rFlange}" x2="${xL}" y2="${cy + rFlange + 52}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xR}" y1="${cy + rFlange}" x2="${xR}" y2="${cy + rFlange + 52}" stroke="#0f172a" stroke-width="0.9" />
  <line x1="${xL}" y1="${cy + rFlange + 46}" x2="${xR}" y2="${cy + rFlange + 46}" stroke="#0f172a" stroke-width="1.0" marker-start="url(#arrR)" marker-end="url(#arrR)" />
  <text x="${cx}" y="${cy + rFlange + 42}" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#0f172a">166</text>

  <!-- Defect callouts 1..5 -->
  <!-- 1: Tread wear -->
  <circle cx="${cx + 28}" cy="${cy - rTread}" r="3" fill="#0f172a" />
  <polyline points="${cx + 28},${cy - rTread} ${cx + 55},${cy - rFlange - 26} ${cx + 150},${cy - rFlange - 26}" fill="none" stroke="#0f172a" stroke-width="1.0" />
  <text x="${cx + 60}" y="${cy - rFlange - 30}" font-family="Arial, sans-serif" font-size="10.5" fill="#0f172a">Деф. 1: Износ обода (Ra 3,2)</text>

  <!-- 2: Flange inner face -->
  <circle cx="${xGL}" cy="${cy - rTread - 14}" r="3" fill="#0f172a" />
  <polyline points="${xGL},${cy - rTread - 14} ${xL - 10},${cy - rFlange - 26} ${xL - 165},${cy - rFlange - 26}" fill="none" stroke="#0f172a" stroke-width="1.0" />
  <text x="${xL - 163}" y="${cy - rFlange - 30}" font-family="Arial, sans-serif" font-size="10.5" fill="#0f172a">Деф. 2: Износ реборд</text>

  <!-- 3: Bearing bore -->
  <circle cx="${xR - 25}" cy="${cy - rBore}" r="3" fill="#0f172a" />
  <polyline points="${xR - 25},${cy - rBore} ${xR + 40},${cy - rBore - 48} ${xR + 215},${cy - rBore - 48}" fill="none" stroke="#0f172a" stroke-width="1.0" />
  <text x="${xR + 44}" y="${cy - rBore - 52}" font-family="Arial, sans-serif" font-size="10.5" fill="#0f172a">Деф. 3: Гнездо Ø130H7 (Ra 1,6)</text>

  <!-- 4: Bolt hole M12 -->
  <circle cx="${xL + 10}" cy="${cy - rBore - 17}" r="3" fill="#0f172a" />
  <polyline points="${xL + 10},${cy - rBore - 17} ${xL - 25},${cy - rBore - 48} ${xL - 195},${cy - rBore - 48}" fill="none" stroke="#0f172a" stroke-width="1.0" />
  <text x="${xL - 192}" y="${cy - rBore - 52}" font-family="Arial, sans-serif" font-size="10.5" fill="#0f172a">Деф. 4: Резьба М12-6H (8 отв.)</text>

  <!-- 5: Seal chamfer -->
  <circle cx="${xR - 4}" cy="${cy - rBore - 4}" r="3" fill="#0f172a" />
  <polyline points="${xR - 4},${cy - rBore - 4} ${xR + 40},${cy + rBore + 34} ${xR + 205},${cy + rBore + 34}" fill="none" stroke="#0f172a" stroke-width="1.0" />
  <text x="${xR + 44}" y="${cy + rBore + 30}" font-family="Arial, sans-serif" font-size="10.5" fill="#0f172a">Деф. 5: Фаска уплотнения</text>
</svg>`;
}
