export default function Art({ id }: { id: number }) {
  const tile = (
    x: number,
    y: number,
    angle: number,
    label: string,
    color: string,
    ink = 'white',
  ) => (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <rect
        x="-33"
        y="-28"
        width="66"
        height="66"
        rx="13"
        fill="#372545"
        opacity=".32"
      />
      <rect x="-33" y="-33" width="66" height="66" rx="13" fill={color} />
      <path
        d="M-26 -18 Q-26 -27 -16 -27 H13"
        stroke="white"
        strokeWidth="4"
        opacity=".4"
        fill="none"
        strokeLinecap="round"
      />
      <text
        textAnchor="middle"
        y="17"
        fontSize="46"
        fontWeight="1000"
        fill={ink}
      >
        {label}
      </text>
    </g>
  );
  const card = (x: number, angle: number, heart: boolean) => (
    <g transform={`translate(${x} 70) rotate(${angle})`}>
      <rect x="-34" y="-46" width="68" height="96" rx="11" fill="#9076bb" />
      <rect x="-34" y="-50" width="68" height="96" rx="11" fill="white" />
      {heart ? (
        <path
          fill="#ef4261"
          d="M0 21 C-54 -13 -12 -37 0 -16 C14 -37 53 -12 0 21"
        />
      ) : (
        <rect x="-28" y="-44" width="56" height="84" rx="7" fill="url(#dots)" />
      )}
    </g>
  );
  return (
    <svg className="art" aria-hidden viewBox="0 0 300 144">
      <ellipse cx="150" cy="126" rx="78" ry="7" fill="#402a60" opacity=".11" />
      {[
        [48, 69, 1],
        [243, 41, 1.3],
        [222, 102, 0.8],
        [77, 25, 0.7],
      ].map(([x, y, k]) => (
        <path
          key={x}
          transform={`translate(${x} ${y}) scale(${k})`}
          fill="white"
          d="M0 -12 Q2 -2 10 0 Q2 2 0 12 Q-2 2 -10 0 Q-2 -2 0 -12"
        />
      ))}
      <g fill="currentColor" opacity=".5">
        <circle cx="63" cy="100" r="4" />
        <circle cx="211" cy="18" r="4" />
        <circle cx="250" cy="83" r="3" />
      </g>
      {
        [
          <g>
            <path fill="#e88a16" d="M147 87a42 40 0 1 1 59 14l10 19 -32 -11Z" />
            <circle cx="181" cy="65" r="42" fill="#ffbf29" />
            <path
              d="m183 66 9 10 17 -23"
              fill="none"
              stroke="white"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path fill="#2354ac" d="M104 109a51 49 0 1 1 22 6l-34 13Z" />
            <ellipse cx="127" cy="61" rx="51" ry="49" fill="#3779e8" />
            <text
              x="107"
              y="87"
              transform="rotate(-10 127 61)"
              fontSize="78"
              fontWeight="1000"
              fill="white"
            >
              ?
            </text>
          </g>,
          <g>
            <defs>
              <pattern
                id="dots"
                width="14"
                height="14"
                patternUnits="userSpaceOnUse"
              >
                <rect width="14" height="14" fill="#794ecc" />
                <path d="M7 1 13 7 7 13 1 7Z" fill="#aa88ed" />
              </pattern>
            </defs>
            {card(123, -16, false)}
            {card(173, 13, true)}
          </g>,
          <g>
            {tile(102, 76, -13, 'A', '#ef6245')}
            {tile(194, 77, 13, 'C', '#128974')}
            {tile(149, 54, 3, 'B', '#ffbd2c', '#642f15')}
          </g>,
          <g>
            {tile(113, 65, -12, '+', '#148c71')}
            {tile(188, 56, 12, '−', '#3781da')}
            {tile(159, 92, 5, '=', '#ffb825', '#633512')}
          </g>,
          <g
            transform="translate(150 71) rotate(-8)"
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          >
            <path
              stroke="#92503a"
              d="M-21 -54V54 M21 -54V54 M-60 -19H60 M-60 19H60"
            />
            {[-40, 0, 40].map((x) => (
              <path
                key={x}
                transform={`translate(${x} ${x * 0.92})`}
                stroke="#e44636"
                d="M-10 -10 10 10 M10 -10 -10 10"
              />
            ))}
            <circle cx="40" cy="-37" r="12" stroke="#2374b2" />
            <circle cx="-40" cy="0" r="12" stroke="#2374b2" />
          </g>,
          <g>
            {tile(93, 87, -9, '1', '#3378d6')}
            {tile(207, 86, 10, '3', '#e34e76')}
            {tile(150, 49, 0, '2', '#8051c9')}
          </g>,
          <g transform="translate(150 70) rotate(-8)">
            <rect
              x="-64"
              y="-63"
              width="128"
              height="132"
              rx="12"
              fill="#71371c"
            />
            <rect
              x="-64"
              y="-65"
              width="128"
              height="128"
              rx="12"
              fill="#aa5b2c"
            />
            {[1, 1, 0, 1, 2, 2, 1, 2, 2].map((n, i) => (
              <g
                key={i}
                transform={`translate(${(i % 3) * 38 - 38} ${Math.floor(i / 3) * 38 - 38})`}
              >
                <rect
                  x="-18"
                  y="-18"
                  width="36"
                  height="36"
                  rx="5"
                  fill={n === 1 ? '#158267' : n === 2 ? '#ee9131' : '#ffe7bb'}
                />
                {n > 0 && (
                  <path
                    d="M-14 11V-14H14"
                    stroke="#ffffff77"
                    strokeWidth="4"
                    fill="none"
                  />
                )}
              </g>
            ))}
          </g>,
        ][id]
      }
    </svg>
  );
}
