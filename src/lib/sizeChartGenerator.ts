export type Unit = 'in' | 'cm';
export type OutputUnitMode = 'dual' | 'in' | 'cm';
export type StylePreset = 'minimal' | 'dark-header' | 'unstyled';

export interface SizeChartPreset {
  id: string;
  label: string;
  title: string;
  note: string;
  sourceUnit: Unit;
  headers: string[];
  rows: string[][];
}

export interface SizeChartState {
  title: string;
  note: string;
  sourceUnit: Unit;
  outputUnitMode: OutputUnitMode;
  stylePreset: StylePreset;
  headers: string[];
  rows: string[][];
}

const CM_PER_INCH = 2.54;

export const SIZE_CHART_PRESETS: SizeChartPreset[] = [
  {
    id: 'tshirt',
    label: 'T-Shirt',
    title: 'Size Chart — Unisex T-Shirt',
    note: 'Measurements are garment flat/body approximations. If between sizes, size up for a relaxed fit.',
    sourceUnit: 'in',
    headers: ['Size', 'Chest', 'Length', 'Shoulder'],
    rows: [
      ['XS', '34-36', '26.5', '16.5'],
      ['S', '36-38', '27.5', '17.5'],
      ['M', '39-41', '28.5', '18.5'],
      ['L', '42-44', '29.5', '19.5'],
      ['XL', '45-48', '30.5', '20.5'],
      ['2XL', '49-52', '31.5', '21.5'],
    ],
  },
  {
    id: 'hoodie',
    label: 'Hoodie',
    title: 'Size Chart — Heavyweight Hoodie',
    note: 'Relaxed fit. Measure across the chest 1 in (2.5 cm) below the armhole.',
    sourceUnit: 'in',
    headers: ['Size', 'Chest', 'Body Length', 'Sleeve'],
    rows: [
      ['S', '44', '27', '24'],
      ['M', '46', '28', '24.5'],
      ['L', '49', '29', '25'],
      ['XL', '52', '30', '25.5'],
      ['2XL', '55', '31', '26'],
    ],
  },
  {
    id: 'jeans',
    label: 'Jeans',
    title: 'Size Chart — Straight Fit Jeans',
    note: 'Measure your natural waist where you normally wear your jeans.',
    sourceUnit: 'in',
    headers: ['Size', 'Waist', 'Hips', 'Inseam'],
    rows: [
      ['28', '28-29', '36-37', '30'],
      ['30', '30-31', '38-39', '30'],
      ['32', '32-33', '40-41', '31'],
      ['34', '34-35', '42-43', '31'],
      ['36', '36-37', '44-45', '32'],
      ['38', '38-39', '46-47', '32'],
    ],
  },
  {
    id: 'dress',
    label: 'Dress',
    title: 'Size Chart — Women’s Dress',
    note: 'For the best fit, compare bust, waist, and hip measurements against your body.',
    sourceUnit: 'cm',
    headers: ['Size', 'Bust', 'Waist', 'Hips', 'Length'],
    rows: [
      ['XS', '80-84', '62-66', '88-92', '106'],
      ['S', '85-89', '67-71', '93-97', '108'],
      ['M', '90-95', '72-77', '98-103', '110'],
      ['L', '96-102', '78-84', '104-110', '112'],
      ['XL', '103-109', '85-91', '111-117', '114'],
    ],
  },
  {
    id: 'shoes',
    label: 'Shoes',
    title: 'Size Chart — Unisex Sneakers',
    note: 'Measure heel-to-toe foot length while standing. Size up half a size for wide feet.',
    sourceUnit: 'cm',
    headers: ['US', 'UK', 'EU', 'Foot Length'],
    rows: [
      ['6', '5', '38.5', '24'],
      ['7', '6', '40', '25'],
      ['8', '7', '41', '26'],
      ['9', '8', '42.5', '27'],
      ['10', '9', '44', '28'],
      ['11', '10', '45', '29'],
    ],
  },
];

export function formatNumber(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function convertValue(num: number, from: Unit, to: Unit): string {
  if (from === to) return formatNumber(num);
  return formatNumber(from === 'in' ? num * CM_PER_INCH : num / CM_PER_INCH);
}

const UNIT_TOKEN_SRC = '(?:in(?:ch(?:es)?)?|["″“”]|cm)';
const SINGLE_NUMBER_RE = new RegExp(`^(\\d+(?:\\.\\d+)?)\\s*(${UNIT_TOKEN_SRC})?$`, 'i');
const RANGE_RE = new RegExp(
  `^(\\d+(?:\\.\\d+)?)\\s*(${UNIT_TOKEN_SRC})?\\s*[-–—]\\s*(\\d+(?:\\.\\d+)?)\\s*(${UNIT_TOKEN_SRC})?$`,
  'i',
);
const HEADER_UNIT_SUFFIX_RE =
  /\s*\((?:in|cm|inch|inches|in\s*\/\s*cm|cm\s*\/\s*in)\)\s*$/i;

function normalizeUnitToken(token?: string): Unit | null {
  if (!token) return null;
  const cleaned = token.trim().toLowerCase();
  if (cleaned === 'cm') return 'cm';
  if (cleaned === 'in' || cleaned === 'inch' || cleaned === 'inches' || /^["″“”]$/.test(cleaned)) {
    return 'in';
  }
  return null;
}

interface ParsedMeasurement {
  kind: 'single' | 'range';
  start: number;
  end?: number;
  explicitUnit: Unit | null;
}

function parseMeasurement(raw: string): ParsedMeasurement | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const rangeMatch = RANGE_RE.exec(trimmed);
  if (rangeMatch) {
    const unit1 = normalizeUnitToken(rangeMatch[2]);
    const unit2 = normalizeUnitToken(rangeMatch[4]);
    return {
      kind: 'range',
      start: Number(rangeMatch[1]),
      end: Number(rangeMatch[3]),
      explicitUnit: unit1 ?? unit2,
    };
  }

  const singleMatch = SINGLE_NUMBER_RE.exec(trimmed);
  if (singleMatch) {
    return {
      kind: 'single',
      start: Number(singleMatch[1]),
      explicitUnit: normalizeUnitToken(singleMatch[2]),
    };
  }

  return null;
}

function formatParsedNumeric(parsed: ParsedMeasurement, from: Unit, to: Unit): string {
  const effectiveFrom = parsed.explicitUnit ?? from;
  if (parsed.kind === 'range' && parsed.end !== undefined) {
    return `${convertValue(parsed.start, effectiveFrom, to)}–${convertValue(parsed.end, effectiveFrom, to)}`;
  }
  return convertValue(parsed.start, effectiveFrom, to);
}

export function isConvertibleMeasurement(raw: string): boolean {
  return parseMeasurement(raw) !== null;
}

export function convertMeasurementCell(raw: string, from: Unit, to: Unit): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  const parsed = parseMeasurement(trimmed);
  if (!parsed) return trimmed;

  return `${formatParsedNumeric(parsed, from, to)} ${to}`;
}

export function formatDualCell(raw: string, sourceUnit: Unit): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  const parsed = parseMeasurement(trimmed);
  if (!parsed) return trimmed;

  const targetUnit: Unit = sourceUnit === 'in' ? 'cm' : 'in';
  const primary = formatParsedNumeric(parsed, sourceUnit, sourceUnit);
  const secondary = formatParsedNumeric(parsed, sourceUnit, targetUnit);
  return `${primary} ${sourceUnit} (${secondary} ${targetUnit})`;
}

export function cleanHeaderLabel(header: string): string {
  return header.trim().replace(HEADER_UNIT_SUFFIX_RE, '').trim();
}

function detectNonMeasurementColumn(header: string): boolean {
  const base = cleanHeaderLabel(header);
  return /^(size|us|uk|eu|jp|cn|au|tag|label)$/i.test(base);
}

function formatCellCompact(
  raw: string,
  colIndex: number,
  sourceUnit: Unit,
  mode: OutputUnitMode,
  isNonMeasurementColumn: boolean,
): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (colIndex === 0 || isNonMeasurementColumn) return trimmed;

  const parsed = parseMeasurement(trimmed);
  if (!parsed) return trimmed;

  if (mode === 'dual') {
    const targetUnit: Unit = sourceUnit === 'in' ? 'cm' : 'in';
    const primary = formatParsedNumeric(parsed, sourceUnit, sourceUnit);
    const secondary = formatParsedNumeric(parsed, sourceUnit, targetUnit);
    return `${primary} / ${secondary}`;
  }

  return formatParsedNumeric(parsed, sourceUnit, mode);
}

export function buildOutputTable(state: SizeChartState): {
  headers: string[];
  rows: string[][];
} {
  const { sourceUnit, outputUnitMode, headers, rows } = state;
  const secondaryUnit: Unit = sourceUnit === 'in' ? 'cm' : 'in';
  const unitSuffix =
    outputUnitMode === 'dual'
      ? ` (${sourceUnit} / ${secondaryUnit})`
      : ` (${outputUnitMode})`;

  const formattedHeaders = headers.map((header, colIdx) => {
    const skipUnit = colIdx === 0 || detectNonMeasurementColumn(header);
    if (skipUnit) return header.trim();
    const base = cleanHeaderLabel(header);
    return base ? `${base}${unitSuffix}` : unitSuffix.trim();
  });

  const formattedRows = rows.map((row) =>
    headers.map((header, colIdx) => {
      const skipUnit = detectNonMeasurementColumn(header);
      return formatCellCompact(
        row[colIdx] ?? '',
        colIdx,
        sourceUnit,
        outputUnitMode,
        skipUnit,
      );
    }),
  );

  return {
    headers: formattedHeaders,
    rows: formattedRows,
  };
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generateShopifyHtml(state: SizeChartState): string {
  const { title, note, stylePreset } = state;
  const isUnstyled = stylePreset === 'unstyled';
  const isDarkHeader = stylePreset === 'dark-header';
  const output = buildOutputTable(state);

  const lines: string[] = [];

  if (isUnstyled) {
    lines.push('<div class="size-chart-wrapper">');
    if (title.trim()) {
      lines.push(`  <h3>${escapeHtml(title.trim())}</h3>`);
    }
    lines.push('  <table>');
    lines.push('    <thead>');
    lines.push('      <tr>');
    output.headers.forEach((label) => {
      lines.push(`        <th scope="col">${escapeHtml(label)}</th>`);
    });
    lines.push('      </tr>');
    lines.push('    </thead>');
    lines.push('    <tbody>');
    output.rows.forEach((row) => {
      lines.push('      <tr>');
      row.forEach((value) => {
        lines.push(`        <td>${escapeHtml(value)}</td>`);
      });
      lines.push('      </tr>');
    });
    lines.push('    </tbody>');
    lines.push('  </table>');
    if (note.trim()) {
      lines.push(`  <p>${escapeHtml(note.trim())}</p>`);
    }
    lines.push('</div>');
    return lines.join('\n');
  }

  const headerBg = isDarkHeader ? '#0F172A' : '#F8FAFC';
  const headerText = isDarkHeader ? '#FFFFFF' : '#0F172A';
  const headerBorder = isDarkHeader ? '#0F172A' : '#E2E8F0';
  const rowAltBg = '#FAFAFA';

  lines.push('<div style="margin:16px 0;font-family:inherit;color:#0F172A;">');
  if (title.trim()) {
    lines.push(
      `  <h3 style="margin:0 0 10px;font-size:16px;font-weight:600;line-height:1.4;color:#0F172A;">${escapeHtml(title.trim())}</h3>`,
    );
  }
  lines.push('  <div style="overflow-x:auto;-webkit-overflow-scrolling:touch;">');
  lines.push(
    '    <table style="width:100%;border-collapse:collapse;border:1px solid #E2E8F0;font-size:14px;line-height:1.5;min-width:420px;background:#FFFFFF;">',
  );
  lines.push('      <thead>');
  lines.push(`        <tr style="background:${headerBg};color:${headerText};">`);
  output.headers.forEach((label, colIdx) => {
    const align = colIdx === 0 ? 'left' : 'center';
    lines.push(
      `          <th scope="col" style="padding:10px 12px;text-align:${align};font-weight:600;border-bottom:1px solid ${headerBorder};white-space:nowrap;">${escapeHtml(label)}</th>`,
    );
  });
  lines.push('        </tr>');
  lines.push('      </thead>');
  lines.push('      <tbody>');
  output.rows.forEach((row, rowIdx) => {
    const bgStyle = rowIdx % 2 === 1 ? `background:${rowAltBg};` : '';
    const isLast = rowIdx === output.rows.length - 1;
    const borderBottom = isLast ? 'none' : '1px solid #E2E8F0';
    lines.push(`        <tr style="${bgStyle}">`);
    row.forEach((value, colIdx) => {
      const align = colIdx === 0 ? 'left' : 'center';
      const weight = colIdx === 0 ? 'font-weight:600;color:#0F172A;' : 'color:#334155;';
      lines.push(
        `          <td style="padding:10px 12px;text-align:${align};${weight}border-bottom:${borderBottom};white-space:nowrap;">${escapeHtml(value)}</td>`,
      );
    });
    lines.push('        </tr>');
  });
  lines.push('      </tbody>');
  lines.push('    </table>');
  lines.push('  </div>');
  if (note.trim()) {
    lines.push(
      `  <p style="margin:8px 0 0;font-size:12px;line-height:1.5;color:#64748B;">${escapeHtml(note.trim())}</p>`,
    );
  }
  lines.push('</div>');

  return lines.join('\n');
}

function splitDelimitedLine(line: string, delimiter: ',' | ';'): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseDelimitedTable(
  text: string,
): { headers: string[]; rows: string[][] } | null {
  const rawLines = text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.replace(/^\s+|\s+$/g, ''))
    .filter((line) => line.length > 0);

  if (rawLines.length < 2) return null;

  const first = rawLines[0];
  let parsed: string[][];
  if (first.includes('\t')) {
    parsed = rawLines.map((line) => line.split('\t').map((cell) => cell.trim()));
  } else if (first.includes(',')) {
    parsed = rawLines.map((line) => splitDelimitedLine(line, ','));
  } else if (first.includes(';')) {
    parsed = rawLines.map((line) => splitDelimitedLine(line, ';'));
  } else {
    return null;
  }

  let maxCols = Math.max(...parsed.map((row) => row.length));
  while (maxCols > 0) {
    const isTrailingColEmpty = parsed.every((row) => (row[maxCols - 1] ?? '').trim() === '');
    if (!isTrailingColEmpty) break;
    maxCols -= 1;
  }
  if (maxCols < 2) return null;

  const normalize = (row: string[]) =>
    Array.from({ length: maxCols }, (_, idx) => row[idx] ?? '');

  return {
    headers: normalize(parsed[0]),
    rows: parsed.slice(1).map(normalize),
  };
}

function escapeCsvCell(cell: string): string {
  if (/[",\n\r]/.test(cell)) {
    return `"${cell.replace(/"/g, '""')}"`;
  }
  return cell;
}

export function generateCsv(headers: string[], rows: string[][]): string {
  return [headers, ...rows]
    .map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
    .join('\n');
}
