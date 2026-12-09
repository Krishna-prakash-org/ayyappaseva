import React from "react";

export function SectionHeader({
  tag,
  title,
  subtitle,
  dark = false,
  align = "center",
}: {
  tag: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
  align?: "center" | "left";
}) {
  const isLeft = align === "left";
  return (
    <div className={isLeft ? "text-left mb-10" : "text-center max-w-3xl mx-auto mb-12"}>
      <span
        className={`inline-block text-xs font-semibold tracking-[0.18em] uppercase mb-2.5 ${
          dark ? "text-[#E6C674]" : "text-[#936B1E]"
        }`}
      >
        {tag}
      </span>
      <h2
        className={`font-display text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight ${
          dark ? "text-[#FAF4E8]" : "text-[#4A0E17]"
        }`}
      >
        {title}
      </h2>
      {!isLeft && (
        <div className="temple-divider my-4">
          <span className="text-[#C89B3C] text-sm">❖</span>
        </div>
      )}
      {subtitle && (
        <p
          className={`mt-2 text-sm sm:text-base leading-relaxed ${
            dark ? "text-[#FAF4E8]/80" : "text-[#4E3121]"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
