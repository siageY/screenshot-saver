"use client";

export type BentoTileKey =
  | "shopping"
  | "cafe"
  | "recipe"
  | "restaurant"
  | "coupon"
  | "study"
  | "vault";

const INK = "#1E293B";

export function BentoObject3D({
  kind,
  className = "h-20 w-20",
}: {
  kind: BentoTileKey;
  className?: string;
}) {
  switch (kind) {
    case "shopping":
      return (
        <svg viewBox="0 0 120 96" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="bagFront" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE2E4" />
              <stop offset="50%" stopColor="#E9D5FF" />
              <stop offset="100%" stopColor="#BFDBFE" />
            </linearGradient>
            <linearGradient id="bagSide" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C4B5FD" />
              <stop offset="100%" stopColor="#93C5FD" />
            </linearGradient>
            <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#CCFBF1" />
              <stop offset="55%" stopColor="#FEF9C3" />
              <stop offset="100%" stopColor="#FBCFE8" />
            </linearGradient>
          </defs>
          {/* 바닥 그림자 */}
          <ellipse cx="62" cy="82" rx="44" ry="8" fill="#1E293B" fillOpacity="0.12" />
          {/* 쇼핑백 뒷손잡이 */}
          <path d="M40 31 C40 16, 58 16, 58 31" stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
          {/* 쇼핑백 측면 (3D 입체) */}
          <path d="M72 30 L84 25 L88 73 L74 79 Z" fill="url(#bagSide)" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
          {/* 쇼핑백 정면 */}
          <path d="M24 30 L72 30 L74 79 L22 79 Z" fill="url(#bagFront)" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
          {/* 쇼핑백 앞손잡이 */}
          <path d="M36 33 C36 18, 54 18, 54 33" stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
          {/* 홀로그램 결제 카드 */}
          <g transform="rotate(-10 82 64)">
            <rect x="56" y="49" width="46" height="30" rx="6" fill="url(#cardGrad)" stroke={INK} strokeWidth="1.5" />
            <rect x="63" y="57" width="10" height="7" rx="1.5" fill="#FDE68A" stroke={INK} strokeWidth="1.2" />
            <line x1="63" y1="71" x2="88" y2="71" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
          </g>
        </svg>
      );

    case "cafe":
      return (
        <svg viewBox="0 0 100 96" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="mugBody" x1="0%" y1="0%" x2="100%" y2="85%">
              <stop offset="0%" stopColor="#CCFBF1" />
              <stop offset="50%" stopColor="#E0E7FF" />
              <stop offset="100%" stopColor="#A5B4FC" />
            </linearGradient>
            <linearGradient id="coffeeTop" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#9A6B4C" />
              <stop offset="100%" stopColor="#5C3A21" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="82" rx="28" ry="7" fill="#1E293B" fillOpacity="0.14" />
          {/* 손잡이 */}
          <path
            d="M68 41 C83 41, 84 65, 68 65"
            stroke={INK}
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M68 41 C83 41, 84 65, 68 65"
            stroke="#DDD6FE"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          {/* 머그컵 몸통 (레퍼런스 3D 원통형) */}
          <path
            d="M24 31 L24 72 C24 78.5, 68 78.5, 68 72 L68 31 Z"
            fill="url(#mugBody)"
            stroke={INK}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* 윗면 림 */}
          <ellipse cx="46" cy="31" rx="22" ry="8" fill="#F8FAFC" stroke={INK} strokeWidth="1.5" />
          {/* 담긴 커피 */}
          <ellipse cx="46" cy="32" rx="18" ry="5.5" fill="url(#coffeeTop)" stroke={INK} strokeWidth="1.2" />
          {/* 은은한 김 */}
          <path d="M40 19 C38 14, 43 12, 41 7" stroke={INK} strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M51 17 C49 12, 54 10, 52 5" stroke={INK} strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case "recipe":
      return (
        <svg viewBox="0 0 108 96" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="knifeBlade" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="50%" stopColor="#CCFBF1" />
              <stop offset="100%" stopColor="#C4B5FD" />
            </linearGradient>
            <linearGradient id="knifeHandle" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#FDBA74" />
            </linearGradient>
          </defs>
          <ellipse cx="56" cy="79" rx="36" ry="7" fill="#1E293B" fillOpacity="0.12" />
          {/* 미니멀 3D 셰프 칼 (대각선 아이소메트릭) */}
          <g transform="rotate(-24 54 48)">
            {/* 칼날 */}
            <path
              d="M16 42 L68 35 L68 55 C45 57, 26 53, 16 42 Z"
              fill="url(#knifeBlade)"
              stroke={INK}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* 칼날 하이라이트 */}
            <path d="M24 44 L64 39" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
            {/* 칼자루 */}
            <rect x="68" y="38" width="28" height="11" rx="4.5" fill="url(#knifeHandle)" stroke={INK} strokeWidth="1.5" />
            <circle cx="76" cy="43.5" r="1.6" fill={INK} />
            <circle cx="87" cy="43.5" r="1.6" fill={INK} />
          </g>
        </svg>
      );

    case "restaurant":
      return (
        <svg viewBox="0 0 108 96" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="chopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FED7AA" />
              <stop offset="50%" stopColor="#FBCFE8" />
              <stop offset="100%" stopColor="#DDD6FE" />
            </linearGradient>
            <linearGradient id="restGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#CCFBF1" />
              <stop offset="100%" stopColor="#93C5FD" />
            </linearGradient>
          </defs>
          <ellipse cx="54" cy="78" rx="34" ry="7" fill="#1E293B" fillOpacity="0.12" />
          {/* 젓가락 받침대 */}
          <rect x="62" y="54" width="22" height="10" rx="4" transform="rotate(-22 73 59)" fill="url(#restGrad)" stroke={INK} strokeWidth="1.5" />
          {/* 나란히 놓인 정갈한 3D 젓가락 한 쌍 */}
          <path
            d="M16 58 L88 26 L90 31 L18 61 Z"
            fill="url(#chopGrad)"
            stroke={INK}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M22 69 L94 37 L96 42 L24 72 Z"
            fill="url(#chopGrad)"
            stroke={INK}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "coupon":
      return (
        <svg viewBox="0 0 108 96" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="ticketGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="48%" stopColor="#FBCFE8" />
              <stop offset="100%" stopColor="#BFDBFE" />
            </linearGradient>
          </defs>
          <ellipse cx="54" cy="79" rx="36" ry="7" fill="#1E293B" fillOpacity="0.12" />
          <g transform="rotate(-12 54 48)">
            <path
              d="M16 29 H92 V42 A6 6 0 0 0 92 54 V67 H16 V54 A6 6 0 0 0 16 42 Z"
              fill="url(#ticketGrad)"
              stroke={INK}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <line x1="68" y1="31" x2="68" y2="65" stroke={INK} strokeWidth="1.3" strokeDasharray="3 3" />
            {/* 바코드 라인 */}
            <rect x="26" y="38" width="2.5" height="20" fill={INK} />
            <rect x="31" y="38" width="1.5" height="20" fill={INK} />
            <rect x="35" y="38" width="3.5" height="20" fill={INK} />
            <rect x="41" y="38" width="2" height="20" fill={INK} />
            <rect x="46" y="38" width="3" height="20" fill={INK} />
            <rect x="52" y="38" width="1.5" height="20" fill={INK} />
            <rect x="56" y="38" width="3" height="20" fill={INK} />
            <circle cx="80" cy="48" r="5" fill="#FFFFFF" fillOpacity="0.7" stroke={INK} strokeWidth="1.3" />
          </g>
        </svg>
      );

    case "study":
      return (
        <svg viewBox="0 0 108 96" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="noteGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ECFDF5" />
              <stop offset="55%" stopColor="#E0E7FF" />
              <stop offset="100%" stopColor="#DDD6FE" />
            </linearGradient>
            <linearGradient id="penGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="55%" stopColor="#C4B5FD" />
              <stop offset="100%" stopColor="#93C5FD" />
            </linearGradient>
          </defs>
          <ellipse cx="54" cy="80" rx="34" ry="7" fill="#1E293B" fillOpacity="0.12" />
          {/* 3D 노트 */}
          <rect x="22" y="22" width="52" height="54" rx="7" fill="url(#noteGrad)" stroke={INK} strokeWidth="1.5" />
          <line x1="32" y1="36" x2="62" y2="36" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
          <line x1="32" y1="46" x2="62" y2="46" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
          <line x1="32" y1="56" x2="50" y2="56" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
          {/* 입체 만년필 */}
          <g transform="rotate(34 74 52)">
            <rect x="66" y="20" width="11" height="44" rx="5" fill="url(#penGrad)" stroke={INK} strokeWidth="1.5" />
            <path d="M66 64 L71.5 76 L77 64 Z" fill="#F8FAFC" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
            <line x1="71.5" y1="68" x2="71.5" y2="75" stroke={INK} strokeWidth="1.2" />
          </g>
        </svg>
      );

    case "vault":
      return (
        <svg viewBox="0 0 100 96" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="lockBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="45%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <linearGradient id="lockShackle" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
          </defs>
          <ellipse cx="50" cy="82" rx="28" ry="6.5" fill="#1E293B" fillOpacity="0.18" />
          {/* 자물쇠 고리 */}
          <path
            d="M34 44 V31 C34 21, 66 21, 66 31 V44"
            stroke={INK}
            strokeWidth="9"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M34 44 V31 C34 21, 66 21, 66 31 V44"
            stroke="url(#lockShackle)"
            strokeWidth="5.5"
            strokeLinecap="round"
            fill="none"
          />
          {/* 메탈릭 3D 자물쇠 몸통 */}
          <rect x="24" y="41" width="52" height="36" rx="10" fill="url(#lockBody)" stroke={INK} strokeWidth="1.6" />
          <circle cx="50" cy="56" r="4.5" fill="#1E293B" />
          <path d="M48.5 58 L47.5 67 H52.5 L51.5 58 Z" fill="#1E293B" />
        </svg>
      );
  }
}
