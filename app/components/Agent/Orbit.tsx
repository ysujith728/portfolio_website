import { memo } from "react";

export const Orbit = memo(function Orbit() {
  return (
    <div className="orbit" aria-hidden="true">
      <svg viewBox="-250 -250 500 500" fill="none" stroke="currentColor">
        <circle r="225" opacity=".22" />
        <circle r="218" strokeWidth="6" strokeDasharray="1 6.134" opacity=".48" />
        <circle r="200" opacity=".24" />
        <circle r="197" strokeWidth="2" strokeDasharray="68 14 4 18 85 120.45" opacity=".68" transform="rotate(-32)" />
        <circle r="174" strokeDasharray="2 5" opacity=".26" />
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={"rotate(" + i * 30 + ")"}>
            <path d="M0 -211V-226" opacity=".8" />
            {i % 3 === 0 && <path d="M-4 -236L0 -230 4 -236Z" fill="currentColor" />}
          </g>
        ))}
        <path d="M-235 0H-185M185 0H235" opacity=".55" />
      </svg>
      <div className="platform"><i /><i /><i /></div>
    </div>
  );
});
