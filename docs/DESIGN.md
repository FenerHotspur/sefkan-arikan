# Design: the quiet look

One stylesheet, `css/quiet.css`, is loaded last on every page and gives all of them the same look.

## Where it comes from

In December 2026 the home pages of six artists were read side by side, for principles and not for copying:
Olafur Eliasson, Hiroshi Sugimoto, Ryoji Ikeda, Nils Frahm, Ólafur Arnalds and Max Richter.

| Seen there | Used here |
| --- | --- |
| A name and one "Menu", little else (Eliasson, Arnalds, Richter) | Name, search, menu and language on one line |
| One work at a time with a small caption (Eliasson, Sugimoto, Richter) | The motto of the day alone on the wall, its label below |
| News as a plain list of title, date and place (Ikeda) | Events as an exhibition calendar |
| White or neutral ground, colour only in the work (Eliasson, Ikeda) | White, ink, and one red |

No code, text, picture or typeface was taken from those sites.

A second round looked at Ryuichi Sakamoto, Alva Noto, James Turrell, Anish Kapoor, Philip Glass, Arvo Pärt and
Rafaël Rozendaal. Sakamoto, Alva Noto and Turrell open with a name and a short list of words, and nothing else.
The home page follows that idea: the motto of the day, then an index (`.ix` in `index.html`). Each line is a
`<details>` that opens in place; `js/l10n.js` opens it when a link points at its section, and `js/live.js` and
`js/editorial.js` fill the living line beside the name (`data-now`).

## Rules

1. White wall, black ink, one red: the seal and small signs of "now".
2. Serif is Sefkan's own voice: his name, the motto, page titles and the index on the home page. Everything else is small sans.
3. No boxes, shadows or coloured bands. A hairline or empty space separates things.
4. The home page is one screen on a computer and stays under two on a phone. New content goes behind a line of the index.
5. A choice that is on is underlined, not filled.

The sand and night themes keep their own colours and follow the same rules.
