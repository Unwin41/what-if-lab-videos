# What If Lab: 3D short engine

Free, cloud-rendered 3D Reels/Shorts (1080x1920, 30 fps) built with Three.js in headless Chromium (SwiftShader), captions, SFX and a ducked music bed.

## Setup
    cd engine && npm i
    ln -sf /usr/share/fonts/truetype/google-fonts fonts     # Poppins
    pip install --break-system-packages faster-whisper
    python3 -m http.server 8767 --bind 127.0.0.1 &        # serve engine/ as web root (restart it each turn; it dies between turns)

## Files
- core.js: renderer + post (soft shadows, env light, bloom, DOF), helpers, `makeMan` (expressive character: pose/face API), `makeBulge`, `makeBedroom`, overlay helpers (label, popLabel, vignette, grain).
- example_lefty/: full worked example ("What if your left testicle doubled every minute"), with shots.js (shot list, HUD, keyword captions, escalation meter, cold open and loop) and sfx.py (cue sheet).
- tools/transcribe.py: word timings and caption chunks from the voiceover.
- tools/preview.py: render stills plus contact sheet. Always look before a full render.
- tools/render.py: full render (run 2 in parallel, concat).
- tools/sfx_lib.py: procedural SFX (whoosh, thud, boom, pop, boing, ding, ping, crack, shatter, poof, stretch, creak, rumble, splash, whistle, heart, step, chime, beep, tick, horn, riser).
- tools/mix.sh: voice, SFX and music mix.
