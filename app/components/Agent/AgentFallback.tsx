// Sized to match the WebGL model so the rest of the console never moves while it loads.
export function AgentFallback() {
  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" role="img" aria-label="Aegis robot">
      <defs>
        <linearGradient id="ceramic" x2="0.3" y2="1">
          <stop stopColor="#fff" /><stop offset=".48" stopColor="#ccdcef" />
          <stop offset=".84" stopColor="#739cbc" /><stop offset="1" stopColor="#59dbff" />
        </linearGradient>
        <linearGradient id="glass" x2="0" y2="1">
          <stop stopColor="#193048" /><stop offset=".65" stopColor="#020818" /><stop offset="1" stopColor="#09263d" />
        </linearGradient>
      </defs>
      <g fill="url(#ceramic)">
        <rect x="106" y="73" width="188" height="68" rx="24" />
        <rect x="115" y="45" width="170" height="121" rx="47" />
        <rect x="116" y="56" width="168" height="91" rx="38" fill="url(#glass)" stroke="#24384b" strokeWidth="5" />
        <g fill="#67f5ff">
          <rect x="165" y="84" width="12" height="28" rx="5" />
          <rect x="223" y="84" width="12" height="28" rx="5" />
          <rect x="164" y="132" width="72" height="2" />
        </g>
        <rect x="164" y="161" width="72" height="169" rx="21" fill="#122536" />
        <rect x="150" y="279" width="100" height="41" rx="16" />
        <rect x="134" y="178" width="132" height="92" rx="26" />
        <circle cx="200" cy="224" r="24" fill="#09253c" stroke="#33516a" strokeWidth="4" />
        <circle cx="200" cy="224" r="16" fill="none" stroke="#36ecff" strokeWidth="4" />
        <circle cx="200" cy="224" r="7" fill="white" />
        {[-1,1].map(sign => (
          <g key={sign} transform={"translate(" + (200 + sign * 80) + " 204) rotate(" + -sign * 15 + ")"}>
            <rect x="-15" y="0" width="30" height="155" rx="12" fill="#193249" />
            <rect x="-24" y="-24" width="48" height="49" rx="18" />
            <rect x="-19" y="75" width="38" height="56" rx="13" />
            <path d="M-16 135H16" stroke="#54f4ff" strokeWidth="3" />
          </g>
        ))}
      </g>
    </svg>
  );
}
