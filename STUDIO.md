# The Handoff

*An interactive, 75-second chamber miniature. Original score: Madrigal in D, for clarinet and string quartet.*

Open **dist/The-Handoff.html** directly in a current desktop browser. No web server, account or network connection is needed. Click **Play film** for the original cut, or pick an instrument at the opening to start with a different voice. Headphones make the five seating positions easier to pick out.

During playback, choose any player. The next safe musical entrance is shown below the timeline. The selection changes the lead part, redistributes the four accompanying parts and redirects the camera. The timeline ticks show the planned transfers. The piece returns to the written route when the following phrase allows it. A choice made during an existing transition waits until that transition has landed. The final cadence is protected.

| Key | Action |
|---|---|
| Space | Play or pause |
| 1 / 2 / 3 / 4 / 5 | Clarinet / Violin I / Violin II / Viola / Cello |
| Left / right | Seek five seconds |
| R | Restart the original arrangement |
| C | Use a steady view for each player |
| M | Mute / unmute |
| F | Expand the film, hide controls after a few seconds |

For the original film, use [the included film](dist/The-Handoff.mp4). It has no player controls burned into the picture. Mobile file previews may disable scripts. Open the saved HTML in a browser, or use the MP4 in a video player.

## What is actually being played?

The 30-bar score is in 4/4 at 96 bpm. A small rising-fifth figure, its semitone turn and a falling answer move from a single reed through four bowed voices. The centre section changes the lower parts to pizzicato. The final D turns major. Each voice has its own harmonic model, pitch range, articulation, vibrato, noise and stereo placement, with shared early reflections and an eight-delay room. These are synthesized instruments, not a sampled orchestra or a live recording.

**render/Madrigal-in-D.wav** is the lossless 48 kHz stereo render of the default route. **render/Madrigal-in-D.mid** contains five concert-pitch instrument tracks and a conductor track with tempo and handoff markers. It is a performance MIDI, not an engraved score; the host's instrument sounds will differ from the film. **render/parts.csv** lists the sounding note events and their roles. Phrases are encoded in **src/score.js**, routing and camera in **src/cues.js**.

## How the image works

The WebGL 2 renderer builds the meshes, metal response, wood grain, silhouette, concert lights, bow strokes and dust from code. The cameo is an animated shadow portrait composited inside the curved silver key. On the first handoff a second camera paints its live image inside that surface until it fills the frame. Subsequent moves travel through the suspended instruments, with a small amber trail connecting the players. This is an imagined stage, not a simulation of an actual player's fingering.

Systems with accelerated WebGL use the perspective 3D scene. For a software-only browser, an alternate Canvas renderer projects ten transparent instrument plates made from the same geometry and shaders. The bow, portrait, camera, moving light, branching and music stay live. That lighter version uses flatter perspective and simpler reflections. To force a renderer, append **?mode=webgl** or **?mode=canvas** to the HTML file URL. Reduced Motion selects the still camera by default.

## Edit and rebuild

From the project folder:

    node build.cjs

That single command rebuilds the offline player with the included generated plates. No npm install is needed for the player, audio, MIDI or arrangement tests. The source was tested with Node 24.

    node tools/audio.cjs
    node tools/midi.cjs
    node tools/check.cjs

The audio and MIDI printers accept an optional JSON route as their first argument. Example:

    node tools/audio.cjs '[[0,0],[8,4],[32,3],[56,2],[68,1],[104,0]]'

Each pair is [beat, player] using zero-based players. Always start at beat 0. The 120-beat runtime and final reverb tail are fixed. Run the printers without a route to restore the original files.

### Optional full-resolution rendering on Linux

The included film printer runs the same camera, models and GLSL through native OpenGL ES 3 and an offscreen Mesa EGL surface. It requires a Linux system with Mesa EGL/GLES, FFmpeg with libx264/AAC/WebP and Node. Only these production tools need the extra dependencies:

    npm ci --prefix tools
    bash tools/plates.sh
    node build.cjs
    node tools/audio.cjs
    bash tools/export.sh 1920
    bash tools/mux.sh

The master workflow writes a large silent intermediate into **render/**; allow at least 1 GB free. To inspect the pairwise transitions run **bash tools/matrix.sh**. The browser checks need Python Playwright and a Chromium executable selected with **HANDOFF_CHROME** (or an installed chromium command). Run **python tools/player_test.py** and **python tools/clock.py** from the project root. **python tools/motion.py** checks the final film with FFmpeg, FFprobe and NumPy; run it from the project root. Use **HANDOFF_QUERY='?mode=webgl'** when testing the hardware renderer explicitly.

### Creative and technical boundaries

No external images, 3D models, recordings or fonts are loaded. All art, score events and synthesis code are present here. Production dependencies are listed in tools/package-lock.json; no third-party binaries are bundled. Runtime performance depends on the browser and hardware. The rendered MP4 is the reference for the full camera motion at 24 fps.
