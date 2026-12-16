import { homepageGhostBody } from "@/components/ghost-shape";

export function ContactIllustration() {
  return (
    <svg viewBox="0 0 584 394" fill="none" aria-hidden="true" focusable="false">
      <ellipse cx="284" cy="194" rx="254" ry="143" transform="rotate(-13 284 194)" stroke="#d0dfc8" />
      <ellipse cx="289" cy="192" rx="244" ry="149" transform="rotate(12 289 192)" stroke="#c6d9c0" strokeDasharray="3 7" />
      <ellipse cx="285" cy="332" rx="257" ry="32" fill="#d5e5ce" opacity=".55" />
      <ellipse cx="178" cy="318" rx="98" ry="17" fill="#688459" opacity=".16" />
      <ellipse cx="407" cy="315" rx="66" ry="10" fill="#688459" opacity=".12" />

      <g transform="translate(176 210) scale(12.4)" shapeRendering="crispEdges">
        <path d={homepageGhostBody} fill="#ec6965" stroke="#50332f" strokeWidth=".32" />
        <path d="M-10-3h2v7h2v2h3v2h-3V6h-4zM-3 6h6v2h-6zM6 4h4v4H6z" fill="#cf4f50" />
        <path d="M-4-9h7v1h-7v2h-2v2h-2v-3h2v-2z" fill="#ff9b90" />
        <path d="M-4-4h5v6h-5zM3-4h5v6H3z" fill="#fff7ed" />
        <path d="M-1-3h2v4h-2zM6-3h2v4H6z" fill="#26362f" />
        <path d="M0 4h4v1H0z" fill="#963833" />
      </g>

      <CarrierPigeon />
      <path d="M311 134h18m-24 11h13m172 4h24m-12 12h14" stroke="#b3c9b0" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function ContactPigeonIcon({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="337 119 185 215" fill="none" aria-hidden="true" focusable="false">
      <CarrierPigeon />
    </svg>
  );
}

function CarrierPigeon() {
  return (
    <g>
      <g stroke="#31463e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M443 202c20-5 41-9 64-7-5 6-14 10-23 13l28 2c-7 9-24 15-35 15l21 8c-15 9-40 7-63-4Z" fill="#718079" />
        <path d="m414 259-3 24m0 0-9 4m9-4 9 2m18-27-1 18 10 5m-10-5-7 5" stroke="#9b534c" strokeWidth="3.5" />
        <path d="M387 196c10-15 13-38 37-52 15-10 33-15 54-19-4 8-11 13-21 20l22-5c-7 11-22 20-30 23l24-4c-9 13-26 26-46 34l-19 9Z" fill="#acbcb7" />
        <path d="M363 170c-2-12 5-24 18-27 15-4 30 4 33 18l3 15c12 6 34 8 51 24 11 10 12 23 3 35-12 17-39 24-66 16-32-9-47-37-41-57l6-17Z" fill="#d2ddd9" />
        <path d="M363 178c8-1 14 2 17 10 10-5 19-4 27-1-4-8-4-19-7-23-8-8-19-9-28-5-4 3-7 9-9 19Z" fill="#7f9b93" stroke="none" />
        <path d="M372 185c8-7 21-9 30-4 0 7 3 11 6 16-13 9-28 8-42 5Z" fill="#9b9ba9" stroke="none" />
        <path d="M366 165c8-5 14-13 26-11" stroke="#e9f1eb" strokeWidth="2" />
        <path d="m364 173-18 7 18 5 5-7Z" fill="#be7866" />
        <circle cx="378" cy="167" r="3.25" fill="#2a3b33" stroke="none" />
        <path d="M407 195c12-5 29 1 43 12 10 8 14 15 13 22-18 5-40 1-56-8-13-7-15-20 0-26Z" fill="#a2b3ad" />
        <path d="M418 201c-2 7 3 15 8 19m6-14c-1 5 2 10 7 14" stroke="#657d75" strokeWidth="3" />
        <path d="M396 231c13 11 34 16 53 13" stroke="#eaf1ed" />
      </g>

      <path d="M411 278c-3 9-7 12-10 17m6-15 9 1" stroke="#ad4f4b" strokeWidth="2" strokeLinecap="round" />
      <g transform="translate(389 301) rotate(-12)">
        <rect x="-28" y="-14" width="56" height="34" rx="5" fill="#fff9e8" stroke="#605343" strokeWidth="2" />
        <path d="m-26 17 17-14m35 14L9 3m-35-14L-3 6a5 5 0 0 0 6 0L26-11" stroke="#ac9480" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M16-15v36" stroke="#ad4f4b" strokeWidth="2" />
        <path d="M16-15c-10-2-11-8-5-7 2 0 4 4 5 7 2-3 6-7 9-5 5 4-4 5-9 5Z" stroke="#ad4f4b" strokeWidth="1.8" strokeLinejoin="round" />
      </g>
    </g>
  );
}
