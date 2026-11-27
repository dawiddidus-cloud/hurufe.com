import React, { useId, useState } from "react";
import { CHAINS, FINISHES, SCRIPTS, type ChainId, type FinishId, type Locale, type ScriptId } from "../config/brand";

interface PendantPreviewProps {
  arabicName: string;
  scriptId: ScriptId;
  finishId: FinishId;
  chainId: ChainId;
  locale?: Locale;
  viewMode?: "tray" | "neckline";
  compact?: boolean;
}

export const PendantPreview: React.FC<PendantPreviewProps> = ({
  arabicName,
  scriptId,
  finishId,
  chainId,
  locale = "en",
  viewMode = "tray",
  compact = false,
}) => {
  const uid = useId().replace(/:/g, "");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const finish = FINISHES.find((f) => f.id === finishId) ?? FINISHES[0];
  const script = SCRIPTS.find((s) => s.id === scriptId) ?? SCRIPTS[0];
  const chain = CHAINS.find((c) => c.id === chainId) ?? CHAINS[1];

  const displayName = arabicName.trim() || "نور";
  const charCount = [...displayName].length;

  const isNeckline = !compact && viewMode === "neckline";

  const fontSize = compact
    ? charCount > 8
      ? 52
      : charCount > 5
        ? 64
        : 76
    : isNeckline
      ? charCount > 8
        ? 26
        : 34
      : charCount > 10
        ? 56
        : charCount > 6
          ? 68
          : 84;

  const anchorY = compact ? 155 : isNeckline ? 175 + (chain.dropPx - 68) * 1.15 : 138 + (chain.dropPx - 68) * 0.45;
  const halfSpan = compact
    ? Math.max(40, Math.min(82, charCount * 15))
    : isNeckline
      ? Math.max(24, Math.min(54, charCount * 7.5))
      : Math.max(46, Math.min(118, charCount * 16));
  const leftJumpX = 250 - halfSpan;
  const rightJumpX = 250 + halfSpan;
  const jumpY = isNeckline ? anchorY + 8 : anchorY + 26;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (compact || isNeckline) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * 6, y: ny * -5 });
  };

  const captionText =
    locale === "ar"
      ? `${finish.labelAr} · ${script.labelAr} · ${chain.labelAr}`
      : `${finish.labelEn} · ${script.labelEn} · ${chain.id}`;

  return (
    <div
      className={
        compact
          ? "w-full"
          : "p-2.5 bg-[#FFFDF9] border border-[#E0D7C9] shadow-[0_20px_50px_-20px_rgba(30,26,23,0.18)]"
      }
    >
      <div
        onMouseMove={handleMove}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        className={`relative w-full overflow-hidden select-none ${
          compact ? "aspect-square" : "aspect-[5/4]"
        }`}
        style={{
          background: isNeckline
            ? "linear-gradient(180deg, #F6F0E6 0%, #EDE3D3 100%)"
            : "radial-gradient(70% 66% at 50% 42%, #2B211E 0%, #1A1413 65%, #120E0D 100%)",
        }}
        role="img"
        aria-label={`Live metallic preview of ${displayName} in ${finish.labelEn}`}
      >
        {!compact && !isNeckline && (
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              background: `radial-gradient(circle at ${50 + tilt.x * 4}% ${
                45 - tilt.y * 4
              }%, rgba(235,217,190,0.35), transparent 55%)`,
            }}
          />
        )}

        <svg
          viewBox="0 0 500 400"
          className="w-full h-full transition-transform duration-300 ease-out"
          style={{
            transform:
              compact || isNeckline
                ? undefined
                : `perspective(900px) rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)`,
          }}
        >
          <defs>
            <linearGradient id={`metal-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={finish.svgStops[0]} />
              <stop offset="32%" stopColor={finish.svgStops[1]} />
              <stop offset="68%" stopColor={finish.svgStops[2]} />
              <stop offset="100%" stopColor={finish.svgStops[3]} />
            </linearGradient>

            <filter id={`relief-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow
                dx="0"
                dy={isNeckline ? "3" : "10"}
                stdDeviation={isNeckline ? "2.5" : "8"}
                floodColor="#000000"
                floodOpacity={isNeckline ? "0.22" : "0.6"}
              />
            </filter>
          </defs>

          {isNeckline ? (
            <>
              {/* Minimalist architectural collarbone silhouette */}
              <g fill="none" stroke="#B6A58F" strokeWidth="1.2">
                {/* Neck & shoulders */}
                <path d="M 188 18 C 194 78 192 108 164 134 C 120 156 58 172 18 198" />
                <path d="M 312 18 C 306 78 308 108 336 134 C 380 156 442 172 482 198" />
                {/* Subtle clavicles */}
                <path d="M 164 152 Q 204 166 238 158" opacity="0.55" />
                <path d="M 336 152 Q 296 166 262 158" opacity="0.55" />
              </g>

              {/* Dashed reference guides for all 3 lengths */}
              <g fill="none" stroke="#C7B9A6" strokeDasharray="3 4" strokeWidth="0.9" opacity="0.7">
                <path d="M 192 86 Q 250 202 308 86" />
                <path d="M 192 86 Q 250 232 308 86" />
                <path d="M 192 86 Q 250 266 308 86" />
              </g>
              <g fill="#85663E" fontSize="9.5" style={{ fontFamily: '"DM Sans", sans-serif' }}>
                <text x="358" y="182">40 cm</text>
                <text x="358" y="216">45 cm</text>
                <text x="358" y="252">50 cm</text>
              </g>

              {/* Active necklace draped on neckline */}
              <path
                d={`M 192 86 Q ${leftJumpX - 18} ${(jumpY + 86) * 0.56} ${leftJumpX} ${jumpY}`}
                fill="none"
                stroke={`url(#metal-${uid})`}
                strokeWidth="2"
              />
              <path
                d={`M 308 86 Q ${rightJumpX + 18} ${(jumpY + 86) * 0.56} ${rightJumpX} ${jumpY}`}
                fill="none"
                stroke={`url(#metal-${uid})`}
                strokeWidth="2"
              />
              <circle cx={leftJumpX} cy={jumpY} r="2.6" fill="none" stroke={`url(#metal-${uid})`} strokeWidth="1.4" />
              <circle cx={rightJumpX} cy={jumpY} r="2.6" fill="none" stroke={`url(#metal-${uid})`} strokeWidth="1.4" />
            </>
          ) : (
            <>
              {!compact && (
                <g opacity="0.16" stroke="#D8C2A2" strokeWidth="0.5" fill="none">
                  <circle cx="250" cy="215" r="142" strokeDasharray="2 6" />
                  <circle cx="250" cy="215" r="172" strokeDasharray="1 10" />
                </g>
              )}

              {/* Fine diamond-cut catenary chain */}
              <path
                d={`M 78 -14 Q ${leftJumpX - 38} ${(anchorY + 12) * 0.68} ${leftJumpX} ${jumpY}`}
                fill="none"
                stroke={`url(#metal-${uid})`}
                strokeWidth={compact ? "3" : "2.4"}
                strokeDasharray="1.8 3.2"
                strokeLinecap="round"
              />
              <path
                d={`M 422 -14 Q ${rightJumpX + 38} ${(anchorY + 12) * 0.68} ${rightJumpX} ${jumpY}`}
                fill="none"
                stroke={`url(#metal-${uid})`}
                strokeWidth={compact ? "3" : "2.4"}
                strokeDasharray="1.8 3.2"
                strokeLinecap="round"
              />

              <path
                d={`M 78 -14 Q ${leftJumpX - 38} ${(anchorY + 12) * 0.68} ${leftJumpX} ${jumpY}`}
                fill="none"
                stroke={`url(#metal-${uid})`}
                strokeWidth="0.9"
                opacity="0.7"
              />
              <path
                d={`M 422 -14 Q ${rightJumpX + 38} ${(anchorY + 12) * 0.68} ${rightJumpX} ${jumpY}`}
                fill="none"
                stroke={`url(#metal-${uid})`}
                strokeWidth="0.9"
                opacity="0.7"
              />

              {/* Soldered side bail eyelets connecting chain jump rings to pendant terminals */}
              <line
                x1={leftJumpX + 3}
                y1={jumpY}
                x2={leftJumpX + 16}
                y2={jumpY + 4}
                stroke={`url(#metal-${uid})`}
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <line
                x1={rightJumpX - 3}
                y1={jumpY}
                x2={rightJumpX - 16}
                y2={jumpY + 4}
                stroke={`url(#metal-${uid})`}
                strokeWidth="2.2"
                strokeLinecap="round"
              />

              <circle
                cx={leftJumpX}
                cy={jumpY}
                r="5"
                fill="none"
                stroke={`url(#metal-${uid})`}
                strokeWidth="2.1"
              />
              <circle
                cx={rightJumpX}
                cy={jumpY}
                r="5"
                fill="none"
                stroke={`url(#metal-${uid})`}
                strokeWidth="2.1"
              />
            </>
          )}

          {/* Sculpted Arabic calligraphy name */}
          <g filter={`url(#relief-${uid})`}>
            <text
              x="250"
              y={isNeckline ? anchorY + 22 : anchorY + 52}
              textAnchor="middle"
              direction="rtl"
              lang="ar"
              className="arabic-script"
              style={{
                fontFamily: script.fontFamily,
                fontSize: `${fontSize}px`,
                fontWeight: 700,
                fill: finish.svgStops[3],
              }}
              transform="translate(0, 1.5)"
            >
              {displayName}
            </text>

            <text
              x="250"
              y={isNeckline ? anchorY + 22 : anchorY + 52}
              textAnchor="middle"
              direction="rtl"
              lang="ar"
              className="arabic-script"
              style={{
                fontFamily: script.fontFamily,
                fontSize: `${fontSize}px`,
                fontWeight: 700,
                fill: `url(#metal-${uid})`,
                stroke: finish.svgStops[0],
                strokeWidth: isNeckline ? "0.25px" : "0.45px",
              }}
            >
              {displayName}
            </text>
          </g>

          {!compact && (
            <text
              x="250"
              y="374"
              textAnchor="middle"
              fill={isNeckline ? "#5F574F" : "#C7B9A6"}
              fontSize="10"
              letterSpacing={locale === "ar" ? "0" : "3"}
              style={{
                fontFamily: '"DM Sans", sans-serif',
                textTransform: locale === "ar" ? "none" : "uppercase",
              }}
            >
              {captionText}
            </text>
          )}
        </svg>
      </div>
    </div>
  );
};
