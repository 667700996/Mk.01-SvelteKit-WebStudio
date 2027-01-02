[← README](../../README.md#-deep-dives)

# Relay

_Six engines pass a word on. None of them is told that it is a word: each sees the picture that the one before it made, finds what would cause it, and lets it happen._

**Source.** [`picture.ts`](../../src/lib/engine/relay/picture.ts) · [`stations.ts`](../../src/lib/engine/relay/stations.ts) · [`reader.ts`](../../src/lib/engine/relay/reader.ts) · [`print.ts`](../../src/lib/engine/relay/print.ts) · [`relay/work.ts`](../../src/lib/engine/relay/work.ts) · [`hands/`](../../src/lib/engine/relay/hands) · [`trades.ts`](../../src/lib/components/labs/relay/trades.ts) · [`line.svelte.ts`](../../src/lib/components/labs/relay/line.svelte.ts) · [`Relay.svelte`](../../src/lib/components/labs/relay/Relay.svelte)<br>
**Tests.** [`relay.test.ts`](../../src/lib/engine/relay/relay.test.ts) beside the source · [`relay.test.ts`](../../tests/relay.test.ts) in the browser

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../media/relay-dark.webp">
  <img src="../media/relay-light.webp" width="100%" alt="The relay's pictures, one row for each of six engines, with three pictures in each row: the cause that it found, in blue, what came of it, and what comes of the picture itself when that is taken for the cause. Machine: the outlines of three cams, and LIGHT in round strokes. Marbles: a gas of dots, and LIGHT set in marbles. Sound: a waveform, and LIGHT pierced with fine holes. Light: the relief of a pane of glass, and LIGHT as it falls on a table. Life: scattered squares, and LIGHT in square cells. Shadow: a solid on a plate, and LIGHT as its shadow. In the third column no word can be read.">
</picture>
<br><sub>In blue, what each engine found. Beside it, what came of that, which is all that the next one gets. On the right, what comes of the picture when nobody looks for a cause.</sub>
</div>

The flowchart shows one lap. The arrows between the engines carry a grey picture and nothing else:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: One lap of the relay
  accDescr: The word is printed once. The Machine finds cams that write that picture. Marbles finds a gas that comes together as what was written. Sound finds a sound that looks like the marbles. Light finds a pane of glass that throws the picture of the sound. Life finds the generation before that light. Shadow finds a solid with those cells in its shadow. The shadow may go round once more. Beside each engine, the picture that it was given is also taken for the cause as it is. A reader who does not know the word reads every picture.
  word(["a word,<br/>printed once"]):::ink
  subgraph A[" "]
    direction LR
    m["Machine<br/>three cams"]:::violet --> g["Marbles<br/>a gas"]:::violet --> s["Sound<br/>its samples"]:::violet
  end
  subgraph B[" "]
    direction LR
    l["Light<br/>a pane of glass"]:::violet --> c["Life<br/>the past"]:::violet --> h["Shadow<br/>a solid"]:::violet
  end
  word --> A --> B
  B -. another lap .-> A
  p["The picture itself<br/>taken for the cause"]:::ink
  A -.-> p
  B -.-> p
  p --> r
  A --> r["The reader<br/>knows 67 signs,<br/>and not the word"]:::accent
  B --> r
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style A fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style B fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

## Why

Each lab says that it finds the cause of a word and proves it forwards. But each also knows the word, and a sceptic may ask how much of the result was put in by hand. In a row there is no place for that. What the third engine gets went through a machine and a gas, and if they had lost the word, it could not know what was meant.

Another doubt is whether the looking is needed at all. So each engine also shows a third picture: what comes of it when nobody looks for a cause, and the picture itself is taken for one. The cams are cut in the outline of the picture, the marbles begin in it, it is played as a groove, the glass is as thick as it is dark, its cells live on, and walls stand on it as on a floor plan. What comes out of that is no word.

## Principle

What is passed on is a sheet of 512 × 256 greys. Every engine looks at it in the same way: slightly out of focus, and then ink or no ink, cut where the two halves are each as even as can be[^otsu]. From there on it does what its lab does:

| Engine      | What it finds                                         | What it passes on                                  | What it cannot keep                             |
| ----------- | ----------------------------------------------------- | -------------------------------------------------- | ----------------------------------------------- |
| **Machine** | cams that take a pen along the middle of every stroke, and back to ink that it left bare, such as the bar of a t | the line of that pen, as thick as the strokes were | corners, and how thick each stroke was |
| **Marbles** | the gas that comes together there after 4,000 steps   | the marbles, once the gas has run forwards         | anything narrower than a marble                 |
| **Sound**   | three seconds of sound whose picture this is          | that picture, worked out from the samples          | flat black: every sound is pierced with holes   |
| **Light**   | a pane of glass that bends light there                | where 600,000 rays land                            | a dark ground, and hard edges                   |
| **Life** | what was there before, in the Game of Life | the cells, after the rule has run | anything finer than a cell |
| **Shadow** | a solid with this shadow from the front and the side, on posts where a piece would hang in the air | the shadow of its triangles | loose parts, which it has to hold by a post |

## The reader

Nobody should take the page's word for it, so somebody else reads. The reader knows how 67 signs look in this typeface, in nine sizes, and not what it should find. It looks for the row of signs that leaves the least over of the picture. Where one sign ends is as open as what it is, so both are settled together, column by column[^bellman]:

<div align="center">

$`\displaystyle D(x) = \min\Bigl\{\, D(x-1) + \sum_y p(x, y)^2,\ \ \min_{s}\ \bigl[\, D(x - w_s) + \|p_{x,s} - s\|^2 + c \,\bigr] \Bigr\}`$

</div>

Here $`D(x)`$ is the least that can be left over up to column $`x`$, $`p`$ the picture, $`s`$ a printed sign and $`w_s`$ its width, and $`c`$ a small price for every sign, so that dust is not read as a full stop. A sign with little ink pays less, or no full stop would ever be worth its price. Every sign could stand at every column, in every size and a little higher or lower, so most are ruled out unseen: rows are first summed in bands of eight, and by Cauchy and Schwarz no sign can fit better than its bands do. What is only a bar may be an I, an l or a 1, and what is only a ring an O or a 0; there the neighbours decide, as they do for you. **Like what it was given** compares the two pictures point by point: 100% for the same, and 0% for no more than chance.

## Structure

The first screen shows all pictures of a lap in seven tiles, the printed word first. Under it each engine has a row: its cause, what came of it, and the picture taken for the cause. One worker does it all, engine by engine, and the page shows each result as it comes. The third pictures are made after the lap, and not while the word goes round and round. An engine that finds nothing says so and passes on what it was given. Wipe over a picture, change the order or leave an engine out, and everybody after that starts again; those before keep what they have. **Another lap** puts the last picture in at the top, and **Until it cannot be read** goes on by itself, for twelve laps at most.

## Cost

A lap of six engines took 15–36&nbsp;s for ten words on an Apple M4 that was busy with other work, all of it in a worker.

## Tests

The last five rows are printed by [`relay-proof.mjs`](../tools/relay-proof.mjs), for ten words. A second reader looks on there: the text recognition of macOS, which knows nothing of this page ([`vision.mjs`](../tools/vision.mjs)):

| Question                                     | Against                                                                                                                                                                                                      | Result                                                                                                               |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| Does an engine see more than the picture?    | the same engine, alone with that picture                                                                                                                                                                     | the same result, point for point (a unit test)                                                                       |
| Is what it passes on what came of its cause? | the same engine, with its cause spoiled by hand: a cam filed round, one marble moved by one unit, half of the sound silenced, the glass ground to a third, half the cells taken out, half the solid cut away | what comes out is no longer alike, for all six (a unit test)                                                         |
| Can the reader read?                         | other words in two sizes, with dust, and too low                                                                                                                                                             | every one, and nothing on an empty sheet (a unit test)                                                               |
| Does a word get through? | LIGHT, Hello, 2026, Quartz, STONE, MARBLE, Mk.01 and WHAT?, read after every engine | the page's reader reads 47 of 48 pictures right, and macOS 42. Up to Light both read every one. After Shadow the page takes Hello for Hallo; macOS fails on three words after Life and on three after Shadow, and takes Quartz for uzrti |
| Is the looking needed? | the picture itself taken for the cause, for 60 pictures | the page reads one of them right, and macOS none |
| How like is it, engine by engine? | the picture it was given | Machine 92–98%, Marbles 94–96%, Sound 97–99%, Light 98–100%, Life 88–94%, Shadow 93–96% |
| And the picture taken for the cause? | the same picture | 0–34%, but 62–94% for the walls on the floor plan, and 97% for the machine and an I |
| How long does it last? | lap after lap, until the page's reader reads something else | two laps for LIGHT, 2026, STONE, Mk.01 and WHAT?, one for Quartz and MARBLE, none for Hello. Then LIGHT is read as LIOHT. An I lasts all twelve |

[`relay.test.ts`](../../tests/relay.test.ts) also wipes with a finger, changes the order, leaves an engine out, sends the word round until it cannot be read, and passes on a word that the reader does not know.

## Limits

The reader knows Latin letters, digits and a few signs. Other words, such as 빛, are passed on all the same, and you are the reader. The reader of macOS does not read 빛 here either, nor an I that stands alone. Whether a bar is an I, an l or a 1, and a ring an O or a 0, it can only guess from what stands beside them. Marbles and cells have the size they have, so long words, whose letters are small, wear out first. Life takes the cells as they are first. Only where no past is found may it choose those that are about half ink, which looks frayed, and it leaves out a piece that has none even so; the row says so. A floor plan with walls on it can look a good deal like its picture, though nobody reads it. The engines agree on where a sheet has its middle, and nothing else.

[← README](../../README.md#-deep-dives)

[^otsu]: N. Otsu, "A Threshold Selection Method from Gray-Level Histograms," _IEEE Transactions on Systems, Man, and Cybernetics_ 9(1), 1979. Cited in [`picture.ts`](../../src/lib/engine/relay/picture.ts).

[^bellman]: R. Bellman, _Dynamic Programming_, Princeton University Press, 1957. Named in [`reader.ts`](../../src/lib/engine/relay/reader.ts).
