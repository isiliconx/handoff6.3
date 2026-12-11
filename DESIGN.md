# The Handoff • a chamber miniature

The film is built around the point of view of a clarinetist. A silver key becomes a second stage. No stage labels in the film. Five glassy musical seats on one baseline in the player; a horizontal pulse marks who is carrying the phrase. Grenadilla #10131b, silver #c6d8e1, ivory #fff4dc, flame maple #c98142, rosin #ffdf94. Georgia titling with system sans for controls. On narrow screens keep the entire frame and put controls beneath. Respect reduced motion with a static-seat camera option.

## Plan • feature
- Contract: 75 s, editable, deterministic, original five-part music; hand the foreground part and camera to any of five seats without restarting; offline single HTML and encoded default pass. No footage, samples, imported models or font requests.
- Core data shape: sorted cue list [score beat, chair index] owns foreground assignment. A shared timebase supplies notes, performance movement, camera and export. A beat is 5/8 s; there are 30 bars of 4/4. Synth and visuals are pure functions of those inputs except bounded room-delay memory. Avoid separately authored video/audio clocks and five combinatorial piles of clips.
- Throughput checkpoint: prove the silver key and one violin, render through the first handoff, then finish the other seats and the engine. Check real-time scheduling, responsive controls, precise ends, branched camera, deterministic renders and mux. Evaluate motion and inspect artifacts before release.
- Architecture: a single custom seekable WebGL2/JS instrument engine, not a linear video framework. The interactive instrument must change both score and scene after start without requesting assets. A fixed movie or overlay timeline would not support this. The default film drives that same engine frame by frame.
- One continuous impossible take. No title graphics in the exported pass.
- 0–10: follow the blackwood axis to a living portrait in a key, then through the silver.
- 10–20: violin I catches the theme on bow hair, reveal the bridge and arch.
- 20–35: answer in the middle register and down an octave; sound holes, long cello body and heavier strings.
- 35–52.5: a second violin response and shorter exchanges at the crest. Open the frame to show the instruments in relation.
- 52.5–65: dark-to-bright restatement. Return with the musical question to the high register.
- 65–75: close the circuit, slow down, let the last notes and room decay. Hold the first reflection.
- Risk checks: ensure live scheduling and reverb are continuous; do not claim an acoustic recording or literal ray tracing. Do not substitute functional checks for visual motion review.
