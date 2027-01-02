[← README](../../README.md#-deep-dives)

# Sonic Orbit

_A sound whose spectrogram is the word you type, found by the page and heard back from its own synthesiser; under it, a generative score whose rhythm holds through main-thread stalls of up to 95&nbsp;ms._

**Source.** [`picture.ts`](../../src/lib/engine/audio/picture.ts) · [`find.ts`](../../src/lib/engine/audio/find.ts) · [`fourier.ts`](../../src/lib/engine/audio/fourier.ts) · [`letters.ts`](../../src/lib/engine/audio/letters.ts) · [`ear.ts`](../../src/lib/engine/audio/ear.ts) · [`ring.ts`](../../src/lib/engine/audio/ring.ts) · [`wall.ts`](../../src/lib/engine/audio/wall.ts) · [`engine.ts`](../../src/lib/engine/audio/engine.ts) · [`theory.ts`](../../src/lib/engine/audio/theory.ts) · [`orbit.ts`](../../src/lib/engine/audio/orbit.ts)<br>
**Tests.** [`find.test.ts`](../../src/lib/engine/audio/find.test.ts) · [`theory.test.ts`](../../src/lib/engine/audio/theory.test.ts) · [`sonic.test.ts`](../../tests/sonic.test.ts) · [`labs.test.ts`](../../tests/labs.test.ts) · [`song-proof.mjs`](../tools/song-proof.mjs)

A spectrogram is the picture of a sound: time across, pitch upwards, brighter where it is louder. The lab opens on **A word**: it draws the picture first and then looks for a sound that has it. Until you press **Sing the word** it is shown in silence, and a line passes over what was found. What you see while it plays is not that drawing. It is worked out again from the samples on their way to the speakers:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
flowchart TB
  accTitle: From a word to a sound, and back to the word
  accDescr: The word is drawn as a picture of 512 moments by 257 pitches. A module worker starts from a guess, takes the picture of its sound, compares it with the drawing and moves all 24,576 samples to come nearer, for up to 240 rounds. The finished sound is played by the synthesiser. The samples that go out are looked at through the same bell, and the picture that they make lights up on the wall of a ring, with its distance from the drawing.
  word["the word"]:::ink --> ask["drawing:<br/>512 moments<br/>× 257 pitches"]:::accent
  ask -- "to a module worker" --> miss
  subgraph Worker[" "]
    sound["24,576<br/>samples"]:::violet --> see["their picture,<br/>phases included"]:::violet
    see --> miss["how far is it<br/>from the drawing?"]:::violet
    miss -- "up to 240 rounds" --> sound
  end
  sound -- "found" --> play["synthesiser"]:::accent
  play --> out[("speakers")]:::ink
  play -- "samples on their way out" --> hear["the same picture,<br/>taken anew"]:::azure
  hear --> ring["lit on the ring,<br/>with its distance<br/>from the drawing"]:::azure
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef azure fill:#0070cf,stroke:#00aaf2,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style Worker fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

The holes in the letters are not a style. They are what a sound must leave out, and [Principle: the holes](#principle-the-holes) says why. Any other program sees the same word in the file that **Save as WAV** writes. This is ffmpeg's view of LIGHT, on every pitch and on one note:

<img src="../media/sonic-ffmpeg.webp" width="100%" alt="Two spectrograms drawn by ffmpeg, white on black. Both read LIGHT in heavy capitals. In the upper one the letters are filled with fine ripples; in the lower one they are ruled in 22 level lines, one for each overtone.">

The **Score** is the second mode, at `#sung=no`, and plays without a word. Two clocks keep its groove: a timer looks ahead on the audio clock and schedules each step at an exact time, and the interface lights a step only when the audio clock reaches it:

```mermaid
%%{init: {"themeVariables": {"actorBkg": "#2450e6", "actorBorder": "#7b96ff", "actorTextColor": "#ffffff", "actorLineColor": "#8b8c93", "signalColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteBorderColor": "#8b8c93", "noteTextColor": "#ffffff", "labelBoxBkgColor": "#2b2c31", "labelBoxBorderColor": "#8b8c93", "labelTextColor": "#f3f3f4", "sequenceNumberColor": "#0b0b0c", "activationBkgColor": "#7b96ff", "activationBorderColor": "#2450e6"}, "sequence": {"actorMargin": 30, "messageAlign": "left", "mirrorActors": false}}}%%
sequenceDiagram
  accTitle: Two clocks, one groove
  accDescr: A 25 ms timer asks the audio engine which steps fall in the next 120 ms and schedules them at exact audio times. The interface is told about a step only when currentTime reaches it, so a main-thread stall of up to 95 ms (the 120 ms look-ahead minus one 25 ms tick) does not break the groove.
  participant T as setInterval<br/>25 ms
  participant E as GenerativeEngine
  participant A as AudioContext<br/>clock
  participant Q as step queue
  participant F as requestAnimation-<br/>Frame
  loop each tick
    T->>E: schedule()
    E->>A: read currentTime
    loop while nextTime<br/>< currentTime + 120 ms
      E->>A: start voices<br/>at exactly nextTime
      E->>Q: push { time:<br/>nextTime, step }
      E->>E: nextTime +=<br/>Δ · (1 ± σ)
    end
  end
  loop each frame
    F->>Q: drain events with<br/>time ≤ currentTime
    Q-->>F: onStep() lights<br/>the step cell
  end
  Note over T,A: the main thread can stall for up to 95 ms<br/>and the groove still holds
```

## Why

Sound is the one medium here that cannot be looked at, so the lab makes a sound that can. And JavaScript timers drift and stall, but music cannot.

## Principle: the word

The picture is taken through a bell-shaped window $`g`$, which no other window beats at being short in time and narrow in pitch at once[^gabor]. A sound $`s`$ gives a complex number at each moment $`t`$ and pitch $`f`$, and the picture $`P`$ keeps its size and drops its phase:

<div align="center">

$`\displaystyle \begin{aligned} V(t, f) &= \sum_n s_n\, g(n - t)\, e^{-2\pi i f (n - t)}\\ P(t, f) &= |V(t, f)|^2 \end{aligned}`$

</div>

Without phases there is nothing to turn round: no formula leads from $`P`$ back to $`s`$. So the sound is searched for. Its 24,576 samples are moved together to make the sum of $`(P - \text{drawing})^2`$ over 131,584 places as small as it gets. The way down comes from L-BFGS[^lbfgs], and the length of each step from algebra: along a straight line the sum is a polynomial of degree four, one more picture gives its coefficients, and no step has to be tried twice. The classic way, by Griffin and Lim[^griffin], swaps back and forth between sound and picture instead, and a faster form of it goes a little beyond each answer[^perraudin]. [Tests](#tests) holds both against this one.

## Principle: the holes

No sound can fill a letter. Seen through a bell, a sound's picture is an analytic function in disguise, and such a function cannot be even over an area without zeros in it, one for each cell of 1&nbsp;s&nbsp;×&nbsp;1&nbsp;Hz[^flandrin]. Where should they go? Superconductors met the same question. In a strong magnetic field they let it through in whirls, which settle where the field is least uneven[^abrikosov]. For a lattice $`\Lambda`$ with one hole in each cell, the unevenness $`\beta`$ and the share $`m`$ of the drawing that is missed are

<div align="center">

$`\displaystyle \beta = \sum_{\lambda \in \Lambda} e^{-\pi |\lambda|^2} \qquad m = \sqrt{1 - \frac{1}{\beta}}`$

</div>

Squares give $`\beta = 1.1803`$. Triangles give 1.1596[^kleiner], the least of any lattice, and so a miss of 37.1%. The page never tells the solver any of this. It starts from phases drawn by lot, and the holes walk to their places by themselves, mostly on triangles. **Holes in the ink** counts them by following the phase around each place, next to the number of cells that the ink covers.

**One note** goes round the holes. It asks only for the overtones 3 to 24 of the A at 110&nbsp;Hz, with silence between them. Each overtone starts as loud as the word has ink at its height, and the search does the rest.

## Principle: the score

Every sound of it is synthesised at run time. Nothing is sampled, and the reverb's impulse response is seeded stereo noise under a power-law envelope, $`(1 - x)^{3.5}`$, where $`x`$ runs from 0 to 1 across the 3.2&nbsp;s buffer. Four pieces of arithmetic carry it: the voices, two clocks, the rhythms and the orbits.

**Voices:** The bell is two-operator FM[^chowning]: a sine modulator at 3.5 times the carrier frequency swings the carrier. Its depth peaks at $`2.2f`$ after a 2&nbsp;ms attack and decays over 0.6&nbsp;s:

<div align="center">

$`\displaystyle \begin{aligned} f_{\text{inst}}(t) &= f + D(t)\,\sin\!\left(2\pi \cdot 3.5f\,t\right)\\ D(2\,\mathrm{ms}) &= 2.2f \end{aligned}`$

</div>

**Two clocks:** Following Chris Wilson's _A Tale of Two Clocks_[^wilson], a timer fires every 25&nbsp;ms. It schedules every step that falls inside the next 120&nbsp;ms of the audio clock, at sample-accurate times. With $`\Delta = \tfrac{60}{4\,\mathrm{BPM}}`$, swing $`\sigma`$ and steps $`i`$ counted from 0:

<div align="center">

$`\displaystyle \begin{gathered} \text{schedule step } i \iff t_i < t_{\text{audio}} + 120\,\mathrm{ms}\\ t_{i+1} = t_i + \Delta\left(1 + (-1)^i \sigma\right) \end{gathered}`$

</div>

The interface hears about a step only once `currentTime` has reached it, so what you see matches what you hear.

The windows overlap, so a tick up to 95&nbsp;ms late (look-ahead minus one tick) leaves no gap. After a longer stop the score goes on from now instead of catching up, so that no word begins later than the picture thinks. Times count from the first Play: `start()` schedules at once, putting the first step ($`i = 0`$) at 60&nbsp;ms, and the 25&nbsp;ms timer ticks after that. A later Play goes on from the first step the scheduler had not yet booked.

The chart shows the first ticks at the default 112&nbsp;BPM, with swing at 0 so the arithmetic is plain: one sixteenth note is $`60 / (4 \cdot 112)\,\mathrm{s} \approx 134`$&nbsp;ms.

```mermaid
---
config:
  gantt:
    useWidth: 800
---
%%{init: {"themeVariables": {"taskBkgColor": "#2450e6", "taskBorderColor": "#7b96ff", "taskTextColor": "#ffffff", "taskTextLightColor": "#ffffff", "taskTextDarkColor": "#ffffff", "activeTaskBkgColor": "#832acd", "activeTaskBorderColor": "#bb80e7", "doneTaskBkgColor": "#0070cf", "doneTaskBorderColor": "#00aaf2", "critBkgColor": "#c4271d", "critBorderColor": "#ff6b5e", "gridColor": "#8b8c93", "todayLineColor": "#c4271d", "sectionBkgColor": "#8b8c931a", "altSectionBkgColor": "#8b8c930d", "sectionBkgColor2": "#8b8c931a"}, "gantt": {"barHeight": 24, "fontSize": 13, "sectionFontSize": 13, "leftPadding": 180}}}%%
gantt
  accTitle: Look-ahead windows at 112 BPM, swing 0
  accDescr: Times from the first Play. start() opens a 120 ms window at once and schedules step i = 0 at 60 ms; a timer then opens a new window every 25 ms. Step i = 1 at 194 ms is scheduled by the tick at 75 and step i = 2 at 328 ms by the tick at 225. The windows overlap, so a tick up to 95 ms late leaves no gap.
  title Look-ahead windows at 112 BPM, swing 0
  dateFormat x
  axisFormat %-L ms
  todayMarker off
  section Windows · 120 ms
    start() at 0  :t0, 0, 120ms
    tick at 25    :t1, 25, 120ms
    tick at 50    :t2, 50, 120ms
    tick at 75    :t3, 75, 120ms
    tick at 100 … 200 :t4, 100, 220ms
    tick at 225   :t5, 225, 120ms
  section Steps on the audio clock
    i = 0, scheduled by start()  :milestone, 60, 0ms
    i = 1, scheduled by tick 75  :milestone, 194, 0ms
    i = 2, scheduled by tick 225 :milestone, 328, 0ms
```

**Rhythm as arithmetic:** Kick, hat, bass and bell each follow a Euclidean rhythm[^toussaint] in closed form. It spreads $`k`$ onsets over $`n`$ steps as evenly as possible and gives the same necklaces as Bjorklund's algorithm[^bjorklund]:

<div align="center">

$`\displaystyle \text{onset}(i) \iff \big((i + r)\,k \bmod n\big) < k`$

</div>

The pad has no pattern: it plays the bar's chord on step 0.

The default score, `patternsFor(0.45, 0x2a)`, is the one the banner at the top of the [README](../../README.md#top) draws:

<table>
<tr><th align="left">Voice</th><th align="left">Pattern</th><th align="left">Steps</th></tr>
<tr><td>kick</td><td><code>E(4,16)</code></td><td><code>x...&nbsp;x...</code> <code>x...&nbsp;x...</code></td></tr>
<tr><td>hat</td><td><code>E(9,16)</code>, rotated 2</td><td><code>x.x.&nbsp;x.xx</code> <code>.x.x&nbsp;.xx.</code></td></tr>
<tr><td>bass</td><td><code>E(5,16)</code>, seeded rotation</td><td><code>..x.&nbsp;.x..</code> <code>x..x&nbsp;..x.</code></td></tr>
<tr><td>bell</td><td><code>E(6,16)</code>, seeded rotation</td><td><code>.x..&nbsp;x..x</code> <code>.x..&nbsp;x..x</code></td></tr>
</table>

**Orbits:** Each particle has four seeds in $`[0, 1]`$: shell $`s = \sqrt{u}`$ for a uniform $`u`$, phase $`\varphi`$, band $`b = \min(0.999,\ 0.8s + 0.2u')`$ for a second uniform $`u'`$, and jitter $`j`$. The vertex shader in [`orbit.ts`](../../src/lib/engine/audio/orbit.ts) places it in closed form. $`E`$ is the spectrum's energy at position $`0.01 + 0.7\,b^{1.7}`$. $`P`$ is the kick's pulse: it jumps to 1 on every kick (and when Play starts) and decays as $`e^{-7t_k}`$, with $`t_k`$ the time since that kick. $`t`$ is the surface's elapsed time in seconds, which stops under reduced motion:

<div align="center">

$`\displaystyle \begin{aligned} \omega &= 0.066\,(0.15 + s)^{-3/2}\,(0.7 + 0.6j)\\ \theta &= 2\pi\varphi + \omega t\\ r &= (0.16 + 0.84s)\\ &\quad \times \bigl(1 + 0.22E + 0.08P(1 - s)\bigr) \end{aligned}`$

</div>

Inner shells orbit faster, as in Kepler's third law. Each band orbits on its own inclined plane.

## Structure

[`picture.ts`](../../src/lib/engine/audio/picture.ts) says what the picture is, for the solver and the page alike. [`find.ts`](../../src/lib/engine/audio/find.ts) searches, in a module worker that sends its picture every six rounds, so you watch the letters come out of noise. [`ring.ts`](../../src/lib/engine/audio/ring.ts) draws them on the inside of a ring with one ray per pixel ([`wall.ts`](../../src/lib/engine/audio/wall.ts)). While the word plays, [`ear.ts`](../../src/lib/engine/audio/ear.ts) looks at the newest samples with 8,192-point transforms, at the rate your audio device runs at, and lights what it finds. The word that was found stands behind, dim.

The flowchart shows the five voices of the score feeding one bus. The word goes around the compressor, which would squeeze the picture in it. A soft limiter leaves everything below nine tenths of full scale alone and keeps the two together from clipping:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
flowchart TB
  accTitle: The Sonic Orbit audio graph
  accDescr: Kick, hat and bass feed the bus at 0.8. Bell and pad feed both the bus and a 0.45 send into a convolver with a procedural 3.2 s impulse response. Both reach a compressor at minus 18 dB and 4 to 1, then the master gain. The word joins after it. Two analysers read the sum: a 512-point one whose spectrum drives up to 16,384 particles, and one that keeps the last 32,768 samples for the ring. A soft limiter stands before the speakers.
  kick["Kick<br/>sine<br/>150 → 42 Hz"]:::violet
  hat["Hat<br/>noise<br/>high-pass 7.8 kHz"]:::violet
  bass["Bass<br/>saw<br/>swept low-pass"]:::violet
  bell["Bell<br/>2-op FM<br/>ratio 3.5"]:::violet
  pad["Pad<br/>triangles<br/>±7 cents"]:::violet
  bus(["bus · 0.8"]):::ink
  send(["send · 0.45"]):::ink
  rev["Convolver<br/>procedural IR<br/>3.2 s"]:::accent
  comp["Compressor<br/>−18 dB · 4:1"]:::accent
  master["Master gain"]:::accent
  word["The word<br/>a found sound"]:::violet
  sum(["sum"]):::ink
  scope["Analyser<br/>last 32,768 samples"]:::accent
  soft["Soft limiter"]:::accent
  ring[["the ring:<br/>the word as heard"]]:::azure
  fft["Analyser<br/>FFT 512"]:::accent
  out[("destination")]:::ink
  gpu[["up to 16,384 particles<br/>256-bin spectrum each frame"]]:::azure
  kick & hat & bass --> bus
  bell & pad --> bus
  bell & pad --> send
  send --> rev --> comp
  bus --> comp --> master --> sum
  word --> sum --> soft --> out
  sum --> fft -. getByteFrequencyData .-> gpu
  sum --> scope -. getFloatTimeDomainData .-> ring
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef azure fill:#0070cf,stroke:#00aaf2,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
```

## Cost

A round of the search is 512 transforms of 512 points, which go up by fours and take 7.6&nbsp;µs each on an Apple M4. Over 8 words, while the machine was busy with other work, a sound on every pitch took 3.6–5.2&nbsp;s and one on a single note 0.7–0.8&nbsp;s. All of it runs in the worker. The WAV file is 49&nbsp;kB.

In the score, one `drawArraysInstanced` call draws every particle; the quad's corners come from `gl_VertexID`, so the only per-frame buffer or texture upload is the 256-byte spectrum. The instance count adapts to the device, and because the seeds are independent and identically distributed, the first _n_ instances are always a uniform subsample:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: Sonic Orbit instance ladder
  accDescr: The count starts at 4,096 particles. Two samples at or above 58 fps double it, up to 16,384; one sample below 45 fps halves it, down to a floor of 1,024.
  n1024["1,024<br/>floor"] <--> n2048["2,048"] <--> n4096["4,096<br/>start"] <--> n8192["8,192"] <--> n16384["16,384<br/>full"]
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  class n1024,n2048,n4096,n8192,n16384 accent
```

<sub>Instances. One step right (×2) after two samples at or above 58&nbsp;fps; one step left (½) after one sample below 45&nbsp;fps.</sub>

On a phone the ladder's ceiling is 8,192 ([`SonicOrbit.svelte`](../../src/lib/components/labs/experiments/SonicOrbit.svelte)).

## Tests

[`theory.test.ts`](../../src/lib/engine/audio/theory.test.ts) checks Euclidean evenness for every $`1 \le k \le n \le 32`$, that rotation is a cyclic shift, equal temperament around A440, and melodies that stay in register. [`labs.test.ts`](../../tests/labs.test.ts) presses **Play generative score**, waits for the bar and step readout and toggles a step cell. For the word:

| Claim                                       | How it is checked                                                                                                                                                                                                                        |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The slope is the true one                   | The way from picture to sound is the exact transpose of the way from sound to picture, on random numbers ([`find.test.ts`](../../src/lib/engine/audio/find.test.ts))                                                                     |
| Every step has the best length              | Halving or stretching any of the first steps ends higher                                                                                                                                                                                 |
| An endless sheet is filled as well as known | From phases by lot, a sheet without edges ends within a twentieth of the 37.1% that triangles leave, and not below it                                                                                                                    |
| One hole for each cell                      | The holes of a solid letter are counted and compared with the area of its ink                                                                                                                                                            |
| What you hear is the word                   | In a browser the word plays through the whole audio graph, and its picture is as far off the drawing as the sound was when found, to 1.5 points ([`sonic.test.ts`](../../tests/sonic.test.ts))                                           |
| The file is the word                        | The saved WAV is read back sample by sample, and its picture has the stem and the foot of an L                                                                                                                                           |
| Words never overlap, and nothing clips      | With the score underneath and the tempo changed on the way, two words never sound at once, a double press starts one, Stop leaves nothing to come, and no sample passes full scale                                                       |
| The classic way would not do as well | 240 rounds each of the page's search, of Griffin and Lim's and of its faster form, for 8 words, in the middle of three starts: on every pitch 35.3–37.5% off the drawing against 38.8–40.3% and 37.4–39.3%; on one note 4.0–10.2% against 7.3–14.9% and 6.2–14.7% ([`song-proof.mjs`](../tools/song-proof.mjs)) |
| Another program agrees                      | [`song-proof.mjs`](../tools/song-proof.mjs) finds 8 words in both voices and has ffmpeg draw the files, by hand and outside CI: every pitch ended 35.4–37.5% off the drawing and one note 4.0–10.3%, with holes within 3.3% of the cells |

## Limits

That comparison counts strength, which is what the page makes small. Griffin and Lim make the error in size small, and by that measure they are ahead on one note: 8.2% and 7.7% for LIGHT, where the page stays 9.2% off. On every pitch the faster form is level, with 25.4% against 25.4%. A sound on every pitch sounds like a rush of water, and not like a voice; one note hums. The picture depends on the bell it is taken through: another program shows the letters, but the holes only if its window has nearly the same width, as ffmpeg's ripples above show. A letter has edges, so its miss may fall to either side of the 37.1%, which holds for an endless sheet; and that is the best lattice known, not a proof that nothing else is better. The holes are not perfectly regular either, since the search stops in the first good arrangement. Eight letters are all that fit into three seconds and 22 overtones. The word is heard from inside the page: what a speaker, a room and a microphone do to it is not measured. In the score, a stall longer than 95&nbsp;ms can be heard: the scheduler then books steps at times that have already passed.

[← README](../../README.md#-deep-dives)

[^gabor]: D. Gabor, "Theory of Communication," _Journal of the Institution of Electrical Engineers_ 93(26), 1946. Named in [`picture.ts`](../../src/lib/engine/audio/picture.ts).

[^lbfgs]: D. C. Liu and J. Nocedal, "On the Limited Memory BFGS Method for Large Scale Optimization," _Mathematical Programming_ 45, 1989. The method is named in [`find.ts`](../../src/lib/engine/audio/find.ts), the paper is not.

[^griffin]: D. W. Griffin and J. S. Lim, "Signal Estimation from Modified Short-Time Fourier Transform," _IEEE Transactions on Acoustics, Speech, and Signal Processing_ 32(2), 1984. [`find.ts`](../../src/lib/engine/audio/find.ts) works in another way and does not cite it.

[^perraudin]: N. Perraudin, P. Balazs and P. L. Søndergaard, "A fast Griffin–Lim algorithm," _IEEE Workshop on Applications of Signal Processing to Audio and Acoustics_, 2013. Cited in [`griffin-lim.mjs`](../tools/griffin-lim.mjs).

[^flandrin]: P. Flandrin, "Time–Frequency Filtering Based on Spectrogram Zeros," _IEEE Signal Processing Letters_ 22(11), 2015. Named in [`find.ts`](../../src/lib/engine/audio/find.ts).

[^abrikosov]: A. A. Abrikosov, "On the Magnetic Properties of Superconductors of the Second Group," _Soviet Physics JETP_ 5(6), 1957. Named in [`picture.ts`](../../src/lib/engine/audio/picture.ts).

[^kleiner]: W. H. Kleiner, L. M. Roth and S. H. Autler, "Bulk Solution of Ginzburg–Landau Equations for Type II Superconductors: Upper Critical Field Region," _Physical Review_ 133(5A), 1964. Named in [`picture.ts`](../../src/lib/engine/audio/picture.ts).

[^chowning]: J. Chowning, "The Synthesis of Complex Audio Spectra by Means of Frequency Modulation," _Journal of the Audio Engineering Society_ 21(7), 1973. [`engine.ts`](../../src/lib/engine/audio/engine.ts) uses two-operator FM and does not cite it.

[^wilson]: C. Wilson, "A Tale of Two Clocks: Scheduling Web Audio with Precision," HTML5 Rocks, 2013. Named in [`engine.ts`](../../src/lib/engine/audio/engine.ts) and [`engines.md`](../engines.md).

[^toussaint]: G. Toussaint, "The Euclidean Algorithm Generates Traditional Musical Rhythms," _BRIDGES_, 2005. Cited in [`theory.ts`](../../src/lib/engine/audio/theory.ts).

[^bjorklund]: E. Bjorklund, "The Theory of Rep-Rate Pattern Generation in the SNS Timing System," SNS ASD Tech Note, 2003. Named in [`theory.ts`](../../src/lib/engine/audio/theory.ts) and [`engines.md`](../engines.md).
