import { BrandMark } from './BrandMark';

export function AuthBackdropVisual() {
  return (
    <div className="auth-grid-surface relative hidden lg:flex lg:flex-col lg:justify-between overflow-hidden bg-[#081226] border-r border-[#182C54] p-12">
      {/* Seamless geometric radar arcs and corridor vectors */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 960"
        className="pointer-events-none absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="sg-lane" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.06" />
          </linearGradient>
        </defs>

        <circle cx="580" cy="280" r="145" fill="none" stroke="#38BDF8" strokeOpacity="0.22" strokeWidth="1" />
        <circle cx="580" cy="280" r="245" fill="none" stroke="#3B82F6" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="6 8" />
        <circle cx="580" cy="280" r="355" fill="none" stroke="#2563EB" strokeOpacity="0.11" strokeWidth="1" />

        <path
          d="M -60 760 C 180 620, 340 500, 580 280 C 660 215, 730 140, 840 40"
          fill="none"
          stroke="url(#sg-lane)"
          strokeWidth="2"
        />
        <path
          d="M 20 860 C 240 690, 400 540, 620 320 C 700 245, 760 180, 860 90"
          fill="none"
          stroke="#2563EB"
          strokeOpacity="0.24"
          strokeWidth="1.25"
        />

        <circle cx="580" cy="280" r="4.5" fill="#38BDF8" />
        <circle cx="385" cy="452" r="3.5" fill="#60A5FA" fillOpacity="0.8" />
        <circle cx="215" cy="592" r="3" fill="#60A5FA" fillOpacity="0.5" />
      </svg>

      {/* Top Brand */}
      <div className="relative z-10">
        <BrandMark />
      </div>

      {/* Central Value Proposition */}
      <div className="relative z-10 max-w-md space-y-6 my-auto py-10">
        <p className="text-xs font-medium tracking-wide text-[#38BDF8]">
          Vehicle Safety &amp; Emergency Response Platform
        </p>
        <h2 className="font-display text-4xl font-semibold leading-[1.15] tracking-tight text-white">
          Structured accident detection and rapid dispatch coordination.
        </h2>
        <p className="text-sm leading-relaxed text-[#A5B8D8]">
          SAFEGUARD unites in-vehicle driving focus, emergency contact escalation, trauma center
          directories, and incident records in a Firebase integration-ready architecture.
        </p>

        <div className="grid grid-cols-2 gap-6 pt-4 border-t border-[#1D3564]">
          <div>
            <p className="font-display text-lg font-semibold text-white">10 Modules</p>
            <p className="text-xs text-[#8DA4C8] mt-1">
              Cockpit, monitoring, contacts, hospitals, police, and logs
            </p>
          </div>
          <div>
            <p className="font-display text-lg font-semibold text-white">Firebase Ready</p>
            <p className="text-xs text-[#8DA4C8] mt-1">
              Clean Auth &amp; Firestore service layer with local demo mode
            </p>
          </div>
        </div>
      </div>

      {/* Footer Attribution */}
      <div className="relative z-10 flex items-center justify-between text-xs text-[#8DA4C8] border-t border-[#182C54] pt-5">
        <span>SAFEGUARD – Smart Accident Detection System</span>
        <span>Developer: Vishnu Vardhan</span>
      </div>
    </div>
  );
}
