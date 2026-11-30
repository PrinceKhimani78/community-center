"use client";

import React from "react";

interface AppLoadingProps {
  message?: string;
  submessage?: string;
  fullScreen?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export default function AppLoading({
  message = "Loading...",
  submessage,
  fullScreen = true,
  size = "md",
  className = "",
}: AppLoadingProps) {
  // Dimensions for circle-only geometry
  const dimensions = {
    sm: {
      wrapper: "w-24 h-24",
      badge: "w-16 h-16",
      logo: "w-14 h-14",
      strokeTrack: 3,
      strokeSpin: 3.5,
      strokeDash: 1.2,
      textSize: "text-[12.5px]",
      subSize: "text-[10.5px]",
    },
    md: {
      wrapper: "w-32 h-32 sm:w-36 sm:h-36",
      badge: "w-22 h-22 sm:w-24 sm:h-24",
      logo: "w-20 h-20 sm:w-22 sm:h-22",
      strokeTrack: 3.5,
      strokeSpin: 4,
      strokeDash: 1.5,
      textSize: "text-[14px]",
      subSize: "text-[12px]",
    },
    lg: {
      wrapper: "w-40 h-40 sm:w-44 sm:h-44",
      badge: "w-28 h-28 sm:w-30 sm:h-30",
      logo: "w-24 h-24 sm:w-26 sm:h-26",
      strokeTrack: 4,
      strokeSpin: 4.5,
      strokeDash: 1.8,
      textSize: "text-[15.5px]",
      subSize: "text-[13px]",
    },
  }[size];

  const content = (
    <div className={`flex flex-col items-center justify-center select-none ${className}`}>
      {/* Pure Circle Container with Golden Circular Ring Effect */}
      <div className={`relative ${dimensions.wrapper} flex items-center justify-center`}>
        {/* Ambient Circular Glow */}
        <div
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(226,181,68,0.28) 0%, rgba(11,42,91,0.06) 65%, transparent 75%)",
          }}
          aria-hidden="true"
        />

        {/* Circular Outer Breathing Halo (Circle Form Only) */}
        <div
          className="absolute -inset-1.5 sm:-inset-2 rounded-full border border-[#E2B544]/35 animate-pulse pointer-events-none"
          aria-hidden="true"
        />

        {/* Outer Counter-Rotating Dashed Circle */}
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 w-full h-full animate-spin pointer-events-none"
          style={{ animationDuration: "5s", animationDirection: "reverse" }}
          aria-hidden="true"
        >
          <circle
            cx="50"
            cy="50"
            r="48"
            fill="none"
            stroke="#C9971C"
            strokeWidth={dimensions.strokeDash}
            strokeDasharray="4 7"
            strokeOpacity="0.45"
          />
        </svg>

        {/* Main Smooth Rotating Circular Arc Spinner */}
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 w-full h-full animate-spin pointer-events-none"
          style={{ animationDuration: "1.4s" }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="loadingGoldRing" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C9971C" stopOpacity="0.1" />
              <stop offset="40%" stopColor="#E2B544" stopOpacity="0.75" />
              <stop offset="75%" stopColor="#FFF2BF" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#E2B544" stopOpacity="1" />
            </linearGradient>
          </defs>

          {/* Circular Background Track */}
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="#E8DCB8"
            strokeWidth={dimensions.strokeTrack}
            strokeOpacity="0.55"
          />

          {/* Smooth Golden Spinning Arc */}
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="url(#loadingGoldRing)"
            strokeWidth={dimensions.strokeSpin}
            strokeLinecap="round"
            strokeDasharray="85 180"
          />
        </svg>

        {/* Pure Circular Logo Badge */}
        <div
          className={`relative ${dimensions.badge} rounded-full bg-white shadow-xl flex items-center justify-center border-2 border-[#E2B544]/70 p-1.5 z-10 overflow-hidden`}
          style={{
            boxShadow:
              "0 10px 25px -5px rgba(11, 42, 91, 0.18), 0 8px 10px -6px rgba(201, 151, 28, 0.2)",
          }}
        >
          <img
            src="/loading-logo.png"
            alt="Valibhoy Community Centre"
            width={120}
            height={120}
            className={`${dimensions.logo} rounded-full object-contain pointer-events-none select-none`}
            loading="eager"
            decoding="sync"
          />
        </div>
      </div>

      {/* Optional Circular Branded Caption */}
      {message && (
        <div className="mt-4 sm:mt-5 text-center px-4">
          <p
            className={`${dimensions.textSize} font-extrabold text-[#0B2A5B] tracking-tight notranslate animate-pulse`}
            style={{ fontFamily: "var(--font-poppins), 'Poppins', sans-serif" }}
          >
            {message}
          </p>
          {submessage ? (
            <p className={`${dimensions.subSize} text-[#8A6510] font-medium mt-0.5`}>
              {submessage}
            </p>
          ) : (
            <p
              lang="gu"
              className={`${dimensions.subSize} text-[#15803D] font-semibold mt-0.5 notranslate`}
              style={{ fontFamily: "var(--font-gujarati), 'Noto Sans Gujarati', sans-serif" }}
            >
              હાજી મોહમ્મદ યુનુસ વલીભોય કોમ્યુનિટી સેન્ટર
            </p>
          )}
        </div>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div
        role="status"
        aria-live="polite"
        style={{
          backgroundColor: "#FAF5EB",
          backgroundImage:
            "radial-gradient(ellipse at center, #FAF5EB 0%, #F5EDE0 70%, #EFE4CC 100%)",
        }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 min-h-dvh w-full"
      >
        {content}
      </div>
    );
  }

  return (
    <div role="status" aria-live="polite" className="w-full py-12 flex justify-center items-center">
      {content}
    </div>
  );
}
