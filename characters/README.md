# Artist handoff

Use a folder per character. Keep transparent PNGs on the same square canvas, e.g. 512 × 512, with a common center and foot baseline near 94% of the height. Leave a small margin for ears and tail. Draw the walk facing left. The game mirrors rightward walks and supplies the vertical bounce, breathing and jump arc. Keep each pose registered to the same ground line.

| Folder | Character |
| --- | --- |
| cat0 | 奶黄 · Marmalade |
| cat1 | 芝麻 · Sesame |
| cat2 | 雪球 · Snowball |
| cat3 | 麻薯 · Mochi |
| guest0, guest1, guest2 | Regular customers |
| guest3 | Special visitor |

Each folder needs idle.png, blink.png and walk1.png through walk4.png (left contact, passing, right contact, passing). Blink is an eyes-closed idle pose. Cats also need tail.png (idle with tail swung outward), happy.png and sleep.png. Keep feet aligned even in happy.png. Extra frames can stay in the source artwork folder until their actions are implemented.

Vite picks up complete sets at build time, including portraits. Incomplete sets keep the temporary SVG frames for that character. Restart the dev server after adding files. Test entering, waiting, serving, leaving, a full 18-second cat cycle, and petting in the care panel.
