# Media assets

Large cinematic media files are intentionally not committed to Git.

Place production-owned files here using these names:

- `cinematic-synagogue-bg.png` — portrait background for the main screen.
- `memorial-candle.mp4` — seamless memorial candle loop.
- `shema-sunrise-portrait.mp4` — seamless sunrise loop for the Shema screen.

The UI includes color/gradient fallbacks, so development still works without them.
For production, store versioned media in object storage or a CDN and configure signed upload, optimization, checksums, and offline caching on Android players.

Only use media for which the synagogue has appropriate usage and privacy rights.
