/** Small editorial illustrations, not measured data. */
export function InternshipIllustration({ slug }: { slug: string }) {
  return (
    <svg className="internship-illustration" viewBox="0 0 152 70" fill="none" stroke="currentColor" aria-hidden="true">
      {slug === "iosf" ? (
        <>
          <g strokeWidth=".8" opacity=".52">
            {[8, 21, 35, 49, 62].map((y) => (
              <path key={y} d={`M5 ${y} C41 ${y} 38 35 75 35 S108 ${70-y} 147 ${70-y}`} />
            ))}
            <path d="M75 35C100 35 112 7 147 8M75 35C100 35 112 63 147 62M5 35C45 35 35 9 75 9S109 35 147 35M5 35C45 35 35 61 75 61S109 35 147 35" />
          </g>
          <path strokeWidth="1.8" d="M5 49C41 49 38 35 75 35S108 8 147 8" />
          <g fill="currentColor" stroke="none">
            <circle cx="5" cy="49" r="2.7" /><circle cx="75" cy="35" r="3" /><circle cx="147" cy="8" r="3" />
          </g>
          <circle cx="75" cy="35" r="8" />
          <circle cx="75" cy="35" r="16" strokeDasharray="1 3" opacity=".7" />
        </>
      ) : (
        <>
          <path d="M3 35H149" opacity=".5" />
          {Array.from({ length: 49 }, (_, i) => {
            const x = 4 + i * 3;
            const h = 1 + (30 * Math.exp(-(((i - 15) / 5) ** 2)) + 22 * Math.exp(-(((i - 31) / 6) ** 2))) * (.35 + .65 * Math.abs(Math.cos(i * 1.07)));
            return <path key={i} d={`M${x} ${(35-h).toFixed(1)} V${(35+h).toFixed(1)}`} strokeWidth="1.5" strokeLinecap="round" />;
          })}
        </>
      )}
    </svg>
  );
}
