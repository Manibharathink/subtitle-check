# Subtitle Check

Check Tamil, English and mixed-language SRT subtitles before delivery. Open a file, jump to the exact line behind a warning, edit it and save a new copy. Processing stays on your device.

**தமிழில் பயன்படுத்த** — `index.html` கோப்பை browser-ல் திறந்து **தமிழ்** தேர்வு செய்யுங்கள். **SRT திறக்க** மூலம் ஒரு கோப்பைத் தேர்வு செய்யுங்கள். ஒரு பிழையைக் கிளிக் செய்தால் அதற்கான வரிக்குச் செல்லலாம். நேரம் அல்லது வசனத்தைத் திருத்திய பின் **SRT நகல் சேமிக்க** தேர்வு செய்யுங்கள். பக்கத்தை மூடுவதற்கு முன் உங்கள் மாற்றங்களைச் சேமிக்கவும்.

## Start here

For a single-file build, see [Releases](https://github.com/Manibharathink/subtitle-check/releases) or run `node bundle.js` in the project directory. Open `Subtitle-Check.html` on your computer. For the source version, open `index.html` with `checker.js` and `editor.js` in the same folder.

## Try the example

1. In a modern browser with `Intl.Segmenter`, choose **Load sample**. No installation or API key is needed.
2. The sample starts with one error and two warnings. Click the overlap. Caption 2 starts at 3.2 seconds while caption 1 ends at 3.5 seconds.
3. Change caption 1's ending to `00:00:03,200`. The overlap disappears. Adjust the timing of caption 3 and split the long line in caption 4, or compare with [the corrected example](examples/clean.srt).
4. Choose **Save SRT copy**. The exported copy uses UTF-8 and Windows line endings. Inspect the result against the actual video before delivery.

## Use it in a script

Use Node.js 22 or newer with full ICU. There are no package dependencies.

```sh
node cli.js examples/clean.srt
node cli.js examples/review.srt 42 18
node --test
node bundle.js
```

The second command intentionally returns 1. Arguments are the path, optional maximum characters per line and optional maximum characters per second. The CLI writes a JSON report to stdout. Exit 0 means no errors, 1 means at least one error and 2 means invalid arguments or unreadable input. The bundle command creates a portable HTML file for offline use.

```js
const { check } = require('./checker.js');
const report = check('1\n00:00:00,000 --> 00:00:02,000\nவணக்கம்!', {width: 36, speed: 16});
console.log(report.errors); // 0
```

## Interpret the results

| Code | What to review |
| --- | --- |
| EMPTY / TEXT | Empty file or missing caption text |
| FORMAT / SEPARATOR | Malformed timestamp or missing blank line between cues |
| DURATION / ORDER | Non-positive duration or start times out of order |
| OVERLAP | Caption starts before an earlier one ends. The value identifies the overlapping cue |
| NUMBER / LINES | Unexpected cue number or more than two text lines |
| WIDTH / SPEED | Line length or reading rate above your settings |

Locations use one-based source lines and cue positions. A report excludes caption text but includes timings. The editor shows the first 200 findings. Export JSON for the full list.

## Limits

- Standard UTF-8 SubRip blocks only. Use a blank line between cues. The browser accepts .srt files up to 2 MiB. Export to SRT first if your tool produces VTT or ASS.
- Length uses grapheme clusters, including internal spaces and excluding line breaks, outer whitespace and basic formatting tags. Results can vary slightly with the Unicode version. The defaults of 42 per line and 18 per second are editable suggestions. Match your delivery brief.
- Check intentional overlaps manually. The tool cannot check translation, audio sync or final pixel width. Fix malformed blocks first, then recheck.
- Save edits before closing or reloading. There is no cloud storage, telemetry or automatic backup.

## Feedback

[Report a problem](https://github.com/Manibharathink/subtitle-check/issues/new?template=bug.md) in Tamil or English. Include a short, invented example and the settings you used. Keep private dialogue and client files out of public issues.

[Contributing](CONTRIBUTING.md) · [Release notes](CHANGELOG.md) · [MIT License](LICENSE)
