# Release notes

## v0.1.0

Review Tamil, English or mixed-language SRT subtitles on your own device.

- Jump from a timing or readability warning to its source line.
- Adjust line length and reading speed to match the delivery brief.
- Save the edited SRT separately or export a JSON report without dialogue.
- Run the same checks from Node.js without installing packages.

**Try it** — Open the standalone HTML file in a modern browser. Select the overlap in the example, then change the first caption’s end time from `00:00:03,500` to `00:00:03,200`. The overlap should disappear.

**தமிழில்** — HTML கோப்பைத் திறந்து **தமிழ்** என்பதைத் தேர்வு செய்யுங்கள். **SRT திறக்க** மூலம் வசனக் கோப்பைத் தேர்வு செய்து திருத்தலாம். **SRT நகல் சேமிக்க** மூலம் புதிய நகலைப் பெறலாம்.

The editor reads UTF-8 SRT files up to 2 MiB. It checks text and timestamps. Review the actual video to confirm sync.
