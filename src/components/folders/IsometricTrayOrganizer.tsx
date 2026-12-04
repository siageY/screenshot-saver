"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Lock } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { FolderTreeNode } from "@/types/database";

/**
 * 3D Isometric projection helper
 * u: 0..2 (back-left -> front-bottom)
 * v: 0..3 (left -> top-right)
 * z: vertical elevation in SVG px (upward)
 */
const ORIGIN_X = 96;
const ORIGIN_Y = 368;
const UX = 160;
const UY = 98;
const VX = 168;
const VY = -86;

function iso(u: number, v: number, z = 0): [number, number] {
  return [ORIGIN_X + u * UX + v * VX, ORIGIN_Y + u * UY + v * VY - z];
}

function pts(points: [number, number][]): string {
  return points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

function pStr(u: number, v: number, z = 0): string {
  const [x, y] = iso(u, v, z);
  return `${x.toFixed(1)},${y.toFixed(1)}`;
}

/**
 * Generates an isometric parallelogram box (floor + inner/outer walls)
 */
const WALL_H = 44;

export interface IsometricTraySlot {
  key: string;
  u: number; // 0 (back row) | 1 (front row)
  v: number; // 0 (left) | 1 (center) | 2 (right)
  title: string;
  subtitle: string;
  matchNames: string[];
  portalBg: string;
  accentDot: string;
  isVault?: boolean;
  // Label anchor in SVG viewBox (1024 x 660) as percentages
  labelPos: { u: number; v: number; z: number };
}

const TRAY_SLOTS: IsometricTraySlot[] = [
  // Painter's algorithm draw order: back-most -> front-most
  {
    key: "recipe",
    u: 0,
    v: 2,
    title: "요리/레시피",
    subtitle: "식재료 · 조리법",
    matchNames: ["요리/레시피", "레시피", "요리"],
    portalBg: "linear-gradient(145deg, #D5BC94 0%, #E7D6B8 60%, #F2E7D3 100%)",
    accentDot: "#C8A776",
    labelPos: { u: 0.72, v: 2.52, z: 12 },
  },
  {
    key: "study",
    u: 0,
    v: 1,
    title: "공부/인사이트",
    subtitle: "개발 · 아티클 · 메모",
    matchNames: ["공부/인사이트", "공부", "인사이트"],
    portalBg: "linear-gradient(145deg, #B5D2DE 0%, #CEE3EC 60%, #E3F0F5 100%)",
    accentDot: "#7EB3C6",
    labelPos: { u: 0.78, v: 1.48, z: 10 },
  },
  {
    key: "vault",
    u: 1,
    v: 2,
    title: "보안 금고",
    subtitle: "4자리 PIN 잠금",
    matchNames: ["보안 금고", "보안금고"],
    portalBg: "linear-gradient(145deg, #D6E7EA 0%, #E8F1F4 60%, #F5F9FA 100%)",
    accentDot: "#86C2CB",
    isVault: true,
    labelPos: { u: 1.78, v: 2.52, z: 8 },
  },
  {
    key: "cafe",
    u: 0,
    v: 0,
    title: "맛집/카페",
    subtitle: "식당 · 커피 · 디저트",
    matchNames: ["맛집/카페", "카페", "맛집"],
    portalBg: "linear-gradient(145deg, #DECBD9 0%, #ECDFE9 60%, #F5EDF3 100%)",
    accentDot: "#B59AC6",
    labelPos: { u: 0.78, v: 0.48, z: 10 },
  },
  {
    key: "coupon",
    u: 1,
    v: 1,
    title: "쿠폰/티켓",
    subtitle: "바코드 · 만료일",
    matchNames: ["쿠폰/티켓", "쿠폰"],
    portalBg: "linear-gradient(145deg, #B7B5DF 0%, #CECCEE 60%, #E3E2F7 100%)",
    accentDot: "#8D8BC9",
    labelPos: { u: 1.78, v: 1.5, z: 8 },
  },
  {
    key: "shopping",
    u: 1,
    v: 0,
    title: "쇼핑/결제",
    subtitle: "위시 · 주문내역",
    matchNames: ["쇼핑/결제", "쇼핑/위시", "쇼핑"],
    portalBg: "linear-gradient(145deg, #C3D5A8 0%, #D7E4C1 60%, #E8F0DA 100%)",
    accentDot: "#D9BC90",
    labelPos: { u: 1.8, v: 0.5, z: 8 },
  },
];

/* -------------------------------------------------------------------------- */
/* Individual 3D Isometric Miniature Objects (Matching Reference 1:1)          */
/* -------------------------------------------------------------------------- */

/** 1. Matte Mint Mug inside Blush Pink Tray (u=0, v=0) */
function MintMugObject() {
  const [cx, cy] = iso(0.5, 0.45, 4);
  return (
    <g>
      {/* Soft cast shadow on pink floor */}
      <ellipse
        cx={cx - 10}
        cy={cy + 8}
        rx="44"
        ry="24"
        fill="rgba(78, 58, 78, 0.2)"
        filter="url(#softShadow)"
      />
      {/* Mug Handle (right-front) */}
      <path
        d={`M ${cx + 26} ${cy - 48} C ${cx + 56} ${cy - 50}, ${cx + 56} ${cy - 12}, ${cx + 24} ${cy - 12}`}
        fill="none"
        stroke="url(#mugHandleGrad)"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d={`M ${cx + 27} ${cy - 48} C ${cx + 51} ${cy - 49}, ${cx + 52} ${cy - 16}, ${cx + 26} ${cy - 15}`}
        fill="none"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Mug Cylindrical Body */}
      <path
        d={`M ${cx - 31} ${cy - 60} L ${cx - 29} ${cy - 6} A 29 15 0 0 0 ${cx + 29} ${cy - 6} L ${cx + 31} ${cy - 60} Z`}
        fill="url(#mugBodyGrad)"
      />
      {/* Rim Top Outer */}
      <ellipse cx={cx} cy={cy - 60} rx="31" ry="15.5" fill="#9ED6DB" />
      {/* Mug Inner Hollow */}
      <ellipse cx={cx} cy={cy - 60} rx="25.5" ry="12" fill="url(#mugInnerGrad)" />
      {/* Subtle rim specular highlight */}
      <path
        d={`M ${cx - 27} ${cy - 54} A 29 14 0 0 0 ${cx + 25} ${cy - 53}`}
        fill="none"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.5"
      />
    </g>
  );
}

/** 2. Pastel Mint Hardcover Book inside Powder Blue Tray (u=0, v=1) */
function MintBookObject() {
  // Book footprint in local (u, v) coordinates
  const u0 = 0.28,
    u1 = 0.78,
    v0 = 0.22,
    v1 = 0.56,
    h = 20;
  const baseU = 0,
    baseV = 1;

  const p = (du: number, dv: number, dz = 0) =>
    iso(baseU + du, baseV + dv, dz);

  return (
    <g>
      {/* Contact shadow */}
      <polygon
        points={pts([
          p(u0 + 0.02, v0 - 0.05, 0),
          p(u1 + 0.07, v0 - 0.03, 0),
          p(u1 + 0.05, v1 + 0.04, 0),
          p(u0, v1 + 0.03, 0),
        ])}
        fill="rgba(46, 72, 92, 0.22)"
        filter="url(#softShadow)"
      />
      {/* Left-front spine face */}
      <polygon
        points={pts([p(u0, v0, 0), p(u1, v0, 0), p(u1, v0, h), p(u0, v0, h)])}
        fill="url(#mintBookSpine)"
      />
      {/* Right-front page block face */}
      <polygon
        points={pts([p(u1, v0, 0), p(u1, v1, 0), p(u1, v1, h), p(u1, v0, h)])}
        fill="#EEF4F5"
      />
      {/* Page lines */}
      <line
        x1={p(u1, v0 + 0.02, h * 0.35)[0]}
        y1={p(u1, v0 + 0.02, h * 0.35)[1]}
        x2={p(u1, v1 - 0.02, h * 0.35)[0]}
        y2={p(u1, v1 - 0.02, h * 0.35)[1]}
        stroke="#C5D4D8"
        strokeWidth="1"
      />
      <line
        x1={p(u1, v0 + 0.02, h * 0.65)[0]}
        y1={p(u1, v0 + 0.02, h * 0.65)[1]}
        x2={p(u1, v1 - 0.02, h * 0.65)[0]}
        y2={p(u1, v1 - 0.02, h * 0.65)[1]}
        stroke="#C5D4D8"
        strokeWidth="1"
      />
      {/* Top hardcover */}
      <polygon
        points={pts([p(u0, v0, h), p(u1, v0, h), p(u1, v1, h), p(u0, v1, h)])}
        fill="url(#mintBookTop)"
        stroke="rgba(255,255,255,0.5)"
        strokeWidth="1"
      />
      {/* Minimalist embossed typography marks */}
      <line
        x1={p(u0 + 0.22, v0 + 0.1, h + 0.5)[0]}
        y1={p(u0 + 0.22, v0 + 0.1, h + 0.5)[1]}
        x2={p(u0 + 0.22, v0 + 0.25, h + 0.5)[0]}
        y2={p(u0 + 0.22, v0 + 0.25, h + 0.5)[1]}
        stroke="#4D6E76"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.65"
      />
      <line
        x1={p(u0 + 0.3, v0 + 0.12, h + 0.5)[0]}
        y1={p(u0 + 0.3, v0 + 0.12, h + 0.5)[1]}
        x2={p(u0 + 0.3, v0 + 0.22, h + 0.5)[0]}
        y2={p(u0 + 0.3, v0 + 0.22, h + 0.5)[1]}
        stroke="#4D6E76"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.45"
      />
    </g>
  );
}

/** 3. White Pot with Layered Succulent inside Warm Sand Tray (u=0, v=2) */
function SucculentPotObject() {
  const [cx, cy] = iso(0.46, 2.48, 2);
  return (
    <g>
      {/* Floor shadow */}
      <ellipse
        cx={cx - 8}
        cy={cy + 6}
        rx="38"
        ry="20"
        fill="rgba(104, 82, 48, 0.22)"
        filter="url(#softShadow)"
      />
      {/* White cylindrical ceramic pot */}
      <path
        d={`M ${cx - 28} ${cy - 46} L ${cx - 25} ${cy - 4} A 25 13 0 0 0 ${cx + 25} ${cy - 4} L ${cx + 28} ${cy - 46} Z`}
        fill="url(#potBodyGrad)"
      />
      {/* Pot top rim */}
      <ellipse cx={cx} cy={cy - 46} rx="28" ry="13.5" fill="#F7F8F9" />
      {/* Soil */}
      <ellipse cx={cx} cy={cy - 46} rx="23" ry="10.5" fill="#4C4842" />

      {/* Layered Succulent Leaves (back to front) */}
      <g transform={`translate(${cx}, ${cy - 46})`}>
        {/* Back leaves */}
        <path d="M -4 0 C -18 -24, -22 -52, -26 -62 C -12 -46, -2 -26, 2 0 Z" fill="#3C543B" />
        <path d="M 2 0 C 4 -28, 12 -56, 22 -66 C 14 -44, 12 -22, 8 0 Z" fill="#425C41" />
        <path d="M -2 0 C -4 -30, -4 -58, 0 -72 C 6 -52, 8 -26, 4 0 Z" fill="#4D6C4A" />
        {/* Mid-layer leaves */}
        <path d="M -8 2 C -26 -14, -36 -30, -40 -42 C -24 -28, -12 -14, 0 2 Z" fill="#52724F" />
        <path d="M 6 2 C 22 -14, 34 -30, 38 -42 C 24 -26, 14 -12, 2 2 Z" fill="#5A7D56" />
        <path d="M -4 3 C -14 -18, -14 -40, -14 -52 C -4 -36, 2 -18, 2 3 Z" fill="#63875E" />
        <path d="M 2 3 C 12 -16, 18 -38, 16 -50 C 8 -34, 4 -16, -2 3 Z" fill="#6D9366" />
        {/* Front highlight leaves */}
        <path d="M -10 5 C -24 -4, -34 -14, -38 -20 C -22 -14, -12 -4, -2 6 Z" fill="#779E70" />
        <path d="M 8 5 C 22 -4, 32 -14, 36 -20 C 22 -12, 12 -2, 2 6 Z" fill="#7FA777" />
        <path d="M -2 6 C -8 -10, -4 -24, 0 -32 C 6 -22, 8 -8, 2 6 Z" fill="#8CB383" />
      </g>
    </g>
  );
}

/** 4. Lavender-to-Mint Gradient Book inside Pistachio Green Tray (u=1, v=0) */
function LavenderBookObject() {
  const u0 = 0.26,
    u1 = 0.78,
    v0 = 0.24,
    v1 = 0.62,
    h = 22;
  const baseU = 1,
    baseV = 0;

  const p = (du: number, dv: number, dz = 0) =>
    iso(baseU + du, baseV + dv, dz);

  return (
    <g>
      {/* Floor shadow */}
      <polygon
        points={pts([
          p(u0 + 0.02, v0 - 0.05, 0),
          p(u1 + 0.07, v0 - 0.03, 0),
          p(u1 + 0.05, v1 + 0.04, 0),
          p(u0, v1 + 0.03, 0),
        ])}
        fill="rgba(72, 86, 56, 0.22)"
        filter="url(#softShadow)"
      />
      {/* Spine (front-left) */}
      <polygon
        points={pts([p(u0, v0, 0), p(u1, v0, 0), p(u1, v0, h), p(u0, v0, h)])}
        fill="url(#lavBookSpine)"
      />
      {/* Pages (front-right) */}
      <polygon
        points={pts([p(u1, v0, 0), p(u1, v1, 0), p(u1, v1, h), p(u1, v0, h)])}
        fill="#EEF2F0"
      />
      <line
        x1={p(u1, v0 + 0.03, h * 0.45)[0]}
        y1={p(u1, v0 + 0.03, h * 0.45)[1]}
        x2={p(u1, v1 - 0.03, h * 0.45)[0]}
        y2={p(u1, v1 - 0.03, h * 0.45)[1]}
        stroke="#C7CED0"
        strokeWidth="1.2"
      />
      {/* Top gradient cover */}
      <polygon
        points={pts([p(u0, v0, h), p(u1, v0, h), p(u1, v1, h), p(u0, v1, h)])}
        fill="url(#lavBookTop)"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="1"
      />
      {/* Subtle cover lines */}
      <line
        x1={p(u0 + 0.16, v0 + 0.1, h + 0.5)[0]}
        y1={p(u0 + 0.16, v0 + 0.1, h + 0.5)[1]}
        x2={p(u0 + 0.16, v0 + 0.26, h + 0.5)[0]}
        y2={p(u0 + 0.16, v0 + 0.26, h + 0.5)[1]}
        stroke="#5E587E"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.65"
      />
      <line
        x1={p(u0 + 0.24, v0 + 0.1, h + 0.5)[0]}
        y1={p(u0 + 0.24, v0 + 0.1, h + 0.5)[1]}
        x2={p(u0 + 0.24, v0 + 0.22, h + 0.5)[0]}
        y2={p(u0 + 0.24, v0 + 0.22, h + 0.5)[1]}
        stroke="#5E587E"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.45"
      />
    </g>
  );
}

/** 5. Square Pastel Aqua Notebook inside Periwinkle Tray (u=1, v=1) */
function AquaNotebookObject() {
  const u0 = 0.26,
    u1 = 0.72,
    v0 = 0.24,
    v1 = 0.72,
    h = 16;
  const baseU = 1,
    baseV = 1;

  const p = (du: number, dv: number, dz = 0) =>
    iso(baseU + du, baseV + dv, dz);

  return (
    <g>
      {/* Floor shadow */}
      <polygon
        points={pts([
          p(u0 + 0.02, v0 - 0.05, 0),
          p(u1 + 0.07, v0 - 0.03, 0),
          p(u1 + 0.05, v1 + 0.05, 0),
          p(u0, v1 + 0.03, 0),
        ])}
        fill="rgba(62, 62, 114, 0.22)"
        filter="url(#softShadow)"
      />
      {/* Front-left page edge with subtle bookmark notch */}
      <polygon
        points={pts([p(u0, v0, 0), p(u1, v0, 0), p(u1, v0, h), p(u0, v0, h)])}
        fill="#E5ECEF"
      />
      <line
        x1={p(u0 + 0.1, v0, h * 0.48)[0]}
        y1={p(u0 + 0.1, v0, h * 0.48)[1]}
        x2={p(u1 - 0.1, v0, h * 0.48)[0]}
        y2={p(u1 - 0.1, v0, h * 0.48)[1]}
        stroke="#B5C4CA"
        strokeWidth="1.4"
      />
      {/* Front-right spine edge */}
      <polygon
        points={pts([p(u1, v0, 0), p(u1, v1, 0), p(u1, v1, h), p(u1, v0, h)])}
        fill="#8FC8CA"
      />
      {/* Top square aqua cover */}
      <polygon
        points={pts([p(u0, v0, h), p(u1, v0, h), p(u1, v1, h), p(u0, v1, h)])}
        fill="url(#aquaNoteTop)"
        stroke="rgba(255,255,255,0.65)"
        strokeWidth="1.2"
      />
      {/* Centered minimal label line */}
      <line
        x1={p(u0 + 0.18, v0 + 0.2, h + 0.5)[0]}
        y1={p(u0 + 0.18, v0 + 0.2, h + 0.5)[1]}
        x2={p(u0 + 0.34, v0 + 0.2, h + 0.5)[0]}
        y2={p(u0 + 0.34, v0 + 0.2, h + 0.5)[1]}
        stroke="#4B6E75"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.6"
      />
    </g>
  );
}

/** 6. Lime-to-Lavender Pastel Box inside Cool White Tray (u=1, v=2) */
function PastelVaultBoxObject() {
  const u0 = 0.28,
    u1 = 0.64,
    v0 = 0.26,
    v1 = 0.66,
    h = 24;
  const baseU = 1,
    baseV = 2;

  const p = (du: number, dv: number, dz = 0) =>
    iso(baseU + du, baseV + dv, dz);

  return (
    <g>
      {/* Floor shadow */}
      <polygon
        points={pts([
          p(u0 + 0.02, v0 - 0.05, 0),
          p(u1 + 0.08, v0 - 0.03, 0),
          p(u1 + 0.06, v1 + 0.05, 0),
          p(u0, v1 + 0.03, 0),
        ])}
        fill="rgba(70, 84, 98, 0.18)"
        filter="url(#softShadow)"
      />
      {/* Left-front side face (sage-lime) */}
      <polygon
        points={pts([p(u0, v0, 0), p(u1, v0, 0), p(u1, v0, h), p(u0, v0, h)])}
        fill="url(#vaultBoxLeft)"
      />
      {/* Right-front side face (pastel mint-cyan) */}
      <polygon
        points={pts([p(u1, v0, 0), p(u1, v1, 0), p(u1, v1, h), p(u1, v0, h)])}
        fill="url(#vaultBoxRight)"
      />
      {/* Top lid (lime-to-lavender gradient) */}
      <polygon
        points={pts([p(u0, v0, h), p(u1, v0, h), p(u1, v1, h), p(u0, v1, h)])}
        fill="url(#vaultBoxTop)"
        stroke="rgba(255,255,255,0.65)"
        strokeWidth="1"
      />
      {/* Subtle emblem lines */}
      <line
        x1={p(u0 + 0.14, v0 + 0.12, h + 0.5)[0]}
        y1={p(u0 + 0.14, v0 + 0.12, h + 0.5)[1]}
        x2={p(u0 + 0.14, v0 + 0.28, h + 0.5)[0]}
        y2={p(u0 + 0.14, v0 + 0.28, h + 0.5)[1]}
        stroke="#5E7363"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.6"
      />
      <line
        x1={p(u0 + 0.21, v0 + 0.12, h + 0.5)[0]}
        y1={p(u0 + 0.21, v0 + 0.12, h + 0.5)[1]}
        x2={p(u0 + 0.21, v0 + 0.23, h + 0.5)[0]}
        y2={p(u0 + 0.21, v0 + 0.23, h + 0.5)[1]}
        stroke="#5E7363"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.45"
      />
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/* Individual Tray Cell Renderer (Exact Colors, Walls, Inner AO, Dividers)     */
/* -------------------------------------------------------------------------- */

interface TrayColorSpec {
  floorGradId: string;
  backLeftWall: string;
  backRightWall: string;
  frontLeftWall: string;
  frontRightWall: string;
  rimHighlight: string;
  hasWaveDividers?: boolean;
}

const TRAY_COLORS: Record<string, TrayColorSpec> = {
  // u=0, v=0: Blush Pink tray + Lavender outer left wall
  cafe: {
    floorGradId: "floorPink",
    backLeftWall: "#B8B4D4",
    backRightWall: "#D2B2BC",
    frontLeftWall: "url(#wallLavenderOuter)",
    frontRightWall: "#CBB0BA",
    rimHighlight: "#E4DFF0",
  },
  // u=0, v=1: Powder Blue tray + Iconic vertical organic mint-lime dividers
  study: {
    floorGradId: "floorBlue",
    backLeftWall: "#9AB9C7",
    backRightWall: "#8CAAB9",
    frontLeftWall: "#B0CEDB",
    frontRightWall: "#9EC0CF",
    rimHighlight: "#D8EBF2",
    hasWaveDividers: true,
  },
  // u=0, v=2: Warm Sand / Ochre tray
  recipe: {
    floorGradId: "floorSand",
    backLeftWall: "#BFA888",
    backRightWall: "#A89070",
    frontLeftWall: "#D6C0A0",
    frontRightWall: "#CCB492",
    rimHighlight: "#ECDEC6",
  },
  // u=1, v=0: Pistachio Green tray + Warm Apricot/Peach outer rim
  shopping: {
    floorGradId: "floorGreen",
    backLeftWall: "#B9C99B",
    backRightWall: "#AEC090",
    frontLeftWall: "url(#wallPeachLeft)",
    frontRightWall: "url(#wallPeachRight)",
    rimHighlight: "#F1E0C6",
  },
  // u=1, v=1: Periwinkle Lavender tray
  coupon: {
    floorGradId: "floorLavender",
    backLeftWall: "#A5A2D2",
    backRightWall: "#9693C6",
    frontLeftWall: "#B5B2DF",
    frontRightWall: "url(#wallPeriwinkleRight)",
    rimHighlight: "#D8D6F2",
  },
  // u=1, v=2: Cool Off-White tray + Pastel Aqua outer rim
  vault: {
    floorGradId: "floorWhite",
    backLeftWall: "#E2C8D0",
    backRightWall: "#B8C7CC",
    frontLeftWall: "#D3E2E5",
    frontRightWall: "url(#wallAquaRight)",
    rimHighlight: "#D7F0F2",
  },
};

function TrayObject({ slotKey }: { slotKey: string }) {
  switch (slotKey) {
    case "cafe":
      return <MintMugObject />;
    case "study":
      return <MintBookObject />;
    case "recipe":
      return <SucculentPotObject />;
    case "shopping":
      return <LavenderBookObject />;
    case "coupon":
      return <AquaNotebookObject />;
    case "vault":
      return <PastelVaultBoxObject />;
    default:
      return null;
  }
}

interface IsometricTrayOrganizerProps {
  rootFolders: FolderTreeNode[];
  onSelectFolder: (folderId: string | null, fallbackTitle?: string) => void;
  onRequestVaultUnlock: (vaultFolderId: string | null) => void;
}

export function IsometricTrayOrganizer({
  rootFolders,
  onSelectFolder,
  onRequestVaultUnlock,
}: IsometricTrayOrganizerProps) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [portalSlot, setPortalSlot] = useState<IsometricTraySlot | null>(null);

  const findMatchingFolder = (
    slot: IsometricTraySlot
  ): FolderTreeNode | null => {
    for (const candidate of slot.matchNames) {
      const exact = rootFolders.find(
        (f) => f.name.trim().toLowerCase() === candidate.toLowerCase()
      );
      if (exact) return exact;
    }
    return null;
  };

  const handleSlotClick = (
    slot: IsometricTraySlot,
    matched: FolderTreeNode | null
  ) => {
    if (slot.isVault) {
      onRequestVaultUnlock(matched?.id ?? null);
      return;
    }

    setPortalSlot(slot);
    window.setTimeout(() => {
      onSelectFolder(matched?.id ?? null, slot.title);
      setPortalSlot(null);
    }, 420);
  };

  return (
    <div className="relative mx-auto w-full max-w-[960px] select-none">
      {/* Main 3D Isometric Tray SVG Stage */}
      <div className="relative w-full aspect-[1024/660]">
        <svg
          viewBox="0 0 1024 660"
          className="h-full w-full overflow-visible"
          role="group"
          aria-label="3D 아이소메트릭 스크린샷 오거나이저 트레이"
        >
          <defs>
            {/* Ambient & Object Shadows */}
            <filter id="trayBaseShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="22" />
            </filter>
            <filter id="softShadow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="7" />
            </filter>
            <filter id="innerGlow" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="4" />
            </filter>

            {/* Floor Gradients (Recessed AO -> Bright Center) */}
            <linearGradient id="floorPink" x1="15%" y1="15%" x2="85%" y2="85%">
              <stop offset="0%" stopColor="#D7C0CE" />
              <stop offset="48%" stopColor="#E7D4DF" />
              <stop offset="100%" stopColor="#F0E2EA" />
            </linearGradient>
            <linearGradient id="floorBlue" x1="20%" y1="10%" x2="80%" y2="90%">
              <stop offset="0%" stopColor="#A6C4D2" />
              <stop offset="50%" stopColor="#C1DAE5" />
              <stop offset="100%" stopColor="#D7E8EF" />
            </linearGradient>
            <linearGradient id="floorSand" x1="15%" y1="15%" x2="85%" y2="85%">
              <stop offset="0%" stopColor="#C8B08A" />
              <stop offset="52%" stopColor="#DECAA6" />
              <stop offset="100%" stopColor="#EADBC0" />
            </linearGradient>
            <linearGradient id="floorGreen" x1="15%" y1="15%" x2="85%" y2="85%">
              <stop offset="0%" stopColor="#BACD9D" />
              <stop offset="52%" stopColor="#D1DFB9" />
              <stop offset="100%" stopColor="#E1EBD0" />
            </linearGradient>
            <linearGradient id="floorLavender" x1="15%" y1="15%" x2="85%" y2="85%">
              <stop offset="0%" stopColor="#ABA8D8" />
              <stop offset="50%" stopColor="#C4C2EA" />
              <stop offset="100%" stopColor="#D9D8F4" />
            </linearGradient>
            <linearGradient id="floorWhite" x1="15%" y1="15%" x2="85%" y2="85%">
              <stop offset="0%" stopColor="#D8E0E4" />
              <stop offset="48%" stopColor="#ECF1F3" />
              <stop offset="100%" stopColor="#F7FAFB" />
            </linearGradient>

            {/* Outer Wall Gradients */}
            <linearGradient id="wallLavenderOuter" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#B8BEDF" />
              <stop offset="100%" stopColor="#9FA7CE" />
            </linearGradient>
            <linearGradient id="wallPeachLeft" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E7CFAF" />
              <stop offset="100%" stopColor="#D5B996" />
            </linearGradient>
            <linearGradient id="wallPeachRight" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F0DEC2" />
              <stop offset="100%" stopColor="#DEC5A3" />
            </linearGradient>
            <linearGradient id="wallPeriwinkleRight" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#B8B6E4" />
              <stop offset="100%" stopColor="#9F9ED3" />
            </linearGradient>
            <linearGradient id="wallAquaRight" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#B3DDE1" />
              <stop offset="100%" stopColor="#97CCD2" />
            </linearGradient>

            {/* Organic Vertical Dividers (Reference Center-Back Tray) */}
            <linearGradient id="tallTabGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#CFE6AC" />
              <stop offset="48%" stopColor="#B8DACB" />
              <stop offset="100%" stopColor="#9DC6CF" />
            </linearGradient>
            <linearGradient id="cloudTabGrad" x1="10%" y1="0%" x2="90%" y2="100%">
              <stop offset="0%" stopColor="#CFE6AB" />
              <stop offset="65%" stopColor="#C1DF9D" />
              <stop offset="100%" stopColor="#B1D38D" />
            </linearGradient>

            {/* Object Gradients */}
            <linearGradient id="mugBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#62A0A9" />
              <stop offset="35%" stopColor="#86C4CB" />
              <stop offset="75%" stopColor="#75B5BD" />
              <stop offset="100%" stopColor="#58939C" />
            </linearGradient>
            <linearGradient id="mugInnerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#43737B" />
              <stop offset="100%" stopColor="#72AEB6" />
            </linearGradient>
            <linearGradient id="mugHandleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8ECBD1" />
              <stop offset="100%" stopColor="#63A1AA" />
            </linearGradient>

            <linearGradient id="mintBookTop" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#B7E1E4" />
              <stop offset="100%" stopColor="#96CCD2" />
            </linearGradient>
            <linearGradient id="mintBookSpine" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#89BEC5" />
              <stop offset="100%" stopColor="#72AAB2" />
            </linearGradient>

            <linearGradient id="potBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#D6D9DE" />
              <stop offset="38%" stopColor="#F7F8FA" />
              <stop offset="80%" stopColor="#E9ECEF" />
              <stop offset="100%" stopColor="#CFD3D9" />
            </linearGradient>

            <linearGradient id="lavBookTop" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C1B7E2" />
              <stop offset="55%" stopColor="#D4CBE7" />
              <stop offset="100%" stopColor="#E0ECD6" />
            </linearGradient>
            <linearGradient id="lavBookSpine" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#A99ECF" />
              <stop offset="100%" stopColor="#9186BA" />
            </linearGradient>

            <linearGradient id="aquaNoteTop" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#BBEAE8" />
              <stop offset="100%" stopColor="#9CDAD9" />
            </linearGradient>

            <linearGradient id="vaultBoxTop" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#D7EEB5" />
              <stop offset="52%" stopColor="#E4E9D6" />
              <stop offset="100%" stopColor="#E2D9EE" />
            </linearGradient>
            <linearGradient id="vaultBoxLeft" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#C4DDA1" />
              <stop offset="100%" stopColor="#AECB8B" />
            </linearGradient>
            <linearGradient id="vaultBoxRight" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#B8D9DA" />
              <stop offset="100%" stopColor="#9EC3C5" />
            </linearGradient>
          </defs>

          {/* Soft Studio Ground Shadow beneath the Entire 2x3 Organizer */}
          <polygon
            points={pts([
              iso(0, 0, -18),
              iso(2, 0, -18),
              iso(2, 3, -18),
              iso(0, 3, -18),
            ])}
            fill="rgba(72, 86, 118, 0.2)"
            filter="url(#trayBaseShadow)"
          />

          {/* Render all 6 Isometric Compartments in exact Painter's Order */}
          {TRAY_SLOTS.map((slot) => {
            const matched = findMatchingFolder(slot);
            const colors = TRAY_COLORS[slot.key];
            const isHovered = hoveredKey === slot.key;
            const { u, v } = slot;
            const u1 = u + 1;
            const v1 = v + 1;
            const h = WALL_H;

            // Back-center blue tray has slightly taller organic walls & standing dividers
            const isCenterBlue = Boolean(colors.hasWaveDividers);

            return (
              <g
                key={slot.key}
                role="button"
                tabIndex={0}
                aria-label={`${slot.title} 폴더 열기`}
                onMouseEnter={() => setHoveredKey(slot.key)}
                onMouseLeave={() => setHoveredKey(null)}
                onClick={() => handleSlotClick(slot, matched)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSlotClick(slot, matched);
                  }
                }}
                className="cursor-pointer outline-none"
              >
                {/* 1. Recessed Tray Floor */}
                <polygon
                  points={pts([
                    iso(u, v, 0),
                    iso(u1, v, 0),
                    iso(u1, v1, 0),
                    iso(u, v1, 0),
                  ])}
                  fill={`url(#${colors.floorGradId})`}
                />

                {/* Hover Soft Luminous Wash on Floor */}
                <motion.polygon
                  points={pts([
                    iso(u, v, 0),
                    iso(u1, v, 0),
                    iso(u1, v1, 0),
                    iso(u, v1, 0),
                  ])}
                  fill="rgba(255,255,255,0.28)"
                  initial={false}
                  animate={{ opacity: isHovered ? 1 : 0 }}
                  transition={{ duration: 0.22 }}
                />

                {/* 2. Back-Left Inner Wall (along u = u, v = v..v1) */}
                <polygon
                  points={pts([
                    iso(u, v, 0),
                    iso(u, v1, 0),
                    iso(u, v1, h),
                    iso(u, v, h),
                  ])}
                  fill={colors.backLeftWall}
                />

                {/* 3. Back-Right Inner Wall (along v = v1, u = u..u1) */}
                <polygon
                  points={pts([
                    iso(u, v1, 0),
                    iso(u1, v1, 0),
                    iso(u1, v1, h),
                    iso(u, v1, h),
                  ])}
                  fill={colors.backRightWall}
                />

                {/* Inner Wall Ambient Occlusion Shadows on Floor */}
                <polygon
                  points={pts([
                    iso(u, v, 0),
                    iso(u, v1, 0),
                    iso(u + 0.16, v1, 0),
                    iso(u + 0.16, v, 0),
                  ])}
                  fill="rgba(54, 64, 94, 0.12)"
                />
                <polygon
                  points={pts([
                    iso(u, v1, 0),
                    iso(u1, v1, 0),
                    iso(u1, v1 - 0.15, 0),
                    iso(u, v1 - 0.15, 0),
                  ])}
                  fill="rgba(54, 64, 94, 0.08)"
                />

                {/* 3b. Iconic Raised Organic Vertical Tabs on Center-Back Powder Blue Tray */}
                {isCenterBlue && (
                  <g>
                    {/* Back-right wavy pistachio-lime organic cloud/hill tab */}
                    <path
                      d={`
                        M ${pStr(u + 0.04, v + 0.44, h - 4)}
                        C ${pStr(u + 0.04, v + 0.44, h + 68)},
                          ${pStr(u + 0.04, v + 0.64, h + 112)},
                          ${pStr(u + 0.04, v + 0.78, h + 96)}
                        C ${pStr(u + 0.04, v + 0.94, h + 106)},
                          ${pStr(u + 0.04, v + 1.04, h + 66)},
                          ${pStr(u + 0.04, v + 1.0, h + 22)}
                        L ${pStr(u + 0.04, v + 0.98, h - 6)}
                        Z
                      `}
                      fill="url(#cloudTabGrad)"
                      stroke="rgba(255,255,255,0.55)"
                      strokeWidth="1.5"
                    />
                    {/* Front-left tall rounded mint-to-lime arch/pill divider */}
                    <path
                      d={`
                        M ${pStr(u + 0.24, v + 0.12, h - 18)}
                        L ${pStr(u + 0.24, v + 0.12, h + 88)}
                        C ${pStr(u + 0.24, v + 0.12, h + 116)},
                          ${pStr(u + 0.24, v + 0.42, h + 116)},
                          ${pStr(u + 0.24, v + 0.42, h + 84)}
                        L ${pStr(u + 0.24, v + 0.42, h - 22)}
                        Z
                      `}
                      fill="url(#tallTabGrad)"
                      stroke="rgba(255,255,255,0.65)"
                      strokeWidth="1.6"
                    />
                  </g>
                )}

                {/* 4. 3D Miniature Object Resting Inside the Tray (Levitates on Hover!) */}
                <motion.g
                  initial={false}
                  animate={{
                    y: isHovered ? -11 : 0,
                  }}
                  transition={{ type: "spring", stiffness: 280, damping: 18 }}
                >
                  <TrayObject slotKey={slot.key} />
                </motion.g>

                {/* 5. Front-Left Wall (along v = v, u = u..u1) */}
                {v === 0 ? (
                  <polygon
                    points={pts([
                      iso(u, v, 0),
                      iso(u1, v, 0),
                      iso(u1, v, h),
                      iso(u, v, h),
                    ])}
                    fill={colors.frontLeftWall}
                  />
                ) : (
                  <polygon
                    points={pts([
                      iso(u, v, 0),
                      iso(u1, v, 0),
                      iso(u1, v, h * 0.48),
                      iso(u, v, h * 0.48),
                    ])}
                    fill={colors.frontLeftWall}
                    opacity="0.55"
                  />
                )}

                {/* 6. Front-Right Wall (along u = u1, v = v..v1) */}
                {isCenterBlue ? (
                  /* Sculpted wavy front-right edge for the center-back blue tray */
                  <path
                    d={`
                      M ${pStr(u1, v, 0)}
                      L ${pStr(u1, v1, 0)}
                      L ${pStr(u1, v1, h * 0.72)}
                      C ${pStr(u1, v + 0.72, h * 0.96)},
                        ${pStr(u1, v + 0.38, h * 0.42)},
                        ${pStr(u1, v, h * 0.76)}
                      Z
                    `}
                    fill={colors.frontRightWall}
                  />
                ) : u === 1 ? (
                  <polygon
                    points={pts([
                      iso(u1, v, 0),
                      iso(u1, v1, 0),
                      iso(u1, v1, h),
                      iso(u1, v, h),
                    ])}
                    fill={colors.frontRightWall}
                  />
                ) : (
                  <polygon
                    points={pts([
                      iso(u1, v, 0),
                      iso(u1, v1, 0),
                      iso(u1, v1, h * 0.5),
                      iso(u1, v, h * 0.5),
                    ])}
                    fill={colors.frontRightWall}
                    opacity="0.6"
                  />
                )}

                {/* 7. Crisp Top Rim Highlights (Beveled Clay Edge) */}
                <polyline
                  points={pts([
                    iso(u, v, h),
                    iso(u, v1, h),
                    iso(u1, v1, h),
                  ])}
                  fill="none"
                  stroke={colors.rimHighlight}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.88"
                />
                {v === 0 && (
                  <line
                    x1={iso(u, v, h)[0]}
                    y1={iso(u, v, h)[1]}
                    x2={iso(u1, v, h)[0]}
                    y2={iso(u1, v, h)[1]}
                    stroke={colors.rimHighlight}
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                )}
                {u === 1 && (
                  <line
                    x1={iso(u1, v, h)[0]}
                    y1={iso(u1, v, h)[1]}
                    x2={iso(u1, v1, h)[0]}
                    y2={iso(u1, v1, h)[1]}
                    stroke={colors.rimHighlight}
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Floating Frosted Category Pills Anchored Precisely to Each Isometric Compartment */}
        {TRAY_SLOTS.map((slot) => {
          const matched = findMatchingFolder(slot);
          const count = matched?.totalCount ?? 0;
          const isHovered = hoveredKey === slot.key;
          const [lx, ly] = iso(
            slot.labelPos.u,
            slot.labelPos.v,
            slot.labelPos.z
          );
          const leftPct = (lx / 1024) * 100;
          const topPct = (ly / 660) * 100;

          return (
            <motion.button
              key={`pill-${slot.key}`}
              type="button"
              onMouseEnter={() => setHoveredKey(slot.key)}
              onMouseLeave={() => setHoveredKey(null)}
              onClick={() => handleSlotClick(slot, matched)}
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
              }}
              initial={false}
              animate={{
                scale: isHovered ? 1.07 : 1,
                y: isHovered ? -4 : 0,
              }}
              transition={{ type: "spring", stiffness: 320, damping: 22 }}
              className={cn(
                "absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-tight backdrop-blur-md transition-colors sm:px-3 sm:py-1.5 sm:text-[12px]",
                isHovered
                  ? "z-20 border-white bg-white/92 text-[#232A39] shadow-[0_10px_24px_-6px_rgba(52,64,98,0.28)]"
                  : "z-10 border-white/75 bg-white/62 text-[#2B3345] shadow-[0_6px_16px_-6px_rgba(52,64,98,0.18)]"
              )}
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: slot.accentDot }}
              />
              <span className="whitespace-nowrap">{slot.title}</span>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#2B3345]/[0.07] px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-[#434F66]">
                {slot.isVault ? <Lock className="h-2.5 w-2.5" /> : count}
              </span>
              {isHovered && (
                <ArrowUpRight className="hidden h-3 w-3 text-[#6C7FB8] sm:inline" />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Portal Zoom-in Transition on Compartment Click */}
      <AnimatePresence>
        {portalSlot && (
          <motion.div
            key={`portal-${portalSlot.key}`}
            className="fixed inset-0 z-[80] flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          >
            <motion.div
              className="absolute inset-0"
              style={{ background: portalSlot.portalBg }}
              initial={{ scale: 0.9, opacity: 0.4, borderRadius: "48px" }}
              animate={{ scale: 1.5, opacity: 1, borderRadius: "0px" }}
              transition={{ duration: 0.4, ease: [0.65, 0, 0.35, 1] }}
            />
            <motion.div
              className="relative flex flex-col items-center gap-1"
              initial={{ scale: 0.82, y: 16, opacity: 0 }}
              animate={{ scale: 1.15, y: 0, opacity: 1 }}
              transition={{ duration: 0.38, ease: [0.65, 0, 0.35, 1] }}
            >
              <span className="text-[12px] font-semibold uppercase tracking-widest text-[#3B465E]/70">
                {portalSlot.subtitle}
              </span>
              <p className="text-[24px] font-bold tracking-tight text-[#252C3B]">
                {portalSlot.title}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
