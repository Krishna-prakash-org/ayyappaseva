import React from "react";

export function TempleLogo({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Ayyappa Swamy Temple Crest"
    >
      <circle
        cx="32"
        cy="32"
        r="30"
        fill="#3A0A12"
        stroke="#D4AF37"
        strokeWidth="2"
      />
      <circle
        cx="32"
        cy="32"
        r="26"
        stroke="#C89B3C"
        strokeOpacity="0.45"
        strokeWidth="0.75"
      />
      {/* Kalasam & Tiered Roof */}
      <path d="M32 10 L35 16 H29 Z" fill="#F1D58D" />
      <path
        d="M17 26 L32 16 L47 26 Z"
        fill="#5C1320"
        stroke="#E6C674"
        strokeWidth="1.5"
      />
      <path
        d="M13 33 L32 23 L51 33 Z"
        fill="#4A0E17"
        stroke="#D4AF37"
        strokeWidth="1.5"
      />
      {/* Sacred Lamp Flame inside Sanctum */}
      <rect
        x="21"
        y="33"
        width="22"
        height="13"
        fill="#24050A"
        stroke="#C89B3C"
        strokeWidth="1.2"
      />
      <path
        d="M32 35 C34.5 38.5 33.8 41.2 32 42 C30.2 41.2 29.5 38.5 32 35 Z"
        fill="#F59E0B"
      />
      {/* 18 Steps Motif */}
      <path
        d="M18 49 H46 M16 52 H48 M14 55 H50"
        stroke="#E6C674"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
