[![A violinist reflected in a silver key on the clarinet, six seconds into The Handoff.](preview/silver-key.jpg)](https://github.com/isiliconx/handoff6.3/raw/refs/heads/main/dist/The-Handoff.mp4)

<h1 align="center">The <i>Handoff</i></h1>
<p align="center"><i>Madrigal in D</i> &nbsp; · &nbsp; Clarinet &amp; string quartet &nbsp; · &nbsp; 1′15″</p>
<p align="center">
  <a href="https://github.com/isiliconx/handoff6.3/raw/refs/heads/main/dist/The-Handoff.mp4"><b>Watch the film</b></a> &nbsp; / &nbsp;
  <a href="https://github.com/isiliconx/handoff6.3/raw/refs/heads/main/dist/The-Handoff.html"><b>Download the interactive player</b></a> &nbsp; / &nbsp;
  <a href="https://github.com/isiliconx/handoff6.3/raw/refs/heads/main/preview/First-Handoff.mp4">16-second preview</a>
</p>

A clarinet plays five notes: **D, A, G♯, A, F**. In the silver of one key, a violinist lifts her bow. At the end of the fourth bar, the camera slips through the reflection and the violin takes the phrase.

On the second pass, give it to the cello instead.

## Pass the melody

Save [The-Handoff.html](dist/The-Handoff.html) with GitHub’s **Download raw file** button and open it in a browser. The file works offline. Press **Play film** for the written route, or choose a player before the first note. Headphones help you hear the distance between the chairs.

While the clarinet plays its opening notes, tap **Cello** or press **5**. The player shows the next entrance. At that point the cello takes the lead, the other four parts move around it, and the camera follows. A transfer already in progress finishes first. The closing cadence is protected.

| Pick a chair | Run the film |
| :--- | :--- |
| `1` Clarinet | `Space` Play or pause |
| `2` Violin I | `←` `→` Seek five seconds |
| `3` Violin II | `C` Switch to a steady camera |
| `4` Viola | `F` Expand the picture · `M` Mute |
| `5` Cello | `R` Restart the original arrangement |

<p align="center">
  <a href="preview/threshold.jpg"><img src="preview/threshold.jpg" width="32%" alt="The bridge comes into focus inside the silver key"></a>
  <a href="preview/violin.jpg"><img src="preview/violin.jpg" width="32%" alt="The first violin, in warm amber light"></a>
  <a href="preview/cello.jpg"><img src="preview/cello.jpg" width="32%" alt="A bow crossing the dark varnish of the cello"></a>
  <br><sub>Through the key &nbsp; · &nbsp; Violin I &nbsp; · &nbsp; Cello &nbsp; / &nbsp; Frames from the film</sub>
</p>

## The score

The opening fifth comes back in different registers. At the centre of the piece the lower strings start plucking, and the melody moves faster between the players. Listen for the F♯ in the last chord: the music ends in D major.

[![The original route across all 30 bars. Gold notes carry the melody. The clarinet hands it to violin I, viola, cello and violin II before the return.](preview/score.svg)](render/parts.csv)

*The original 30 bars, drawn from the 405 sounding notes. Gold carries the melody; silver accompanies it. Height shows pitch within each part.*

[Lossless stereo WAV](https://github.com/isiliconx/handoff6.3/raw/refs/heads/main/render/Madrigal-in-D.wav) · [Five-part MIDI + conductor track](https://github.com/isiliconx/handoff6.3/raw/refs/heads/main/render/Madrigal-in-D.mid) · [Note events](render/parts.csv) · [Editable score](src/score.js)

## Inside the key

A second camera draws the next instrument into the key until its image fills the screen. The [geometry](src/geometry.js), [wood and silver shaders](src/shaders.js), moving portrait, bow, stage lights and dust are all made in code. The same [cue list](src/cues.js) steers the camera and assigns the music. Each voice has its own [synthesis model](src/synthesis.js), articulation and stereo position. No recordings, downloaded models or image libraries are needed to play it.

WebGL 2 draws the full 3D scene. The lighter Canvas version uses ten transparent plates rendered from that geometry, with live bowing, light, camera and sound. Append `?mode=canvas` or `?mode=webgl` to the local file URL to choose. Reduced Motion starts with the steady camera.

## Rebuild

From the repository root, with Node.js (tested on 24):

```sh
node build.cjs          # rebuild dist/The-Handoff.html, no npm install
node tools/check.cjs    # test the score and camera transfers
```

To regenerate the music, run `node tools/audio.cjs` and `node tools/midi.cjs`. To redraw the chart, run `node tools/programme.cjs`. The [studio guide](STUDIO.md) covers custom arrangements, Linux rendering with Mesa and FFmpeg, and browser tests. [Design notes](DESIGN.md) follow the shot from the first reflection to the last.

<details>
<summary><b>Projection notes · what was checked</b></summary>

- **Film:** 75.000 s, 1920 × 1080, 24 fps, 48 kHz stereo. All 1,800 frames decoded. No consecutive frames were identical in the reduced-luma comparison. The camera moves were reviewed in ordered frame sequences, with closer inspection at the two dives through the silver key.
- **Arrangement:** 1,261 cases including the original route. All 20 directed transfers were checked. Changing the pending destination caused no measured jump in camera position at the instant of the choice.
- **Player:** a real-time software-browser run reached all five voices and 120 beats with no audio scheduling overrun or external requests during playback. It drew 520 frames in 75 seconds (about 7 fps). For a fixed 24 fps, use the MP4. Touch tests used a phone-sized emulated browser; there was no physical-phone or hardware-GPU benchmark.

[Review notes](proof/REVIEW.md) · [Motion analysis](proof/motion.json) · [Arrangement checks](proof/check.json) · [Playback log](proof/playback.json) · [Contact sheets](proof/) · [SHA-256](proof/SHA256SUMS)
</details>
