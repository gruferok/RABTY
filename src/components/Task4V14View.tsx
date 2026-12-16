import React from 'react';
import { Download, FileText } from 'lucide-react';
import { STAMP_METADATA } from '../drawings/gostConfig';
import {
  TASK4_V14_END_FACES,
  TASK4_V14_GEOM_TOLERANCES,
  TASK4_V14_META,
  TASK4_V14_STEPS,
} from '../works/task4v14/task4v14Data';
import { Sheet4Task4V14A3 } from './Sheet4Task4V14A3';

export interface Task4V14ViewProps {
  onDownloadDocx: () => Promise<void>;
  onDownloadPdfA3: () => Promise<void>;
  onOpenDrawing: () => void;
  exporting: string | null;
}

export const Task4V14View: React.FC<Task4V14ViewProps> = ({
  onDownloadDocx,
  onDownloadPdfA3,
  onOpenDrawing,
  exporting,
}) => {
  return (
    <div className="flex-1 overflow-y-auto bg-[#e8ecf1] p-4 md:p-8 select-text">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        {/* Summary Header Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <h1 className="text-lg font-semibold text-slate-900">
                Задача 4 · Вариант 14 — Назначение шероховатости и допусков формы и расположения
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{TASK4_V14_META.designation}</span>
                <span aria-hidden="true">·</span>
                <span>{STAMP_METADATA.group}</span>
                <span aria-hidden="true">·</span>
                <span>{STAMP_METADATA.developer}</span>
                <span aria-hidden="true">·</span>
                <span>Формат чертежа А3 (М 1:2)</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenDrawing}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                Открыть чертёж (А3)
              </button>
              <button
                type="button"
                onClick={onDownloadPdfA3}
                disabled={exporting !== null}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                {exporting === 'pdf' ? 'PDF...' : 'Скачать PDF (А3)'}
              </button>
              <button
                type="button"
                onClick={onDownloadDocx}
                disabled={exporting !== null}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                {exporting === 'docx' ? 'DOCX...' : 'Скачать решение (DOCX)'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
            <div>
              <div className="text-xs text-slate-500">Вариант (табл. 4)</div>
              <div className="mt-0.5 text-base font-semibold text-slate-900 font-mono tabular-nums">
                № 14
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Габариты вала</div>
              <div className="mt-0.5 text-base font-semibold text-slate-900 font-mono tabular-nums">
                Ø75 × 414 мм
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Посадки опор (базы Б, Г)</div>
              <div className="mt-0.5 text-base font-semibold text-slate-900 font-mono tabular-nums">
                Ø50k6 (Ra 0,8)
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Ступени вала</div>
              <div className="mt-0.5 text-base font-semibold text-slate-900 font-mono tabular-nums">
                8 ступеней · 2 паза
              </div>
            </div>
          </div>
        </div>

        {/* Simulated A4 GOST Document */}
        <article
          style={{ fontFamily: "'Times New Roman', Georgia, serif" }}
          className="bg-white border border-slate-200 shadow-sm px-6 md:px-14 py-10 text-black text-[15px] leading-[1.6] space-y-6"
        >
          <div className="text-center space-y-1">
            <h2 className="text-lg font-bold">ВЫПОЛНЕНИЕ ЗАДАЧИ 4 (ВАРИАНТ 14)</h2>
            <p className="text-sm">
              по образцу оформления (рисунок 6, таблицы 4, 20, 24, 25, 26)
            </p>
          </div>

          {/* Условие */}
          <div className="space-y-1">
            <p className="indent-8 text-justify">
              <strong>Задание:</strong> для детали «{TASK4_V14_META.partName}» (рисунок 6, таблица 4, вариант 14) назначить параметры шероховатости всех поверхностей, назначить нормы отклонений формы и расположения и нанести их на рабочем чертеже детали формата А3.
            </p>
            <p className="indent-8 text-justify">
              <strong>Исходные размеры варианта 14 (мм):</strong> d₁ = 40 (m6), d₂ = 45 (f9), d₃ = 50 (k6), d₄ = 55 (h9), d₅ = 70 (p6), d₆ = 75; длины ступеней: l₁ = 90, l₂ = 34, l₃ = 38, l₄ = 60, l₅ = 90, l₆ = 28, l₇ = 40, l₈ = 34 (суммарная длина L = 414 мм).
            </p>
          </div>

          {/* Пункт 1: Шероховатость */}
          <section className="space-y-2.5">
            <h3 className="font-bold">
              1. Назначаем нормы шероховатости в соответствии с таблицей 20
            </h3>
            <ul className="space-y-1.5 pl-4">
              <li>
                Для <strong>Ø40m6</strong> (интервал св. 18 до 50 мм, IT6) рекомендуемое значение Ra ≤ 0,8 мкм (при 60 %) и Ra ≤ 0,4 мкм (при 40 %), принимаем <strong>Ra 0,4</strong>.
              </li>
              <li>
                Для <strong>Ø45f9</strong> (интервал св. 18 до 50 мм, IT9) рекомендуемое значение Ra ≤ 3,2 мкм, с учётом работы манжетного уплотнения принимаем <strong>Ra 0,8</strong>.
              </li>
              <li>
                Для мест <strong>Ø50k6</strong> (ступени 3 и 7, интервал св. 18 до 50 мм, IT6) рекомендуемое значение Ra ≤ 1,6 мкм (100 %) и Ra ≤ 0,8 мкм (60 %), принимаем <strong>Ra 0,8</strong>.
              </li>
              <li>
                Для <strong>Ø55h9</strong> (ступени 4 и 8, интервал св. 50 до 120 мм, IT9) рекомендуемое значение Ra ≤ 6,3 мкм (60 %) и Ra ≤ 3,2 мкм (40 %), принимаем <strong>Ra 2,5</strong>.
              </li>
              <li>
                Для <strong>Ø70p6</strong> (ступень 5, интервал св. 50 до 120 мм, IT6) рекомендуемое значение Ra ≤ 0,8 мкм (60 %), принимаем <strong>Ra 0,8</strong>.
              </li>
              <li>
                Для <strong>Ø75</strong> (ступень 6, упорный буртик) принимаем <strong>Ra 2,5</strong>.
              </li>
              <li>
                Торцевые поверхности — упорные буртики: рекомендуемое Ra ≤ 3,2 мкм, принимаем <strong>Ra 2,5</strong>.
              </li>
              <li>
                Торцевые поверхности — концевые (оба торца вала): Rz ≥ 6,3…12,5 мкм, принимаем <strong>Rz 12,5</strong>.
              </li>
              <li>
                Боковые поверхности шпоночных пазов — принимаем <strong>Ra 3,2</strong>; неуказанные поверхности (фаски 1,6×45°, дно пазов) — <strong>Ra 6,3</strong> (указано в правом верхнем углу чертежа).
              </li>
            </ul>

            <p className="text-sm pt-2">
              Таблица 1 — Назначенные параметры шероховатости поверхностей вала (Вариант 14)
            </p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-black text-xs">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="border border-black p-1.5 text-center">№</th>
                    <th className="border border-black p-1.5 text-left">Поверхность / размер</th>
                    <th className="border border-black p-1.5 text-center">Длина, мм</th>
                    <th className="border border-black p-1.5 text-left">Квалитет (интервал)</th>
                    <th className="border border-black p-1.5 text-left">По таблице 20</th>
                    <th className="border border-black p-1.5 text-center">Принято</th>
                  </tr>
                </thead>
                <tbody>
                  {TASK4_V14_STEPS.map((s) => (
                    <tr key={s.step}>
                      <td className="border border-black p-1.5 text-center font-mono">{s.step}</td>
                      <td className="border border-black p-1.5">
                        <strong>{s.dimensionLabel}</strong> — {s.purpose}
                      </td>
                      <td className="border border-black p-1.5 text-center font-mono">{s.lengthMm}</td>
                      <td className="border border-black p-1.5">
                        {s.itGrade} ({s.sizeInterval})
                      </td>
                      <td className="border border-black p-1.5">{s.recommendedRa}</td>
                      <td className="border border-black p-1.5 text-center font-bold">{s.assignedRoughness}</td>
                    </tr>
                  ))}
                  {TASK4_V14_END_FACES.map((ef, i) => (
                    <tr key={`ef-${i}`}>
                      <td className="border border-black p-1.5 text-center font-mono">Т{i + 1}</td>
                      <td className="border border-black p-1.5" colSpan={3}>
                        {ef.surface}
                      </td>
                      <td className="border border-black p-1.5">{ef.recommended}</td>
                      <td className="border border-black p-1.5 text-center font-bold">{ef.assigned}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Пункт 2: Отклонения формы и расположения */}
          <section className="space-y-2.5 pt-2">
            <h3 className="font-bold">
              2. Назначаем нормы отклонений формы и расположения в соответствии с таблицами 24, 25 и 26
            </h3>
            <p className="indent-8 text-justify">
              Базами принимаем опорные шейки под подшипники качения Ø50k6: левую шейку (ступень 3) — <strong>база Б</strong>, правую шейку (ступень 7) — <strong>база Г</strong>; общая ось опор — <strong>БГ</strong>.
            </p>
            <ul className="space-y-1.5 pl-4">
              {TASK4_V14_GEOM_TOLERANCES.map((g) => (
                <li key={g.id}>
                  <strong>{g.targetSurface}</strong>: {g.toleranceName.toLowerCase()} ({g.standardTable}, интервал {g.sizeInterval} мм, {g.accuracyGrade}) —{' '}
                  <strong>
                    {g.symbol} Td = {g.toleranceMm} мм
                  </strong>
                  {g.datumRef ? ` относительно общей оси ${g.datumRef}` : ''}.
                </li>
              ))}
            </ul>

            <p className="text-sm pt-2">
              Таблица 2 — Нормы отклонений формы и расположения (Вариант 14)
            </p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-black text-xs">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="border border-black p-1.5 text-left">Поверхность</th>
                    <th className="border border-black p-1.5 text-left">Вид отклонения</th>
                    <th className="border border-black p-1.5 text-center">Интервал, мм</th>
                    <th className="border border-black p-1.5 text-left">Таблица / степень</th>
                    <th className="border border-black p-1.5 text-center">Td, мм</th>
                    <th className="border border-black p-1.5 text-center">База</th>
                  </tr>
                </thead>
                <tbody>
                  {TASK4_V14_GEOM_TOLERANCES.map((g) => (
                    <tr key={`tbl-${g.id}`}>
                      <td className="border border-black p-1.5">{g.targetSurface}</td>
                      <td className="border border-black p-1.5">
                        {g.symbol} {g.toleranceName}
                      </td>
                      <td className="border border-black p-1.5 text-center">{g.sizeInterval}</td>
                      <td className="border border-black p-1.5">
                        {g.accuracyGrade} ({g.standardTable})
                      </td>
                      <td className="border border-black p-1.5 text-center font-bold font-mono">
                        {g.toleranceMm}
                      </td>
                      <td className="border border-black p-1.5 text-center font-bold">
                        {g.datumRef || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-3 p-3 bg-slate-50 border border-slate-300 text-xs leading-relaxed">
              <strong>Примечание для защиты:</strong> на рисунке 6 методического пособия 8-я ступень подписана как <em>d₄h9</em> (для варианта 14 по таблице 4 это <strong>Ø55h9</strong>), хотя на типовом эскизе эта ступень нарисована тоньше 7-й (<em>d₃k6 = Ø50k6</em>). В выполненном чертеже и расчёте указаны точные значения варианта 14 из таблицы 4.
            </div>
          </section>

          {/* Пункт 3: Рабочий чертёж */}
          <section className="space-y-3 pt-2">
            <h3 className="font-bold">
              3. Наносим обозначения норм шероховатости, формы и расположения на рабочем чертеже (формат А3, М 1:2)
            </h3>
            <div className="border border-slate-300 bg-white p-2 overflow-hidden">
              <Sheet4Task4V14A3 />
            </div>
            <p className="text-center text-sm">
              Рисунок 1 — Рабочий чертёж вала ступенчатого (Вариант 14, формат А3, ГОСТ 2.308-79 / 2.309-73)
            </p>
          </section>
        </article>
      </div>
    </div>
  );
};
