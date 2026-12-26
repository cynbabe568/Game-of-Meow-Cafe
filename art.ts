const wrap = (inside: string) =>
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 120 120"><g stroke="#60392d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="#fff6df"><ellipse cx="60" cy="110" rx="49" ry="7" stroke="none" fill="#783820" opacity=".23"/>${inside}</g></svg>`,
  );
export function kitten(i: number, pose = "idle") {
  const sleep = pose === "sleep" || pose === "blink" || pose === "happy";
  const step = Number(pose.at(-1)) || 0;
  const dx = [0, 9, 0, -9, 0][step];
  const tail = pose === "tail" ? -23 : pose === "happy" ? -15 : dx;
  const fur = ["#ffb351", "#534754", "#fff9ea", "#fff1d4"][i],
    dark = i === 1 ? "#fff7bf" : "#543028";
  return wrap(`<g fill="${fur}"><path transform="rotate(${tail} 85 95)" d="M77 101Q116 113 114 76C114 61 98 63 100 77Q104 91 83 87Z"/>
<ellipse cx="58" cy="87" rx="34" ry="24"/>
<path d="M16 49Q14 5 24 10L45 25Q59 21 73 25L94 10Q103 6 100 50C119 98 -4 99 16 49Z"/></g>
<path fill="#ff9993" stroke="none" d="M23 39L24 19L37 29M82 29L94 19L94 39"/>
${i === 0 ? '<path stroke="#de782b" stroke-width="5" d="M47 28l3 8m8-9v12m11-11l-3 8"/>' : i === 2 ? '<path fill="#ab8170" stroke="none" d="M22 54Q30 34 56 39L50 65Q22 80 22 54M95 54Q83 34 60 39L66 65Q96 80 95 54"/>' : i === 3 ? '<circle cx="37" cy="47" r="17" fill="#f9a559" stroke="none"/>' : ""}
<path stroke="${dark}" d="M48 62q5 8 10 0q5 8 10 0M56 59h4" fill="none"/>
<g stroke="${dark}" stroke-width="${sleep ? 3 : 7}"><path d="${sleep ? "M32 52q6 7 12 0M72 52q6 7 12 0" : "M38 50v3M78 50v3"}"/></g>
<path stroke="#ff9993" stroke-width="5" d="M25 62h7m52 0h7"/>
<path transform="translate(${dx} ${step === 2 ? -10 : 0})" d="M34 100q-8 14 7 12q13 1 9-13"/><path transform="translate(${-dx} ${step === 4 ? -10 : 0})" d="M66 99q-4 14 9 13q15 2 7-12"/>
<path fill="#ee7564" d="M39 82Q60 88 79 82L77 89Q58 95 41 89Z"/><circle cx="58" cy="92" r="5" fill="#ffda58"/>`);
}
export function visitor(i: number, pose: string) {
  const step = Number(pose.at(-1)) || 0;
  const dx = [0, 12, 0, -12, 0][step];
  const hair = ["#915538", "#484045", "#bb7750", "#6d525a"][i];
  return wrap(`<path fill="${hair}" d="M22 88Q-1 8 59 9Q114 6 99 89Z"/>
<path stroke-width="9" d="M47 99l${dx} ${step === 2 ? 3 : 11}h-5M73 99l${-dx} ${step === 4 ? 3 : 11}h-5"/>
<path fill="${["#f99886", "#8fc7bc", "#ffcc65", "#b897c9"][i]}" d="M41 68Q20 79 29 92L38 87L33 104H87L82 87L91 92Q100 79 79 68Z"/>
<path d="M44 73Q52 94 60 78Q68 94 76 73"/>
<ellipse cx="60" cy="51" rx="36" ry="26" fill="#ffe0bd"/>
<path fill="${hair}" d="M22 52Q19 11 60 13Q100 13 97 51Q77 46 66 31L70 44Q53 44 46 34Q38 48 22 52Z"/>
<path stroke-width="5" d="${pose === "blink" ? "M40 54h8m24 0h8" : "M44 53v2m32-2v2"}"/><path d="M56 62q4 5 8 0" fill="none"/>
<path stroke="#fa9f92" stroke-width="5" d="M34 61h5m42 0h5"/>
${i === 1 ? "" : `<path fill="${i === 3 ? "#cb9be4" : "#ffc56a"}" d="M14 32Q18 6 61 6Q97 6 105 31Q70 23 14 32Z"/><path d="M58 6V2"/>`}`);
}
export const furniture = [
  '<path fill="#82b66b" d="M60 69Q-19 40 19 25Q42 21 55 52Q24 -3 64 6Q87 10 67 53Q91 11 108 36Q114 56 60 69Z"/><path fill="#e58862" d="M30 64H90L81 108H39Z"/><path d="M27 62h66v11H27Z"/>',
  '<path fill="#cd8650" d="M6 46h22v47H6Zm86 0h22v47H92ZM51 63h18v44H51Z"/><ellipse cx="60" cy="60" rx="47" ry="16" fill="#ffce89"/>',
  '<rect x="14" y="38" width="92" height="67" rx="15"/><rect fill="#ffa490" x="5" y="67" width="110" height="38" rx="11"/><rect x="21" y="67" width="78" height="23" rx="8"/>',
  '<path fill="#dda668" d="M26 108V12H40V108M79 108V52H93V108"/><path d="M8 7h65v12H8Zm43 36h59v12H51ZM9 98h102v12H9Z"/><circle cx="32" cy="72" r="23" fill="#daa161"/><circle cx="32" cy="72" r="13" fill="#60392d"/>',
  '<path fill="#734936" d="M13 28H107V108H95V85H25V108H13Z"/><path d="M8 58H112V76H8Z"/><path stroke-width="6" d="M20 58v9m10-9v9m20-9v9m10-9v9m10-9v9m20-9v9m10-9v9"/>',
].map(wrap);
