---
title: Factory Digital Twin — One Cell, Three Proofs
company: 2 Dude Studios
role: Lead XR Engineer
timeframe: Oct 2026 - Present
stack: [Unity 6, C#, URP, realvirtual.io, OpenPLC, Structured Text, Modbus TCP, MQTT, UI Toolkit, OpenXR, Meta Quest 3, Python, Docker]
summary: A Unity 6 digital twin of one production cell that proves three things on the same scene - predictive maintenance, virtual commissioning against a real soft PLC, and lockout/tagout training in VR.
outcome: A ten-test commissioning suite catches a planted interlock bug 1.4 seconds into its first test; the fixed program passes 10 of 10 tests and 68 of 68 checks.
liveUrl: https://github.com/2-Dude-Studios/factory-twin-starter
liveLabel: View on GitHub
availability: Open source under MIT. The Meta Quest training app is in store review.
kind: Factory digital twin
cover: /images/projects/factory-digital-twin-shot-1
heroAlt: "The cell: infeed and outfeed conveyors, the arm inside its red protective zone, the CNC machining centre, and the lockout station with its training board"
order: 6
---

Manufacturers get pitched digital twins that are really 3D models with a dashboard on top. They look right, but nothing in them can be wrong in a way that matters. The question I wanted to answer was smaller and harder: can one production cell, modelled once, do real work for three different buyers — the maintenance lead, the controls engineer and the safety trainer — without three separate builds?

## What I built

One cell. Parts arrive on an infeed conveyor and pass a sensor gate, a six-axis arm moves each one to an outfeed conveyor, and a CNC machining centre stands alongside with telemetry replayed from the public AI4I 2020 predictive-maintenance dataset. The same scene runs all three use cases.


## One rule holds it together

Scripts never read a conveyor's transform to learn its state. They read the signal. Every value in the cell goes through one signal bus and is published over MQTT as `cell/<station>/<signal>`, with a value and a timestamp.

That rule is what makes the rest possible. The dashboard, the risk model, the commissioning suite and an external PLC all read the same signals, so none of them depends on how the scene happens to be built. Swapping the line's control logic for a real PLC is a change of who writes the signals, not a rewrite. Only one assembly references the simulation package, so the rest of the code doesn't care which vendor's drives it is talking to.

## Predictive maintenance

A risk model watches the CNC's tool wear, torque and temperatures. When the risk crosses a threshold, the dashboard recommends a tool change. Follow it and the line keeps running. Ignore it and the tool fails: the stack light turns red, sparks fly and the line stops, in 3D and on the dashboard at the same moment. The warning lands 34 seconds before the failure.

<div class="shot-grid">
  <figure>
    <picture>
      <source type="image/avif" srcset="/images/projects/factory-digital-twin-shot-2-800.avif 800w, /images/projects/factory-digital-twin-shot-2-1600.avif 1200w" sizes="(max-width: 640px) 100vw, 440px" />
      <source type="image/webp" srcset="/images/projects/factory-digital-twin-shot-2-800.webp 800w, /images/projects/factory-digital-twin-shot-2-1600.webp 1200w" sizes="(max-width: 640px) 100vw, 440px" />
      <img src="/images/projects/factory-digital-twin-shot-2-800.webp" alt="The CNC glows amber and the dashboard shows 85% failure risk with a tool change due" loading="lazy" width="1200" height="675" />
    </picture>
    <figcaption>The warning: 85% failure risk, tool change due.</figcaption>
  </figure>
  <figure>
    <picture>
      <source type="image/avif" srcset="/images/projects/factory-digital-twin-shot-3-800.avif 800w, /images/projects/factory-digital-twin-shot-3-1600.avif 1200w" sizes="(max-width: 640px) 100vw, 440px" />
      <source type="image/webp" srcset="/images/projects/factory-digital-twin-shot-3-800.webp 800w, /images/projects/factory-digital-twin-shot-3-1600.webp 1200w" sizes="(max-width: 640px) 100vw, 440px" />
      <img src="/images/projects/factory-digital-twin-shot-3-800.webp" alt="The CNC glows red and the dashboard shows 100% failure risk and the line stopped on a CNC fault" loading="lazy" width="1200" height="675" />
    </picture>
    <figcaption>Ignored: the tool fails and the line stops.</figcaption>
  </figure>
</div>

## Virtual commissioning against a real PLC

The cell's control logic also exists as Structured Text, running in OpenPLC Runtime and talking to the twin over Modbus TCP. A commissioning suite plays ten scenarios against whichever logic is running the line — the twin's own or the PLC's — and grades each check.

To prove the suite earns its place, the repo ships a deliberately broken program. Its interlock fails to stop the infeed for a part at the gate, and the suite catches it 1.4 seconds into the first test, with the part knocked off the belt in the 3D view. That is the pitch for virtual commissioning in one image: the bug is found on a laptop, not on the shop floor during installation.

<div class="shot-grid">
  <figure>
    <picture>
      <source type="image/avif" srcset="/images/projects/factory-digital-twin-shot-4-800.avif 800w, /images/projects/factory-digital-twin-shot-4-1600.avif 1200w" sizes="(max-width: 640px) 100vw, 440px" />
      <source type="image/webp" srcset="/images/projects/factory-digital-twin-shot-4-800.webp 800w, /images/projects/factory-digital-twin-shot-4-1600.webp 1200w" sizes="(max-width: 640px) 100vw, 440px" />
      <img src="/images/projects/factory-digital-twin-shot-4-800.webp" alt="Test 1 fails: the infeed does not stop for a part at the gate, and a part is knocked off the belt" loading="lazy" width="1200" height="675" />
    </picture>
    <figcaption>The buggy program fails test 1 after 1.4 seconds.</figcaption>
  </figure>
  <figure>
    <picture>
      <source type="image/avif" srcset="/images/projects/factory-digital-twin-shot-5-800.avif 800w, /images/projects/factory-digital-twin-shot-5-1600.avif 1200w" sizes="(max-width: 640px) 100vw, 440px" />
      <source type="image/webp" srcset="/images/projects/factory-digital-twin-shot-5-800.webp 800w, /images/projects/factory-digital-twin-shot-5-1600.webp 1200w" sizes="(max-width: 640px) 100vw, 440px" />
      <img src="/images/projects/factory-digital-twin-shot-5-800.webp" alt="The acceptance-test panel shows all ten tests passed on the soft PLC, in real time" loading="lazy" width="1200" height="675" />
    </picture>
    <figcaption>The fixed program: 10 of 10 tests, 68 of 68 checks.</figcaption>
  </figure>
</div>

## Safety training in VR

A trainee who walks into the arm's protective zone freezes the arm, and the line holds until someone outside the zone presses reset. A CNC fault can only be cleared by working through the 14 lockout/tagout steps of OSHA 1910.147 in order: isolate, lock and tag, bleed the air, verify, then change the tool. The PLC refuses to start while the lock is on, and every step and mistake is written to a training record.

It runs on the desktop or on a Quest 3 over Link, where the isolator, padlock, tag, air valve and tool are props you pick up with controllers or hands.

<div class="shot-grid">
  <figure>
    <picture>
      <source type="image/avif" srcset="/images/projects/factory-digital-twin-shot-6-800.avif 800w, /images/projects/factory-digital-twin-shot-6-1600.avif 1200w" sizes="(max-width: 640px) 100vw, 440px" />
      <source type="image/webp" srcset="/images/projects/factory-digital-twin-shot-6-800.webp 800w, /images/projects/factory-digital-twin-shot-6-1600.webp 1200w" sizes="(max-width: 640px) 100vw, 440px" />
      <img src="/images/projects/factory-digital-twin-shot-6-800.webp" alt="Workers around the cell, with the warning zone and the protective zone around the arm lit" loading="lazy" width="1200" height="675" />
    </picture>
    <figcaption>The protective zone lights up around the arm.</figcaption>
  </figure>
  <figure>
    <picture>
      <source type="image/avif" srcset="/images/projects/factory-digital-twin-shot-7-800.avif 800w, /images/projects/factory-digital-twin-shot-7-1600.avif 1200w" sizes="(max-width: 640px) 100vw, 440px" />
      <source type="image/webp" srcset="/images/projects/factory-digital-twin-shot-7-800.webp 800w, /images/projects/factory-digital-twin-shot-7-1600.webp 1200w" sizes="(max-width: 640px) 100vw, 440px" />
      <img src="/images/projects/factory-digital-twin-shot-7-800.webp" alt="Headset view at the line control station, next to the 14 lockout steps all done and the live broker values" loading="lazy" width="1200" height="675" />
    </picture>
    <figcaption>Lockout/tagout on a Quest 3: all 14 steps, with the live broker values.</figcaption>
  </figure>
</div>

<p class="shot-credit">Screenshots from the project repository. Simulated safety function for training — nothing here is safety-rated or certified.</p>

## Watch it

<div class="shot-grid" id="watch">
  <figure class="clip">
    <button type="button" class="yt" data-youtube="elzFxAVOdHU" aria-label="Play: Predictive maintenance demo">
      <picture>
        <source type="image/avif" srcset="/images/projects/factory-digital-twin-shot-2-800.avif 800w, /images/projects/factory-digital-twin-shot-2-1600.avif 1600w" sizes="(max-width: 640px) 100vw, 440px" />
        <source type="image/webp" srcset="/images/projects/factory-digital-twin-shot-2-800.webp 800w, /images/projects/factory-digital-twin-shot-2-1600.webp 1600w" sizes="(max-width: 640px) 100vw, 440px" />
        <img src="/images/projects/factory-digital-twin-shot-2-800.webp" alt="The CNC glows amber while the dashboard shows 85% failure risk" loading="lazy" width="1600" height="900" />
      </picture>
      <span class="yt-play" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
      </span>
    </button>
    <figcaption>Part 1, predictive maintenance: the warning, and what happens if it is ignored.</figcaption>
  </figure>
  <figure class="clip">
    <button type="button" class="yt" data-youtube="KSvkD8MWyJQ" aria-label="Play: Virtual commissioning demo">
      <picture>
        <source type="image/avif" srcset="/images/projects/factory-digital-twin-shot-4-800.avif 800w, /images/projects/factory-digital-twin-shot-4-1600.avif 1600w" sizes="(max-width: 640px) 100vw, 440px" />
        <source type="image/webp" srcset="/images/projects/factory-digital-twin-shot-4-800.webp 800w, /images/projects/factory-digital-twin-shot-4-1600.webp 1600w" sizes="(max-width: 640px) 100vw, 440px" />
        <img src="/images/projects/factory-digital-twin-shot-4-800.webp" alt="Test 1 fails on the buggy program, with a part knocked off the belt" loading="lazy" width="1600" height="900" />
      </picture>
      <span class="yt-play" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
      </span>
    </button>
    <figcaption>Part 2, virtual commissioning: the soft PLC runs the cell, and the suite catches the planted bug.</figcaption>
  </figure>
  <figure class="clip">
    <button type="button" class="yt" data-youtube="Tp4IIKecFys" aria-label="Play: Lockout/tagout training demo">
      <picture>
        <source type="image/avif" srcset="/images/projects/factory-digital-twin-shot-7-800.avif 800w, /images/projects/factory-digital-twin-shot-7-1600.avif 1600w" sizes="(max-width: 640px) 100vw, 440px" />
        <source type="image/webp" srcset="/images/projects/factory-digital-twin-shot-7-800.webp 800w, /images/projects/factory-digital-twin-shot-7-1600.webp 1600w" sizes="(max-width: 640px) 100vw, 440px" />
        <img src="/images/projects/factory-digital-twin-shot-7-800.webp" alt="Headset view at the line control station beside the 14 completed lockout steps" loading="lazy" width="1600" height="900" />
      </picture>
      <span class="yt-play" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
      </span>
    </button>
    <figcaption>Part 3, training and safety in VR: the protective zone and the lockout steps on a Quest 3.</figcaption>
  </figure>
  <figure class="clip">
    <button type="button" class="yt" data-youtube="IUyw8V262NQ" aria-label="Play: Factory VR Safety Training trailer">
      <picture>
        <source type="image/avif" srcset="/images/projects/factory-digital-twin-shot-6-800.avif 800w, /images/projects/factory-digital-twin-shot-6-1600.avif 1600w" sizes="(max-width: 640px) 100vw, 440px" />
        <source type="image/webp" srcset="/images/projects/factory-digital-twin-shot-6-800.webp 800w, /images/projects/factory-digital-twin-shot-6-1600.webp 1600w" sizes="(max-width: 640px) 100vw, 440px" />
        <img src="/images/projects/factory-digital-twin-shot-6-800.webp" alt="Workers around the cell, with the warning and protective zones lit" loading="lazy" width="1600" height="900" />
      </picture>
      <span class="yt-play" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
      </span>
    </button>
    <figcaption>Factory VR Safety Training, the Meta Quest app: electrical, lockout, fire and robot-cell drills.</figcaption>
  </figure>
</div>

<p class="shot-credit">Nothing loads from YouTube until you press play. See the <a href="https://www.youtube.com/playlist?list=PLRKxyYfU9K7U">full series on YouTube</a>.</p>

## How it is tested

EditMode tests cover the signal bus, topic parsing, the dataset replayer, the cell sequence, the risk model, the PLC link, the commissioning checks, the safety zone and the lockout procedure, and run headless in batch mode. Each MonoBehaviour has one job, and the UI is UI Toolkit with runtime data binding.

## Status

The three use cases are built and recorded. All four safety drills are built: electrical, lockout, fire and robot cell. The Meta Quest app is in store review.
