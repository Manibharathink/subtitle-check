# Contributing

Use invented subtitles in public reports. Never upload client captions or unreleased footage.

**தமிழில் பிழை தெரிவிக்கலாம்.** எந்தச் செயலியில் SRT உருவாக்கினீர்கள், எந்த வரியில் பிரச்சனை வந்தது, எதிர்பார்த்த முடிவு என்ன, கிடைத்த முடிவு என்ன என்று எழுதுங்கள். மாதிரிக்காகக் கற்பனையான வசனத்தைப் பயன்படுத்துங்கள்.

1. Reproduce the problem with a short, synthetic SRT file. Include the browser or Node.js version and your length and speed settings.
2. For checker changes, add a regression test under `test/` and run `node --test`. Keep processing local and dependency-free.
3. For interface changes, verify Tamil and English labels, keyboard navigation, issue selection and both downloads. Keep the embedded demo in sync with `examples/review.srt`.
4. Explain the before and after behavior in the pull request. If you changed a rule, include the reason and any cases where the check could be misleading.

## Maintainer releases

On the original repository, a push to `main` with an exact commit subject such as `Release v0.1.0` publishes the matching first version in `CHANGELOG.md` after both test jobs pass. Use a new version for each release. Routine commits and pull requests only run tests.
