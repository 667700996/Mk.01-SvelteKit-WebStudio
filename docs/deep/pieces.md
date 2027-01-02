[← README](../../README.md#-deep-dives)

# Pieces

_A saved poster shows what causes a word, holds it to the last bit, and says nowhere what will come of it. Whoever opens the file has to let it happen._

**Source.** [`works/pieces/coder.ts`](../../src/lib/engine/works/pieces/coder.ts) · [`fields.ts`](../../src/lib/engine/works/pieces/fields.ts) · [`png.ts`](../../src/lib/engine/works/pieces/png.ts) · [`commission/piece.ts`](../../src/lib/engine/commission/piece.ts) · [`kinds.ts`](../../src/lib/engine/commission/kinds.ts) · [`harm.ts`](../../src/lib/engine/commission/harm.ts) · [`theatre/director.ts`](../../src/lib/engine/commission/theatre/director.ts) · [`Pieces.svelte`](../../src/lib/components/labs/pieces/Pieces.svelte)<br>
**Tests.** [`coder.test.ts`](../../src/lib/engine/works/pieces/coder.test.ts), [`commission.test.ts`](../../src/lib/engine/commission/commission.test.ts) and [`theatre.test.ts`](../../src/lib/engine/commission/theatre/theatre.test.ts) beside the source · [`pieces.test.ts`](../../tests/pieces.test.ts) in the browser

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../media/pieces-dark.webp">
  <img src="../media/pieces-light.webp" width="100%" alt="Three rows of six posters, all made for the word LIGHT. In the first row nothing says so: a gas of dots, the contours of a pane of glass, three ribbed discs, the lines of a sound, scattered cells and a solid seen from above. In the second row each of them is on the way: the gas draws together, light gathers under the glass, the discs turn and a pen writes, the lines swing upright, the cells fall into place and the solid tips over. In the third row all six read LIGHT, with what caused it still faintly behind.">
</picture>
<br><sub>Six posters of LIGHT, before they are pressed, a second later, and in the end. Every frame is worked out from the cause alone.</sub>
</div>

The flowchart shows the life of one file. Between the two browsers there is only a PNG:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: The life of a piece
  accDescr: In one browser a word is drawn, an engine finds a cause for it, a coder writes the cause down in whole numbers, and a seal is put on the picture and the cause together, in one PNG. In another browser the seal is checked, the same coder reads the cause, the cause runs, and a reader who has not been told the word reads what came of it.
  subgraph A["Your browser"]
    direction LR
    w(["a word"]):::ink --> f["an engine<br/>finds a cause"]:::violet --> c["a coder<br/>writes it down"]:::violet --> s["a seal on<br/>picture and cause"]:::violet
  end
  subgraph B["Any other browser"]
    direction LR
    k["the seal<br/>holds, or not"]:::violet --> r["the same coder<br/>reads it"]:::violet --> h["it happens"]:::violet --> v["the reader,<br/>not told the word"]:::accent
  end
  s --> p(["one PNG"]):::ink --> k
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style A fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style B fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

## Why

What a lab finds is gone when the tab is closed, and a screenshot of it proves nothing. A piece is meant to be given away. So the picture has to show the cause and not the word, the cause has to be in the file itself, and the receiver should not have to believe anybody: they press it and see.

## Principle: write it down once

A cause is a gas of marbles, a pane of glass, three cams, the samples of a sound, a field of cells or a solid. Each is described by a single function that both writes and reads: `bit(value, …)` codes the value or, when the coder reads, ignores it and gives back the one that was written. A description can then not be right in one direction and wrong in the other. All of it is whole numbers, because a file from one browser has to open in every other, and their fractions may differ in the last digit.

## The coder

Every bit costs as much as it was surprising[^rissanen]. Before each one, up to six counters say how likely a 1 is, each going by something else that the place reminds it of, and a mixer that has learned whom to believe weighs them[^mahoney]:

<div align="center">

$`\displaystyle p = \sigma\Bigl(\sum_i w_i \ln\frac{p_i}{1-p_i}\Bigr), \qquad w_i \leftarrow w_i + \eta\,(b - p)\,\ln\frac{p_i}{1-p_i}, \qquad \text{cost} = -\log_2 p(b)`$

</div>

Here $`p_i`$ is what counter $`i`$ expects, $`w_i`$ how far it is trusted, $`b`$ the bit that came, and $`\sigma`$ the logistic function. For rows of measures eight guessers go along, straight on, curved, like the row above or by a rule learned on the way, and only the distance from the one that did best lately is coded.

## The seal

The bytes go into the PNG as a chunk of their own, `caUS`, before the last one. The PNG standard gives the small and large letters a meaning: the picture does not need it, and an editor may not carry it over into a changed picture. Behind the cause stand 16 bytes of a SHA-256 over everything before the chunk, the cause, and everything after it. One changed bit, in the picture or in the cause, and the file is refused. The seal finds damage, not a forger: whoever has the source can seal a cause of their own, which then has to work as well.

## It happens

Pressing a poster does not fade one picture into another. The gas runs its 4,000 steps, light falls through the pane, the cams turn once, every line of the sound turns into the column of pitches that is in it, the cells live through their generations, and the solid is walked round until its shadow is in front. The six plays run in one worker on canvases handed over to it, forwards and backwards from any moment, and where a browser allows no workers, in the page.

## Damage

A slider spoils the cause by eight degrees, in the way that such a thing gets spoiled, and lets it happen again. The bars show how like the unharmed one each result is, and are blue as long as the reader reads the same:

| Piece     | What the degrees do                               | From … to                        |
| --------- | ------------------------------------------------- | -------------------------------- |
| **Gas**   | put one marble aside, of about a thousand         | 1/4,194,304 to 2.4 of its radius |
| **Glass** | leave every point of the pane too high or too low | 0.1 to 300&nbsp;µm               |
| **Cams**  | bend waves into the three rims                    | 3&nbsp;µm to 10&nbsp;mm          |
| **Sound** | add noise                                         | −40 to +30&nbsp;dB               |
| **Cells** | turn cells round                                  | 2 to 256 of them                 |
| **Solid** | break off splinters, five cells across            | 3 to 10,000 of them              |

## Tests

Unit tests hold the coder within 3% and fifteen bytes of Shannon's bound, flip single bits all over a file, hand over well-sealed files that no engine would make, and check that every play ends with what the engine itself works out. The figures below are printed by [`pieces-proof.mjs`](../tools/pieces-proof.mjs), medians of seven words (LIGHT, Hello, 2026, Quartz, BONES, I and WHAT?). The other programs are gzip, Brotli and xz at their strongest. They get the same whole numbers, prepared as an expert would do it: as they are, as first, second or third differences, in two dimensions and up to twice for the glass, with the sign folded in, with the bytes sorted by weight, and of all these ways the best.

| Piece     |  Bytes | of the best other program | of the plain numbers | Read up to                | To find it |  To open it | A frame, and the worst |
| --------- | -----: | ------------------------: | -------------------: | ------------------------- | ---------: | ----------: | ---------------------: |
| **Gas**   | 11,238 |                       99% |                  72% | no degree                 | 1.2&nbsp;s |  44&nbsp;ms |        17 · 34&nbsp;ms |
| **Glass** | 27,604 |                       96% |                  21% | degree 5, 10&nbsp;µm      | 0.8&nbsp;s | 113&nbsp;ms |        10 · 21&nbsp;ms |
| **Cams**  |  6,175 |                      103% |                  13% | degree 5, 0.3&nbsp;mm     | 1.4&nbsp;s |  36&nbsp;ms |        17 · 20&nbsp;ms |
| **Sound** | 29,991 |                       90% |                  61% | degree 5, 0&nbsp;dB       | 4.1&nbsp;s | 112&nbsp;ms |        14 · 18&nbsp;ms |
| **Cells** |    118 |                      115% |                  41% | degree 6, 32 cells        | 0.6&nbsp;s |  11&nbsp;ms |         5 · 18&nbsp;ms |
| **Solid** |  2,311 |                       61% |                   1% | degree 7, 3,000 splinters | 3.5&nbsp;s | 785&nbsp;ms |        33 · 43&nbsp;ms |

The times are medians on an Apple M4 that was busy with other work, for five of the words, a frame at 672 × 840 points including reading it back. So the coder gains where a cause has a structure that no general program looks for, in Solid and in Sound. Gas, Glass and Cams are a draw, but nobody had to try six ways first. For Cells it does not pay: the cause itself takes 90 bytes, and the seal and its frame 28 more.

The gas says something about the other five. Put one marble aside by a four-millionth of its radius, and after 4,000 steps most words are gone, because every collision multiplies the mistake. A pane of glass may be wrong by 10&nbsp;µm at every point, and the noise in a sound as loud as the sound.

## Limits

A poster survives only as the file it is: a service that compresses pictures again takes the cause out, and the page then says that there is none. The bytes are checked in Chromium only, although nothing in them depends on the browser. Opening trusts a file to be of our making and checks its measures, not its meaning. The reader knows Latin letters, digits and a few signs; of a drawing the page says how like it is, and nothing more. What you keep on the shelf stays in this browser, and is gone with its data.

[← README](../../README.md#-deep-dives)

[^rissanen]: J. Rissanen and G. G. Langdon, "[Arithmetic Coding](https://ieeexplore.ieee.org/document/5390830)," _IBM Journal of Research and Development_ 23(2), 149–162, 1979.

[^mahoney]: M. V. Mahoney, "[Adaptive Weighing of Context Models for Lossless Data Compression](https://cs.fit.edu/media/TechnicalReports/cs-2005-16.pdf)," Florida Institute of Technology, technical report CS-2005-16, 2005. Named in [`coder.ts`](../../src/lib/engine/works/pieces/coder.ts).
