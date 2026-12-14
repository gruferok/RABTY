export interface SpecRow {
  pos: number;
  code: string;
  name: string;
  qty: string;
  dims: string;
  note: string;
}

export const WORKSHOP_SPEC_ROWS: SpecRow[] = [
  { pos: 1, code: 'ФЗ-12', name: 'Фрезерный станок', qty: '1', dims: '1400х800', note: '20кВт' },
  { pos: 2, code: 'ТС-500', name: 'Токарный станок', qty: '1', dims: '2500х1100', note: '28кВт' },
  { pos: 3, code: '', name: 'Плоскошлифовальный станок', qty: '1', dims: '800х600', note: '10кВт' },
  { pos: 4, code: '2227', name: 'Стеллаж секционный', qty: '1', dims: '800х500', note: '' },
  { pos: 5, code: '', name: 'Станок отрезной', qty: '1', dims: '1500х640', note: '2,8кВт' },
  { pos: 6, code: 'Т125', name: 'Пресс-гидравлический', qty: '1', dims: '1400х450', note: '2,8кВт' },
  { pos: 7, code: '2228', name: 'Тиски слесарные', qty: '1', dims: '', note: '' },
  { pos: 8, code: '1Г68', name: 'Тумба инструментальная', qty: '1', dims: '1350х800', note: '' },
  { pos: 9, code: '', name: 'Стол для оборудования', qty: '1', dims: '1200х900', note: '' },
  { pos: 10, code: '', name: 'Стол', qty: '1', dims: '1200х600', note: '' },
  { pos: 11, code: '', name: 'Ящик с песком', qty: '1', dims: '800х700', note: '' },
  { pos: 12, code: '', name: 'Ларь для отходов', qty: '1', dims: '1000х900', note: '' },
  { pos: 13, code: '', name: 'Шкаф для заготовления материалов', qty: '1', dims: '800х650', note: '' },
  { pos: 14, code: '', name: 'Сварочный полуавтомат', qty: '2', dims: '', note: '3кВт' },
  { pos: 15, code: '', name: 'Верстак для электрика', qty: '', dims: '', note: '' },
  { pos: 16, code: '', name: 'Шкаф для зарядки аккумуляторов', qty: '1', dims: '2020х810', note: '' },
  { pos: 17, code: '', name: 'Ванна для слива или пригот. электролита', qty: '1', dims: '650х300', note: '' },
  { pos: 18, code: '', name: 'Ванна для промывки для деталей аккумул.', qty: '1', dims: '1240х550', note: '' },
  { pos: 19, code: '', name: 'Стенд для промывки и разрядки аккумул.', qty: '1', dims: '1010х340', note: '' },
  { pos: 20, code: '', name: 'Станок для намотки якорей', qty: '1', dims: '760х210', note: '' },
  { pos: 21, code: '', name: 'Прибор для проверки якорей', qty: '1', dims: '250х270', note: '' },
  { pos: 22, code: '', name: 'Балансировочный станок', qty: '1', dims: '850х500', note: '10кВт' },
  { pos: 23, code: '', name: 'Компрессорная установка', qty: '1', dims: '1150х490', note: '30кВт' },
  { pos: 24, code: '', name: 'Оборудование для шиномонтажа', qty: '1', dims: '970х920', note: '' },
  { pos: 25, code: '', name: 'Ящик для шиномонтажника', qty: '1', dims: '1100х550', note: '' },
  { pos: 26, code: '', name: 'Стеллаж полочный', qty: '1', dims: '1050х500', note: '' },
  { pos: 27, code: '', name: 'Верстак слесарный', qty: '1', dims: '1200х800', note: '' },
  { pos: 28, code: '', name: 'Пресс-гидравлический', qty: '1', dims: '1050х650', note: '2,8кВт' },
  { pos: 29, code: '', name: 'Стол монтажный', qty: '1', dims: '1100х950', note: '' },
  { pos: 30, code: '', name: 'Инструментальный шкаф', qty: '1', dims: '1400х700', note: '' },
  { pos: 31, code: '', name: 'Стол конторский', qty: '1', dims: '1200х800', note: '' },
  { pos: 32, code: '', name: 'Гайковерт пневматический', qty: '1', dims: '1000х800', note: '' },
  { pos: 33, code: '', name: 'Ящик для отходов', qty: '1', dims: '500х500', note: '' },
  { pos: 34, code: '', name: 'Прибор для диагностирования поршн. группы', qty: '1', dims: '240х275', note: '2кВт' },
  { pos: 35, code: '', name: 'Установка для промывки системы смазки', qty: '1', dims: '700х550', note: '' },
  { pos: 36, code: '', name: 'Комплект диагностирование', qty: '1', dims: '1200х400', note: '' },
  { pos: 37, code: '', name: 'Емкость для хранения смазки', qty: '1', dims: '500х500', note: '' },
  { pos: 38, code: '', name: 'Бак для сбора отработанного масла', qty: '1', dims: '700х800', note: '' },
  { pos: 39, code: '', name: 'Комплект оснастки мастера-наладчика', qty: '1', dims: '1000х700', note: '' },
  { pos: 40, code: '', name: 'Прибор для проверки систем зажигания', qty: '1', dims: '220х170', note: '' },
];

export interface EquipmentPlacement {
  id: string;
  label: string;
  /** Center X in meters (0..42) */
  x: number;
  /** Center Y in meters (0..24) */
  y: number;
  /** Width in meters */
  w: number;
  /** Height in meters */
  h: number;
  /** Optional leader line shelf point [x, y] in meters */
  leader?: {
    anchorX?: number;
    anchorY?: number;
    shelfX: number;
    shelfY: number;
    align?: 'left' | 'right';
    extraAnchor?: { x: number; y: number };
  };
  /** Tiny dot item like #7 */
  isDot?: boolean;
}

// All equipment boxes placed in real-world meters (42m x 24m), scaled 1:100 -> 1m = 10mm on A1
export const WORKSHOP_EQUIPMENT: EquipmentPlacement[] = [
  // Top Bay (Зона диагностики + right side)
  { id: 'eq-30-diag', label: '30', x: 9.2, y: 1.3, w: 1.35, h: 0.85 },
  {
    id: 'eq-34',
    label: '34',
    x: 14.4,
    y: 0.95,
    w: 0.35,
    h: 0.35,
    leader: { shelfX: 12.8, shelfY: 1.85, align: 'left' },
  },
  { id: 'eq-40', label: '40', x: 15.6, y: 0.9, w: 0.35, h: 0.35, leader: { shelfX: 16.4, shelfY: 1.0, align: 'right' } },
  { id: 'eq-26-diag', label: '26', x: 20.8, y: 0.8, w: 1.15, h: 0.55 },
  {
    id: 'eq-36',
    label: '36',
    x: 21.0,
    y: 1.85,
    w: 1.25,
    h: 0.48,
    leader: { anchorX: 21.3, anchorY: 1.9, shelfX: 22.3, shelfY: 2.25, align: 'right' },
  },
  { id: 'eq-39', label: '39', x: 24.4, y: 1.55, w: 1.05, h: 0.78 },
  { id: 'eq-30-top2', label: '30', x: 28.0, y: 1.15, w: 1.25, h: 0.82 },
  {
    id: 'eq-33-top',
    label: '33',
    x: 30.8,
    y: 2.05,
    w: 0.55,
    h: 0.55,
    leader: { shelfX: 31.8, shelfY: 3.15, align: 'right' },
  },
  { id: 'eq-32-ucorr', label: '32', x: 22.7, y: 5.75, w: 0.95, h: 0.88 },

  // Room 1 (Far left, Tire & Balancing: x=0..4.8)
  {
    id: 'eq-22',
    label: '22',
    x: 0.9,
    y: 9.7,
    w: 0.55,
    h: 1.05,
    leader: { shelfX: 1.7, shelfY: 10.9, align: 'right' },
  },
  { id: 'eq-23', label: '23', x: 1.2, y: 12.1, w: 0.95, h: 0.62 },
  { id: 'eq-24', label: '24', x: 1.2, y: 13.7, w: 1.05, h: 0.9 },
  { id: 'eq-25', label: '25', x: 1.2, y: 15.5, w: 1.15, h: 0.65 },

  // Room 2 (Battery & Electrical: x=4.8..11.2)
  { id: 'eq-16', label: '16', x: 6.3, y: 10.6, w: 0.95, h: 2.0 },
  {
    id: 'eq-17',
    label: '17',
    x: 6.0,
    y: 12.6,
    w: 0.38,
    h: 0.72,
    leader: { shelfX: 7.0, shelfY: 12.5, align: 'right' },
  },
  { id: 'eq-18', label: '18', x: 6.2, y: 14.3, w: 0.68, h: 1.2 },
  {
    id: 'eq-19',
    label: '19',
    x: 6.25,
    y: 15.9,
    w: 0.42,
    h: 1.0,
    leader: { shelfX: 7.2, shelfY: 15.1, align: 'right' },
  },
  {
    id: 'eq-20',
    label: '20',
    x: 10.4,
    y: 11.1,
    w: 0.35,
    h: 0.85,
    leader: { shelfX: 9.2, shelfY: 9.9, align: 'left' },
  },
  {
    id: 'eq-21',
    label: '21',
    x: 10.5,
    y: 12.5,
    w: 0.38,
    h: 0.38,
    leader: { shelfX: 9.5, shelfY: 13.7, align: 'left' },
  },

  // Room 3 (Machine Shop: x=11.2..20.2)
  { id: 'eq-11', label: '11', x: 11.9, y: 9.3, w: 0.9, h: 0.75 },
  { id: 'eq-12', label: '12', x: 11.9, y: 10.6, w: 0.95, h: 0.9 },
  { id: 'eq-4', label: '4', x: 11.8, y: 13.6, w: 0.65, h: 1.35 },
  { id: 'eq-1', label: '1', x: 13.8, y: 10.5, w: 1.45, h: 0.85 },
  { id: 'eq-2', label: '2', x: 14.4, y: 12.5, w: 2.5, h: 1.15 },
  { id: 'eq-3', label: '3', x: 13.4, y: 14.4, w: 0.9, h: 0.7 },
  { id: 'eq-5', label: '5', x: 13.8, y: 15.7, w: 1.5, h: 0.7 },
  { id: 'eq-13', label: '13', x: 16.2, y: 9.2, w: 0.82, h: 0.68 },
  { id: 'eq-8', label: '8', x: 18.2, y: 9.45, w: 1.35, h: 0.82 },
  {
    id: 'eq-7',
    label: '7',
    x: 16.6,
    y: 10.6,
    w: 0.2,
    h: 0.2,
    isDot: true,
    leader: { shelfX: 17.1, shelfY: 11.4, align: 'right' },
  },
  { id: 'eq-9', label: '9', x: 18.6, y: 11.2, w: 1.1, h: 0.9 },
  {
    id: 'eq-6',
    label: '6',
    x: 17.9,
    y: 13.6,
    w: 0.52,
    h: 1.4,
    leader: { shelfX: 18.4, shelfY: 12.2, align: 'right' },
  },
  { id: 'eq-10', label: '10', x: 18.8, y: 15.6, w: 1.05, h: 0.8 },

  // Open Right Workshop Area (x=28.4..42.0)
  { id: 'eq-28', label: '28', x: 30.8, y: 11.2, w: 0.9, h: 0.7 },
  { id: 'eq-38-a', label: '38', x: 30.8, y: 12.9, w: 0.75, h: 0.75 },
  { id: 'eq-38-b', label: '38', x: 30.8, y: 14.2, w: 0.75, h: 0.75 },
  {
    id: 'eq-14-a',
    label: '14',
    x: 29.8,
    y: 15.8,
    w: 0.5,
    h: 0.5,
    leader: { shelfX: 30.9, shelfY: 16.5, align: 'right' },
  },
  { id: 'eq-29-a', label: '29', x: 34.3, y: 11.25, w: 1.0, h: 0.9 },
  { id: 'eq-29-b', label: '29', x: 34.3, y: 13.55, w: 1.0, h: 0.9 },
  {
    id: 'eq-14-b',
    label: '14',
    x: 37.1,
    y: 9.9,
    w: 0.5,
    h: 0.5,
    leader: { shelfX: 38.1, shelfY: 11.8, align: 'right' },
  },
  { id: 'eq-31', label: '31', x: 40.9, y: 9.5, w: 0.8, h: 1.05 },
  { id: 'eq-30-ra', label: '30', x: 41.05, y: 11.4, w: 0.7, h: 1.25 },
  { id: 'eq-30-rb', label: '30', x: 41.1, y: 13.4, w: 0.7, h: 1.25 },
  {
    id: 'eq-37',
    label: '37',
    x: 39.9,
    y: 14.2,
    w: 0.5,
    h: 0.5,
    leader: {
      shelfX: 38.2,
      shelfY: 14.9,
      align: 'left',
      extraAnchor: { x: 39.9, y: 15.6 },
    },
  },
  { id: 'eq-37-b', label: '', x: 39.9, y: 15.6, w: 0.5, h: 0.5 },

  // Lower Corridor items
  { id: 'eq-32-lcorr', label: '32', x: 11.0, y: 18.4, w: 0.9, h: 0.88 },
  { id: 'eq-27-lcorr', label: '27', x: 32.8, y: 17.8, w: 1.15, h: 0.78 },

  // Bottom Bay Left (Зона текущего ремонта)
  {
    id: 'eq-33-bl',
    label: '33',
    x: 2.3,
    y: 22.1,
    w: 0.55,
    h: 0.55,
    leader: { shelfX: 1.3, shelfY: 20.9, align: 'left' },
  },
  { id: 'eq-26-tr', label: '26', x: 4.9, y: 23.25, w: 0.9, h: 0.52 },
  { id: 'eq-27-tr1', label: '27', x: 6.9, y: 23.15, w: 1.05, h: 0.72 },
  { id: 'eq-27-tr2', label: '27', x: 12.8, y: 23.0, w: 1.0, h: 0.72 },
  { id: 'eq-35-tr', label: '35', x: 14.0, y: 22.95, w: 0.62, h: 0.52 },
  { id: 'eq-30-tr', label: '30', x: 15.3, y: 22.85, w: 1.1, h: 0.72 },

  // Bottom Bay Right (Зона технического обслуживания)
  {
    id: 'eq-33-br',
    label: '33',
    x: 20.8,
    y: 21.3,
    w: 0.5,
    h: 0.5,
    leader: { shelfX: 19.6, shelfY: 20.4, align: 'left' },
  },
  { id: 'eq-35-to', label: '35', x: 25.5, y: 22.9, w: 0.62, h: 0.52 },
  { id: 'eq-27-to1', label: '27', x: 28.0, y: 23.0, w: 1.0, h: 0.72 },
  { id: 'eq-26-to', label: '26', x: 31.1, y: 23.05, w: 0.9, h: 0.52 },
  { id: 'eq-30-to', label: '30', x: 34.4, y: 22.95, w: 1.1, h: 0.72 },
  { id: 'eq-27-to2', label: '27', x: 36.9, y: 22.95, w: 1.0, h: 0.72 },
  { id: 'eq-32-to', label: '32', x: 39.1, y: 22.85, w: 0.88, h: 0.82 },
];
