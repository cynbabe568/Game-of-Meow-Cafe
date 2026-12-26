# Painted characters

The active pack is meow-cafe-assets-v2.zip. The game uses the extracted, transparent **WebP** files in [public/assets](../public/assets). The supplied README also describes source art outside this archive. The shipped archive contains 54 WebPs and the README.

| In-game ID | File prefix | Role |
| --- | --- | --- |
| cat0 | cat-naihuang | 奶黄 · Marmalade |
| cat1 | cat-zhima | 芝麻 · Sesame |
| cat2 | cat-xueqiu | 雪球 · Snowball |
| cat3 | cat-mashu | 麻薯 · Mochi |
| guest0–2 | visitor-1 through visitor-3 | Regulars |
| guest3 | visitor-4 | Special visitor |

Each prefix takes -idle.webp and -walk-1.webp through -walk-4.webp. Cats also have -happy.webp and -sleep.webp. Guests use -sit.webp after service. Keep the supplied variable widths and common ground line. Walk frames face right and are mirrored for leftward travel. The idle-only cat-niangao and visitor-5 are reserves.

The game plays seven frames per second, with breathing anchored at the feet. Happy frames double as brief blinks. The renderer generates five tail-tip positions from each idle image. When changing the art, check the tail location in animation.ts and the seat height in main.ts. A seated visitor holds the snack or drink painted into their pose regardless of the recipe.

The bottom-center anchor stays fixed. For each source frame, animation.ts measures the transparent space below the last pixel with alpha above 100 and offsets the sprite by that distance at its current scale. Tail poses reuse the idle baseline. The chair stays on the same floor line as the feet.
