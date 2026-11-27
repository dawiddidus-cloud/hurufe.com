import React, { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CHAINS, FINISHES, SCRIPTS, type ChainId, type FinishId, type Locale, type ScriptId } from "../config/brand";

interface PendantPreviewProps {
  arabicName: string;
  scriptId: ScriptId;
  finishId: FinishId;
  chainId: ChainId;
  locale?: Locale;
  compact?: boolean;
}

interface Point {
  x: number;
  y: number;
}

interface ChainLink {
  x: number;
  y: number;
  angleDeg: number;
  flat: boolean;
}

interface AnchorLayout {
  scale: number;
  leftX: number;
  leftY: number;
  rightX: number;
  rightY: number;
  estWidthMm: number;
}

function sampleQuadraticCurve(p0: Point, p1: Point, p2: Point, count: number): ChainLink[] {
  const links: ChainLink[] = [];
  for (let i = 1; i < count; i++) {
    const t = i / count;
    const mt = 1 - t;
    const x = mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x;
    const y = mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y;
    const dx = 2 * mt * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
    const dy = 2 * mt * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    links.push({ x, y, angleDeg, flat: i % 2 === 0 });
  }
  return links;
}

/**
 * Finds the exact leftmost and rightmost pixels of the rendered Arabic calligraphy
 * in the upper-middle pendant zone so chain jump rings attach flush to real terminals.
 */
function measureCalligraphyTerminals(
  text: string,
  fontFamily: string,
  baseFontSize: number,
  baselineY: number,
  maxAllowedWidth: number
): AnchorLayout | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 500;
  canvas.height = 400;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, 500, 400);
  ctx.font = `700 ${baseFontSize}px ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.direction = "rtl";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(text, 250, baselineY);

  const img = ctx.getImageData(0, 0, 500, 400);
  const { data, width, height } = img;

  let minX = width;
  let maxX = 0;
  let minY = height;
  let maxY = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 60) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) return null;

  const rawWidth = maxX - minX;
  const scale = rawWidth > maxAllowedWidth ? maxAllowedWidth / rawWidth : 1;

  // Scan the upper-mid horizontal band where jewelry bails naturally solder to letter stems
  const bandTop = Math.max(0, Math.round(minY + (maxY - minY) * 0.24));
  const bandBottom = Math.min(height - 1, Math.round(minY + (maxY - minY) * 0.62));

  let leftEdgeX = width;
  let leftEdgeY = (bandTop + bandBottom) / 2;
  let rightEdgeX = 0;
  let rightEdgeY = (bandTop + bandBottom) / 2;

  for (let y = bandTop; y <= bandBottom; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (data[(y * width + x) * 4 + 3] > 80) {
        if (x < leftEdgeX) {
          leftEdgeX = x;
          leftEdgeY = y;
        }
        if (x > rightEdgeX) {
          rightEdgeX = x;
          rightEdgeY = y;
        }
      }
    }
  }

  if (rightEdgeX <= leftEdgeX) {
    leftEdgeX = minX;
    rightEdgeX = maxX;
  }

  // Transform canvas coordinates by the exact SVG scale centered at (250, baselineY)
  const mapX = (px: number) => 250 + (px - 250) * scale;
  const mapY = (py: number) => baselineY + (py - baselineY) * scale;

  const scaledWidth = rawWidth * scale;
  const estWidthMm = Math.max(14, Math.min(44, Math.round(scaledWidth * 0.145)));

  return {
    scale,
    leftX: Math.max(96, mapX(leftEdgeX)),
    leftY: mapY(leftEdgeY),
    rightX: Math.min(404, mapX(rightEdgeX)),
    rightY: mapY(rightEdgeY),
    estWidthMm,
  };
}

export const PendantPreview: React.FC<PendantPreviewProps> = ({
  arabicName,
  scriptId,
  finishId,
  chainId,
  locale = "en",
  compact = false,
}) => {
  const uid = useId().replace(/:/g, "");
  const textRef = useRef<SVGTextElement>(null);

  const finish = FINISHES.find((f) => f.id === finishId) ?? FINISHES[0];
  const script = SCRIPTS.find((s) => s.id === scriptId) ?? SCRIPTS[0];
  const chain = CHAINS.find((c) => c.id === chainId) ?? CHAINS[1];

  const displayName = arabicName.trim() || "نور";
  const baseFontSize = compact ? 66 : 76;
  const baselineY = compact ? 236 : 212 + (chain.dropPx - 68) * 0.48;
  const maxAllowedWidth = compact ? 185 : 254;

  const [layout, setLayout] = useState<AnchorLayout>(() => {
    const fallbackHalf = Math.max(38, Math.min(115, [...displayName].length * 14));
    return {
      scale: 1,
      leftX: 250 - fallbackHalf,
      leftY: baselineY - 20,
      rightX: 250 + fallbackHalf,
      rightY: baselineY - 20,
      estWidthMm: Math.round(fallbackHalf * 0.28),
    };
  });

  useLayoutEffect(() => {
    let cancelled = false;

    const runMeasure = () => {
      if (cancelled) return;
      const canvasMeasured = measureCalligraphyTerminals(
        displayName,
        script.fontFamily,
        baseFontSize,
        baselineY,
        maxAllowedWidth
      );
      if (canvasMeasured) {
        setLayout(canvasMeasured);
        return;
      }

      const el = textRef.current;
      if (!el) return;
      try {
        const bbox = el.getBBox();
        if (!bbox || bbox.width <= 0) return;
        const scale = bbox.width > maxAllowedWidth ? maxAllowedWidth / bbox.width : 1;
        const halfW = (bbox.width * scale) / 2;
        const midY = baselineY + (bbox.y - baselineY + bbox.height * 0.45) * scale;
        setLayout({
          scale,
          leftX: Math.max(96, 250 - halfW),
          leftY: midY,
          rightX: Math.min(404, 250 + halfW),
          rightY: midY,
          estWidthMm: Math.max(14, Math.min(44, Math.round(halfW * 2 * 0.145))),
        });
      } catch {
        // ignore if unmounted
      }
    };

    runMeasure();
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(runMeasure).catch(() => {});
    }
    return () => {
      cancelled = true;
    };
  }, [displayName, script.fontFamily, baseFontSize, baselineY, maxAllowedWidth]);

  const { leftLinks, rightLinks } = useMemo(() => {
    const ringOffset = compact ? 5.5 : 5;
    const leftStart: Point = { x: 86, y: -10 };
    const leftCtrl: Point = { x: layout.leftX - 38, y: layout.leftY * 0.64 };
    const leftEnd: Point = { x: layout.leftX - ringOffset, y: layout.leftY };

    const rightStart: Point = { x: 414, y: -10 };
    const rightCtrl: Point = { x: layout.rightX + 38, y: layout.rightY * 0.64 };
    const rightEnd: Point = { x: layout.rightX + ringOffset, y: layout.rightY };

    const count = compact ? 22 : 34;
    return {
      leftLinks: sampleQuadraticCurve(leftStart, leftCtrl, leftEnd, count),
      rightLinks: sampleQuadraticCurve(rightStart, rightCtrl, rightEnd, count),
    };
  }, [layout.leftX, layout.leftY, layout.rightX, layout.rightY, compact]);

  const finishLabel = locale === "ar" ? finish.labelAr : finish.labelEn;
  const scriptLabel = locale === "ar" ? script.labelAr : script.labelEn;
  const chainLabel = locale === "ar" ? chain.labelAr : chain.id;

  return (
    <div
      className={
        compact
          ? "w-full"
          : "bg-[#FFFDF9] border border-[#E0D7C9] p-3 shadow-[0_24px_60px_-24px_rgba(30,26,23,0.16)]"
      }
    >
      <div
        className={`relative w-full overflow-hidden select-none ${
          compact ? "aspect-square" : "aspect-[5/4]"
        }`}
        style={{
          background:
            "radial-gradient(64% 58% at 50% 34%, #25201D 0%, #171312 68%, #100D0C 100%)",
        }}
        role="img"
        aria-label={`Jeweler's preview of ${displayName} in ${finish.labelEn}`}
      >
        <svg viewBox="0 0 500 400" className="w-full h-full">
          <defs>
            <linearGradient id={`metal-${uid}`} x1="8%" y1="0%" x2="92%" y2="100%">
              <stop offset="0%" stopColor={finish.svgStops[0]} />
              <stop offset="35%" stopColor={finish.svgStops[1]} />
              <stop offset="72%" stopColor={finish.svgStops[2]} />
              <stop offset="100%" stopColor={finish.svgStops[3]} />
            </linearGradient>

            <filter id={`cast-${uid}`} x="-20%" y="-20%" width="140%" height="150%">
              <feDropShadow
                dx="0"
                dy={compact ? "6" : "9"}
                stdDeviation={compact ? "4" : "6.5"}
                floodColor="#000000"
                floodOpacity="0.58"
              />
            </filter>
          </defs>

          {/* True articulated fine-link diamond-cut cable chain */}
          <g>
            {[...leftLinks, ...rightLinks].map((lk, idx) => (
              <ellipse
                key={idx}
                cx={lk.x}
                cy={lk.y}
                rx={compact ? 3.8 : lk.flat ? 3.6 : 2.3}
                ry={compact ? 1.5 : lk.flat ? 1.45 : 0.9}
                transform={`rotate(${lk.angleDeg} ${lk.x} ${lk.y})`}
                fill="none"
                stroke={`url(#metal-${uid})`}
                strokeWidth={compact ? "1.4" : lk.flat ? "1.15" : "1.65"}
              />
            ))}
          </g>

          {/* Soldered eyelets & jump rings meeting exact pixel terminals */}
          <g filter={`url(#cast-${uid})`}>
            <line
              x1={layout.leftX - 4}
              y1={layout.leftY}
              x2={layout.leftX + 3}
              y2={layout.leftY}
              stroke={`url(#metal-${uid})`}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <line
              x1={layout.rightX - 3}
              y1={layout.rightY}
              x2={layout.rightX + 4}
              y2={layout.rightY}
              stroke={`url(#metal-${uid})`}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle
              cx={layout.leftX - 5}
              cy={layout.leftY}
              r={compact ? "4.6" : "4.2"}
              fill="none"
              stroke={`url(#metal-${uid})`}
              strokeWidth="1.9"
            />
            <circle
              cx={layout.rightX + 5}
              cy={layout.rightY}
              r={compact ? "4.6" : "4.2"}
              fill="none"
              stroke={`url(#metal-${uid})`}
              strokeWidth="1.9"
            />

            {/* Seamless cast Arabic Calligraphy Pendant (no stroke to prevent ligature seam artifacts) */}
            <g
              transform={`translate(250 ${baselineY}) scale(${layout.scale}) translate(-250 ${-baselineY})`}
            >
              <text
                x="250"
                y={baselineY}
                textAnchor="middle"
                direction="rtl"
                lang="ar"
                className="arabic-script"
                transform="translate(0, 1.8)"
                style={{
                  fontFamily: script.fontFamily,
                  fontSize: `${baseFontSize}px`,
                  fontWeight: 700,
                  fill: finish.svgStops[3],
                }}
              >
                {displayName}
              </text>

              <text
                ref={textRef}
                x="250"
                y={baselineY}
                textAnchor="middle"
                direction="rtl"
                lang="ar"
                className="arabic-script"
                style={{
                  fontFamily: script.fontFamily,
                  fontSize: `${baseFontSize}px`,
                  fontWeight: 700,
                  fill: `url(#metal-${uid})`,
                }}
              >
                {displayName}
              </text>
            </g>
          </g>
        </svg>
      </div>

      {/* Crisp museum specification plate inside white mat */}
      {!compact && (
        <div className="pt-3 px-1 pb-0.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#5F574F]">
          <span>
            {finishLabel} · {scriptLabel} · {chainLabel}
          </span>
          <span className="font-mono text-[#85663E] shrink-0">
            ~{layout.estWidthMm} mm
          </span>
        </div>
      )}
    </div>
  );
};
