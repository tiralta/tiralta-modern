# 3D hero prototype (auto/3d-hero-proto)

Standalone design prototype for a WebGL landing hero. Not wired into `apps/web`; no app code, data or secrets touched.

- three.js r160 from jsDelivr (MIT), no other dependencies, no image/HDR downloads (procedural studio environment).
- Scene: instanced candlesticks along an S-path + glowing equity ribbon + dust; scroll flies the camera along the curve, pointer adds parallax; `prefers-reduced-motion` disables easing; render pauses when hidden.
- Candle data is deterministic pseudo-random and purely illustrative.
- Budget measured headless (SwiftShader, CPU): 7–9 draw calls, ~18k triangles desktop / ~11k mobile, ~670 KB JS (three only).
- Open `index.html` via any static server; add `#hud` to the URL for an fps/draw-call readout.
