# Claude widgets: final version, 31 December 2026

> **31 December 2026, later the same day: the user deleted all Claude widgets (Daily Board, Quote Board, Photo Frame and DSA Hoodie Run) to start again from scratch.** The artifact ids below no longer exist, so a new widget needs a new artifact. The code in the folders is the last live version, kept as a backup. Everything below is history: ask the user what still holds.

## Quote Board, the new one (31 December 2026)

- Artifact `552002d2-d3c9-4a5a-937a-1c2336ab4e41`, version `1798734184-1836`. Read the live files before a change and update the same artifact.
- `quote-board/QuoteBoardPins.gs` runs in the user's Google Apps Script. Every 12 hours it copies the pins of the board "Landscape" into the Drive folder "Quote Board Pins" and it lists them for the widget. A picture that the user deletes from the folder stays away.
- Every picture is turned -90. If one lies another way, its name in Drive gets " 90" or " 0" at the end, before ".jpg". `rotations.json` is no longer used.
- 3 hidden touch areas (not in small): the name changes the quote, the bottom right corner changes the picture, the top left corner copies new pins at once. A tap on the quote opens the picture in Drive.
- The script's web app link is left out of this public repo (`PASTE_THE_WEB_APP_URL_HERE` in `widget.js`). It is in the live widget.
- Not checked on the iPhone yet: the pictures from Drive and the hidden top left corner, whose tap may open the Claude app.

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

## One chat per widget

The user works on each widget in its own chat (from 31 December 2026). In a widget's chat, change only that widget. Pull this repo and read the live files first, since another chat may have changed something. Then update that widget's row above and its part below.

Shared by more than one widget, so say so before a change: `daily-board/rotations.json` (all three) and the Google Drive script and folder (Photo Frame and Quote Board).

**Daily Board:** no open work.

**Photo Frame:** next is the Google Drive plan below. It is planned, not built: wait until the user says "let's build".

**Quote Board:** reads the same Drive folder, but only after the user has confirmed on the iPhone that Photo Frame looks right.

### Google Drive plan

- Why: the Pinterest feed lists only about 24 entries, and the user wants all saved pins to stay.
- A Google Apps Script in the user's account copies new pins of the board "Landscape" into a Drive folder every 12 hours (the user's choice), and by hand with Run. The user pastes it into script.google.com and allows it. A web app link gives the widget the list of files.
- The folder is shared as "Anyone with the link can view". A private folder does not work: a widget with a connector may not load pictures.
- Each file is named after its image id, so the values in `rotations.json` still apply. A picture that is not in the list is turned -90.
- The script remembers what it has copied, so a picture that the user deletes from the folder does not come back.
- Copy these 3 pins at the start, as they have dropped out of the feed: `63e26fc8af6314a01bf28dd2fef99753`, `ea6c0fff28ece8eeb015eae54831a52f` (needs 90), `e0fe2e76e5467691c3fe44dd81e76f11`. Picture address: `https://i.pinimg.com/736x/63/e2/6f/<id>.jpg`, where the folders are the first 6 characters of the id.
- Photo Frame also gets a refresh button that makes the script check at once, at most once a minute. Open: visible (icon beside the arrow) or hidden (empty top left corner, suggested). A tap that needs the web may open the Claude app: check on the iPhone.
- This repo is public. Ask the user before saving the script's link in it.
- Tested on 31 December: Google's servers can read the board's feed (through a Google Sheet), and `https://lh3.googleusercontent.com/d/<file id>=w1000` shows a shared Drive picture without signing in (`https://drive.google.com/thumbnail?id=<file id>&sz=w1000` redirects to it). This link type is not official. Not tested: the script downloading the picture files, and Drive pictures in a widget on the iPhone.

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
