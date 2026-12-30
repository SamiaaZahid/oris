import React from "react";

export function OrisLogo({
  size = "md",
  inverted = false,
}: {
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
}) {
  const iconSize = size === "sm" ? 22 : size === "lg" ? 32 : 26;
  const textClass =
    size === "sm"
      ? "text-lg"
      : size === "lg"
      ? "text-2xl"
      : "text-xl";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle
          cx="16"
          cy="16"
          r="13"
          stroke={inverted ? "#E1EAEB" : "currentColor"}
          strokeWidth="2.2"
        />
        <path
          d="M16 7.5C20.6944 7.5 24.5 11.3056 24.5 16C24.5 18.8 23.1 21.3 20.9 22.8"
          stroke="#63899A"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M16 24.5C11.3056 24.5 7.5 20.6944 7.5 16C7.5 13.2 8.9 10.7 11.1 9.2"
          stroke={inverted ? "#A3BBC4" : "currentColor"}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="16" cy="16" r="2.5" fill="#63899A" />
      </svg>
      <span
        className={`font-sans font-semibold tracking-tight ${textClass} ${
          inverted ? "text-[#E1EAEB]" : "text-[#101C25] dark:text-[#E1EAEB]"
        }`}
      >
        oris<span className="text-[#63899A]">.</span>
      </span>
    </span>
  );
}
