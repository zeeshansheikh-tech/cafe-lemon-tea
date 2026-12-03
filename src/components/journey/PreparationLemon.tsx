// The hanging photograph is the uncut pose. The two turntables are rendered
// from that same peel profile, with a shared cross-section at source row 190.
export function PreparationLemon() {
  return (
    <svg viewBox="0 0 247 362" width="247" height="362" data-fruit-sway aria-hidden="true">
      <image href="/hero/lemon.webp" width="247" height="362" data-whole="" />
      <g transform="translate(124 190)">
        {(["stem", "tip"] as const).map((side) => (
          <g key={side} data-half={side} visibility="hidden">
            <svg x="-128" y={side === "stem" ? -202 : -83} width="256" height="288"
              viewBox="0 0 256 288" overflow="hidden" data-turntable="">
              <image href={`/journey/lemon-${side}-turn.webp`} width="2048" height={side === "stem" ? 1440 : 1728} />
            </svg>
          </g>
        ))}
      </g>
    </svg>
  );
}
