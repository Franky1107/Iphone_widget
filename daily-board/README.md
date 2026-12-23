# Daily Board

A greeting, date and quote over pins from a public Pinterest board. It runs in the Claude app on iPhone.

| File | What it does |
| --- | --- |
| `widget.js`, `widget.json` | Copy of the widget's code. The live version is changed in Claude |
| `orient.py` | Asks Claude which way up each new pin is |
| `rotations.json` | The answers: degrees clockwise, or `"landscape"` for a pin saved wide. The widget reads this file |
| `test_orient.py` | Tests: `cd daily-board && pytest` |

`.github/workflows/pin-orientation.yml` runs `orient.py` when started by hand from the Actions tab. The hourly schedule is off. GitHub only runs workflows from that folder, so it can't live here.

## Setup

Only needed to run the job: add a Claude API key under **Settings → Secrets and variables → Actions** as `ANTHROPIC_API_KEY`.

If a pin is turned the wrong way, change its number in `rotations.json` to `0`, `90` or `-90`.

The medium size shows landscape pins (`90`, `-90` or `"landscape"`), small shows the others, larger sizes show both.
