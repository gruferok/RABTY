import React from 'react';
import {
  GOST_FONT,
  computeHorizontalScale,
  getEmFontSize,
} from '../drawings/gostConfig';

export interface GostTextProps {
  x: number;
  y: number;
  children: React.ReactNode;
  /** Номинальная высота прописной буквы по ГОСТ 2.304-81 (мм) */
  size?: number;
  /** Максимально допустимая ширина надписи (мм) для предотвращения выхода за границы ячейки */
  maxWidth?: number;
  /** Горизонтальный коэффициент сжатия (по умолчанию из GOST_FONT.defaultScaleX) */
  scaleX?: number;
  anchor?: 'start' | 'middle' | 'end';
  baseline?: 'auto' | 'central' | 'middle' | 'hanging';
  rotate?: number;
  slant?: number;
  fill?: string;
  letterSpacing?: number;
  className?: string;
}

function normalizeGostString(value: string): string {
  return value.replace(/[Øø]/g, '⌀').replace(/×/g, 'x');
}

function normalizeGostChildren(node: React.ReactNode): React.ReactNode {
  if (typeof node === 'string') return normalizeGostString(node);
  if (Array.isArray(node)) return node.map((child) => normalizeGostChildren(child));
  if (React.isValidElement<{ children?: React.ReactNode }>(node) && node.props.children !== undefined) {
    return React.cloneElement(node, undefined, normalizeGostChildren(node.props.children));
  }
  return node;
}

function extractPlainText(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return normalizeGostString(String(node));
  }
  if (Array.isArray(node)) {
    return node.map(extractPlainText).join('');
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node) && node.props.children !== undefined) {
    return extractPlainText(node.props.children);
  }
  return '';
}

/**
 * Renders GOST 2.304-81 Type B text using local gost_B_italic.ttf calibrated to exact
 * GOST uppercase letter height (h, mm) and condensed width matching KOMPAS-3D prints.
 */
export const GostText: React.FC<GostTextProps> = ({
  x,
  y,
  children,
  size = 3.5,
  maxWidth,
  scaleX = GOST_FONT.defaultScaleX,
  anchor = 'middle',
  baseline = 'central',
  rotate = 0,
  slant = GOST_FONT.slantDeg,
  fill = '#000000',
  letterSpacing,
  className,
}) => {
  const normalizedChildren = normalizeGostChildren(children);
  const plainText = extractPlainText(normalizedChildren);
  const emSize = getEmFontSize(size);
  const effectiveScaleX = computeHorizontalScale(plainText, size, maxWidth, scaleX);

  // Use explicit alphabetic baseline offset instead of dominantBaseline="central"
  // because svg2pdf.js ignores dominantBaseline and renders alphabetic baseline at y.
  const baselineOffsetY =
    baseline === 'central' || baseline === 'middle'
      ? Number((size * 0.46).toFixed(3))
      : baseline === 'hanging'
        ? Number(size.toFixed(3))
        : 0;

  const transforms: string[] = [`translate(${x}, ${y})`];
  if (rotate !== 0) {
    transforms.push(`rotate(${rotate})`);
  }
  if (baselineOffsetY !== 0) {
    transforms.push(`translate(0, ${baselineOffsetY})`);
  }
  if (slant !== 0) {
    transforms.push(`skewX(${slant})`);
  }
  if (effectiveScaleX !== 1) {
    transforms.push(`scale(${effectiveScaleX}, 1)`);
  }

  return (
    <text
      x={0}
      y={0}
      transform={transforms.join(' ')}
      fontFamily="GOSTTypeB"
      fontSize={emSize}
      fontWeight={400}
      textAnchor={anchor}
      fill={fill}
      letterSpacing={letterSpacing}
      className={className}
    >
      {normalizedChildren}
    </text>
  );
};
