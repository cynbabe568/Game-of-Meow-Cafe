const wrap = (inside: string) =>
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 120 120"><g stroke="#60392d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="#fff6df"><ellipse cx="60" cy="110" rx="49" ry="7" stroke="none" fill="#783820" opacity=".23"/>${inside}</g></svg>`,
  );
export const furniture = [
  '<path fill="#82b66b" d="M60 69Q-19 40 19 25Q42 21 55 52Q24 -3 64 6Q87 10 67 53Q91 11 108 36Q114 56 60 69Z"/><path fill="#e58862" d="M30 64H90L81 108H39Z"/><path d="M27 62h66v11H27Z"/>',
  '<path fill="#cd8650" d="M6 46h22v47H6Zm86 0h22v47H92ZM51 63h18v44H51Z"/><ellipse cx="60" cy="60" rx="47" ry="16" fill="#ffce89"/>',
  '<rect x="14" y="38" width="92" height="67" rx="15"/><rect fill="#ffa490" x="5" y="67" width="110" height="38" rx="11"/><rect x="21" y="67" width="78" height="23" rx="8"/>',
  '<path fill="#dda668" d="M26 108V12H40V108M79 108V52H93V108"/><path d="M8 7h65v12H8Zm43 36h59v12H51ZM9 98h102v12H9Z"/><circle cx="32" cy="72" r="23" fill="#daa161"/><circle cx="32" cy="72" r="13" fill="#60392d"/>',
  '<path fill="#734936" d="M13 28H107V108H95V85H25V108H13Z"/><path d="M8 58H112V76H8Z"/><path stroke-width="6" d="M20 58v9m10-9v9m20-9v9m10-9v9m10-9v9m20-9v9m10-9v9"/>',
].map(wrap);
