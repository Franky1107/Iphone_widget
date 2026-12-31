# Claude widgets: final version, 31 December 2026

Final code: commit `ccc21b3`. Any later change starts from here. Read this first in a new chat.

## Live widgets

| Widget | Artifact id | Final version | Code |
| --- | --- | --- | --- |
| Daily Board | `a992e6e3-c7c6-46cb-9eca-a7b3325769d2` | `1798715037-d815` | `daily-board/` |
| Quote Board | `ac296790-39f7-4afb-8b62-3466752dc905` | `1798731236-8b44` | `quote-board/` |
| Photo Frame | `171e10cd-aaaf-4b2c-aceb-51cb55e6d7c6` | `1798731237-bb82` | `photo-frame/` |

The live code is in the artifacts. Read the live `widget.js` and `widget.json` before a change, update the same artifact (never make a second one), then copy both files here.

## What each one does

**All three:** no box, tint or see-through layer over the pins. All pins in the board's feed that fit rotate, newest first. A widget can hold at most 8 pictures at once, so `timeline` prepares only the pin that shows and the next 7 (Photo Frame: the next 2). Keep it that way.

**Daily Board** (pins of the board "Portrait")
- Greeting with the name and the date. The pin changes every 15 minutes, and an arrow shows the next pin (not in small).
- Small: the pin fills the widget. Medium and larger: the pin takes the middle 70%, with a 15% blurred border at each side. Large and extra large also have a quote, which changes 4 times a day.
- No button or link to Pinterest.

**Quote Board** (pins of the board "Landscape", made for medium)
- Only the quote and who said it, over an edge-to-edge pin that changes every 15 minutes.
- Starts each day with the ZenQuotes quote of the day. The visible ZenQuotes credit link stays, because free use requires it.
- 2 hidden touch areas in the bottom row (not in small): the author's name changes the quote, the empty right corner changes the picture. Their fill is 0.2% black, so that iOS still takes the tap.
- A tap on the quote opens the pin in Pinterest.
- Blurred sides instead of a slight crop were tried and taken back.

**Photo Frame** (pins of the board "Landscape")
- Only the pin, changing every hour, with a next button.

## New pins

"Check my new pins" means: look at new pins in both board feeds, then add those that are sideways or saved wide to `daily-board/rotations.json`. All three widgets read that file. Values are degrees clockwise (`90`, `-90`), or `"landscape"`. The hourly GitHub check is off, as there is no API key.

New pins need no message from the user any more:
- Quote Board and Photo Frame turn a pin that is not in the list -90 (`NEW_PIN`), since nearly all pins on the board "Landscape" lie that way. A value in the list always wins. Daily Board shows a pin that is not in the list as it was saved.
- The -90 rule is the only automatic step (the user's choice, 31 December). The scheduled task "Pinterest pin check" is switched off: its one test run added nothing.
- Pinterest's feed lists only about 24 entries, so on a bigger board the oldest pins drop out of the widgets.

- https://in.pinterest.com/souravmallick90/portrait.rss
- https://in.pinterest.com/souravmallick90/landscape.rss

## Not checked on the iPhone yet

- The rotation through all pins, and the -90 rule for new pins (31 December).
- The hidden touch areas in Quote Board, most of all the empty right corner.
- Daily Board without the Pinterest button.
