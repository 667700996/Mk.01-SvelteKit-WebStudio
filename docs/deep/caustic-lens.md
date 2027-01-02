[← README](../../README.md#-deep-dives)

# Caustic Lens

_Light in the shape of a word, three ways: through a pane of clear glass that bends it into the letters, around one solid that casts another word each time it turns, or through a flat pane that holds the waves up until they meet as nine words._

**Source.** [`transport.ts`](../../src/lib/engine/optics/transport.ts) · [`cosine.ts`](../../src/lib/engine/optics/cosine.ts) · [`lens.ts`](../../src/lib/engine/optics/lens.ts) · [`design.ts`](../../src/lib/engine/optics/design.ts) · [`optics/scene.ts`](../../src/lib/engine/optics/scene.ts) · [`letters.ts`](../../src/lib/engine/shadow/letters.ts) · [`arrange.ts`](../../src/lib/engine/shadow/arrange.ts) · [`posts.ts`](../../src/lib/engine/shadow/posts.ts) · [`block.ts`](../../src/lib/engine/shadow/block.ts) · [`carve.ts`](../../src/lib/engine/shadow/carve.ts) · [`flesh.ts`](../../src/lib/engine/shadow/flesh.ts) · [`skin.ts`](../../src/lib/engine/shadow/skin.ts) · [`shadow/scene.ts`](../../src/lib/engine/shadow/scene.ts) · [`hologram/light.ts`](../../src/lib/engine/hologram/light.ts) · [`fourier.ts`](../../src/lib/engine/hologram/fourier.ts) · [`search.ts`](../../src/lib/engine/hologram/search.ts) · [`sum.ts`](../../src/lib/engine/hologram/sum.ts) · [`wish.ts`](../../src/lib/engine/hologram/wish.ts) · [`room.ts`](../../src/lib/engine/hologram/room.ts) · [`hologram/scene.ts`](../../src/lib/engine/hologram/scene.ts) · [`desk.ts`](../../src/lib/engine/desk.ts) · [`Glass.svelte`](../../src/lib/components/labs/caustic/Glass.svelte) · [`Shadow.svelte`](../../src/lib/components/labs/caustic/Shadow.svelte) · [`Hologram.svelte`](../../src/lib/components/labs/caustic/Hologram.svelte)<br>
**Tests.** [`optics.test.ts`](../../src/lib/engine/optics/optics.test.ts), [`shadow.test.ts`](../../src/lib/engine/shadow/shadow.test.ts) and [`hologram.test.ts`](../../src/lib/engine/hologram/hologram.test.ts) beside the source · [`desk.test.ts`](../../src/lib/engine/desk.test.ts) · [`lens.test.ts`](../../tests/lens.test.ts), [`shadow.test.ts`](../../tests/shadow.test.ts) and [`hologram.test.ts`](../../tests/hologram.test.ts) in the browser · [`labs.test.ts`](../../tests/labs.test.ts)

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../media/shadow-turns-dark.webp">
  <img src="../media/shadow-turns-light.webp" width="100%" alt="The same solid three times, each time turned by 60° on its table. It looks like a thicket of white posts. Its shadow on the wall reads LIGHT, then SHADE, then GLASS.">
</picture>
<br><sub>One solid at 0°, 60° and 120°. The scene holds triangles and a lamp, and no word.</sub>

<img src="../media/hologram-places.webp" width="100%" alt="The same pane three times, with the card 12, 18 and 36 centimetres behind it. On the card stand ONE CLEAR PANE, then HAS NINE WORDS, then FOR THREE LAMPS, each time a red, a green and a blue word.">
<br><sub>One pane, and the card at 12, 18 and 36&nbsp;cm. Nothing else is changed between the pictures.</sub>
</div>

The first flowchart shows the way from three words to one solid, and the check that lays its shadows over them:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: From three words to one solid, and back
  accDescr: In a worker, the letters of three words are moved by lot, and each move is judged by the largest solid the words allow. That solid is peeled from outside down to its bone, and flesh is put round it again within the largest. The surface of what remains is a net of triangles, which goes to the screen and into the STL file. Then the triangles are projected along each of the three directions and compared with the words.
  words(["three words<br/>one from each side"]):::ink
  subgraph S["Backwards · find the solid"]
    direction LR
    move["Move the letters<br/>until they agree"]:::violet --> hull["The largest solid<br/>that no word forbids"]:::violet --> peel["Peel it to the bone<br/>and put flesh round it"]:::violet
    hull -. judges each move .-> move
  end
  subgraph F["Forwards · check it"]
    direction LR
    cast["Project the triangles<br/>along each direction"]:::accent --> over["Lay the shadows<br/>over the words"]:::accent
  end
  words --> S --> net[("a net of triangles, on screen<br/>and as an STL solid")]:::ink
  net --> F --> same(["dark on the letters<br/>and dark beside them"]):::ink
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style S fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style F fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

The second flowchart shows the way from a word to a pane, and the way back that checks it:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: From a word to a glass, and back
  accDescr: In a worker, the word becomes a map of how much light each cell of the table should get. Optimal transport finds where every ray must land. Snell's law, solved for the surface, gives the slope of the glass at every cell, and a Poisson equation turns slopes into heights. Then the check runs the other way: rays fall on the finished heights, refract, and are counted on the table, and the count is compared with the word. The page draws the heights, throws light through them and saves them as a solid.
  word(["the word, as light wanted<br/>on every cell of the table"]):::ink
  subgraph S["Backwards · solve for the glass"]
    direction LR
    ot["Optimal transport<br/>where each ray must land"]:::violet --> snell["Snell's law, inverted<br/>the slope that sends it there"]:::violet --> poisson["Poisson equation<br/>slopes to heights"]:::violet
  end
  subgraph F["Forwards · check the glass"]
    direction LR
    rays["2,000,000 rays<br/>through both surfaces"]:::accent --> count["Count them<br/>on the table"]:::accent
  end
  word --> S --> pane[("the pane, on screen<br/>and as an STL solid")]:::ink
  pane --> F --> same(["compared with<br/>the word"]):::ink
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style S fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style F fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

## How the solid works

### Why

A shadow says little about what casts it: endlessly many solids have the same one. So there is room to ask for a second word, and a third, of the same solid. The question is no longer only _which_ solid, but whether there is one at all.

### Principle

Every word forbids. A ray that should reach the wall between two letters may meet nothing on its way, so every cell of the block that lies on such a ray has to go. What is left when all the words have had their say, as far as it hangs together with the plinth, is the _largest_ solid there can be. That settles the question:

- **It proves what cannot be.** Any solid in one piece that is made of these cells and keeps to these letters is a part of the largest one. If a spot of a letter is lit behind that, none of them could darken it, and the lab says how much of each word this is.
- **Two words agree** wherever both have ink at the same height. Three seldom do. Cut LIGHT, SHADE and GLASS out of one block as they are set, and 58 loose pieces hang in the air. Once those have fallen, 95.4%, 96.9% and 88.2% of the letters are dark. The page does this too, and prints it beside its own solid.
- **So the letters move.** Nobody minds a letter a little to the left, or a little wider. Simulated annealing[^annealing] tries 240 moves from each of five starts, every one judged by the largest solid it allows. That happens on a grid half as fine; the best of the five goes on for another 100 moves on the real one. Each word counts the same in that, however little ink it has. For these three words, no more than 0.9% of any stays lit.
- **One piece has one shadow.** The shadow of a connected thing is connected. So all letters stand on a plinth, and the dot of an i, or a stroke of 빛, gets a bridge two cells wide.
- **A word must not leave the others without ground.** Where one word has no ink at some height there is no solid, and the other words lose that height too. Above a dash that is nearly everything. Such a word is set between two posts, one on each side, and the others stand on those ([`posts.ts`](../../src/lib/engine/shadow/posts.ts)). With “-” beside WORD, all of WORD is dark; without the posts, nothing of either is left. Where more than 4% of a word stays lit all the same, the page says how much of which.
- **Some words do not come apart.** Hebrew, Arabic or Devanagari is drawn as a browser writes it, in one piece, and moves as a whole.

Then the solid is taken apart from the outside, cell by cell. A cell goes if every ray through it meets another, and if its neighbours hang together without it. What remains is bone: 7% of the largest solid, for these three words, and 3–13% for the thirteen sets that were measured. The slider puts flesh round it again, but never outside the largest, so the shadows cannot tell.

There is a floor as well. At each height a word needs at least one cell for every column of ink, so the widest of the words at that height says how few cells could ever do:

<div align="center">

$`\displaystyle \text{cells} \;\ge\; \sum_{z} \max_k \bigl|\{\,u : \text{word}_k(u, z) \text{ is dark}\,\}\bigr|`$

</div>

### Structure

The block has 186 × 186 × 76 cells, and all of this runs in a worker. Its surface is a net with one point for every corner where full and empty cells meet, and a second one where two sheets of surface pass there, so that posts which touch along an edge stay two. A point begins where the edge of a letter runs through the cell, not in the middle of it. The points then settle between their neighbours, but none moves more than 0.3 cells from home[^nets], and one on such an edge no more than 0.12. Every other round pushes them out again, or thin posts would waste away[^taubin]. Hollows that nothing could get out of are filled. A rough cut of the words as they are stands on the table while the letters still move. The scene draws the net twice: once as the lamp sees it, keeping only how far each ray gets, and once as you do. The wall is dark where the lamp's ray ended early. **Save as STL** writes the same net, 100&nbsp;mm wide.

### Cost

On an Apple M4 that was busy with other work, three words took 5.0–11.6&nbsp;s and two words 2.4–5.3&nbsp;s; the rough cut is there within a second. Turning costs two passes over the net a frame, and nothing at rest. If four frames in a row take longer than 60&nbsp;ms each, no GPU is at work: the scene then draws a net of half as many triangles, at 40% of the size, and starts no frame before the last one is done.

### Tests

The last three rows are printed by [`shadow-proof.mjs`](../tools/shadow-proof.mjs). The check behind them lays the triangles of the finished net over the word, at four times its resolution, and knows nothing of cells:

| Question                                | Against                                     | Result                                                                                                              |
| --------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Are the shadows of the cells the words? | every ray, one by one                       | the same to the cell (a unit test)                                                                                  |
| Is the largest solid the largest?       | every cell that it leaves out               | each is forbidden, or does not touch it (a unit test)                                                               |
| Is any bone to spare?                   | the solid less one cell, for every cell     | no loose end is left (a unit test)                                                                                  |
| Can the solid be made?                  | the edges of the net                        | each belongs to two triangles, which walk it in opposite ways (a unit test)                                         |
| Does the saved file cast them?          | the words as the browser itself writes them | of all the ink in either, 94% is in both for LIFE and 92% for שלום ([`shadow.test.ts`](../../tests/shadow.test.ts)) |
| Do the triangles still cast the words?  | the words, for five sets of three           | 97.4–99.7% of the letters dark; for LIGHT, SHADE and GLASS 99.5%, 99.1% and 99.1%, with 0.9%, 4.0% and 3.3% as much dark beside them |
| And two words?                          | the words, for five sets of two, such as 빛 and 어둠 | 98.6–100% dark |
| Would the plain way do?                 | the words cut out of one block as they are, once what hangs in the air has fallen | 88.2–100% dark for the same five sets, with 38–63 loose pieces and over three times as many cells; 37.8% and 27.4% for 빛 and 어둠. HOT and COLD, and Hello and world, need nothing else |

[`shadow.test.ts`](../../tests/shadow.test.ts) turns the table on both devices, leaves words out, checks that the table stops for a hand, and saves the solid.

### Limits

No solid has been printed yet. The light is level and parallel, as from a low sun; a small lamp has to stand a few metres away, or the letters spread. Something dark is always left beside the letters, because smooth posts bulge past the steps of the cells; the page prints how much. Posts at the thinnest setting are 1.2&nbsp;mm across, which not every printer can do. Letters are drawn tall to fill the block, and moving them changes how evenly they are spaced. The bone is light, but it is not the lightest there is: only the floor under it is proven, and only for cells of this size. Posts beside a word can be seen in its shadow. Some words forbid each other too much for any of this: of 你好, 世界 and 光 together 61% is lost, and of नमस्ते with two others 31%. The lab says so. A letter made of several floating strokes, as in 그림자, shows its bridges.

## How the hologram works

### Why

A lens bends light and a solid stops it. There is a third way: to let all of it through, and only make it late. Where waves from every part of a pane arrive in step there is light, and where they do not there is none. Gabor saw in 1948 that this can hold a whole picture[^hologram]. The step depends on the colour and on how far the light has to go, so one relief can hold a picture for each. This lab asks for nine, and for letters that stand clear of what the other eight leave behind.

### Principle

The pane is fused silica, and each of its 512 × 512 squares, 6&nbsp;µm wide, is etched to a depth of its own, up to 5&nbsp;µm. Light is slower in glass, by a factor $`n`$ that Malitson measured[^malitson], so a square that is etched deeper by $`d`$ lets a lamp's light through earlier, by $`(n-1)\,d`$. From there every square sends out a wave, a little less of it to the side than straight on, which is left out here. On a card at distance $`z`$ their sum is:

<div align="center">

$`\displaystyle U(\mathbf{x}) = \frac{z}{i\lambda} \sum_{\mathbf{s}} e^{-2\pi i\,(n-1)\,d_\mathbf{s}/\lambda}\; \frac{e^{2\pi i\,r/\lambda}}{r^2}\,a^2, \qquad r = \sqrt{z^2 + \lVert\mathbf{x}-\mathbf{s}\rVert^2}`$

</div>

To find a word in that, ask the other way round:

- **The mistake comes back.** For each lamp and each card the page works out how bright it is, compares that with the letters, and sends the difference back through the same distance. What arrives at a square says how it should be changed for that word. The advice for all nine is added up, and every square takes a step of its own length, by Adam[^adam], a hundred times. The picture has one point for every grain of the light, and asked for these alone the light would be rough in between. So each attempt looks at other points, a quarter of a step beside them, in four directions in turn.
- **Only brightness is asked for.** In which phase the light arrives is left open. Nine words would be far too many orders for one depth in each square, were it not for that freedom.
- **The light beside the words may go anywhere but between them.** Only the card counts. What no letter can use ends up as a grey haze around it, and so the letters get only 9–12% of their lamp's light each.
- **Words of one lamp are made as wide as each other,** as far as letters bear to be stretched, and each lamp keeps its own row. Light can be steered, but not left over: where one word needs more of it than the next, the rest stays as a stain.

### Structure

With the square of the distance in place of the root, which is exact enough here, the sum is a Fourier transform. [`fourier.ts`](../../src/lib/engine/hologram/fourier.ts) does it on the GPU, in three passes for 512 squares, in an order that needs no sorting[^stockham], and two fields at a time, one in each half of a texel. An attempt takes ten of them: nine pictures in five pairs, there and back. The stage is drawn from the same light. The mist in the beam is a stack of 112 cards, worked out again when the glass changes, a coarse one first, and the length of the beam is drawn nine times shorter than it is. Once the pane is done the card goes to 12, 18 and 36&nbsp;cm by itself, until a hand takes it. When the search is done, a worker adds up the sum above as it stands, over all 262,144 squares, for one row of points through each word.

### Cost

The search took 2.2–5.5&nbsp;s on the GPU of an Apple M4 that was busy with other work, over seven sets of nine words. Where an attempt takes too long the page turns to a pane of 256 or 128 squares a side, which is smaller and writes more coarsely; on a processor that plays the GPU it draws only every tenth attempt.

### Tests

[`hologram-proof.mjs`](../tools/hologram-proof.mjs) prints these figures for the seven sets. Contrast is how bright a letter is against the card between and right beside the letters, with all three lamps on. A range is that of the seven sets, each taken by the median of its nine words:

| Question                      | Against                                                   | Result                                                                                          |
| ----------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Is the transform right?       | the sum it stands for, written out                        | the same to 2 × 10⁻⁵ ([`hologram.test.ts`](../../tests/hologram.test.ts))                       |
| Is the advice right?          | small changes of half of the squares, up and down         | the slope to within 5% ([`hologram.test.ts`](../../tests/hologram.test.ts))                     |
| Is the long sum right?        | Fresnel's integrals, a grating and a lens                 | agreed ([`hologram.test.ts`](../../src/lib/engine/hologram/hologram.test.ts))                   |
| Can all nine words be read? | the card beside them | 5.4–8.7 times as bright, 4.4 in the worst word of 63 |
| And between the points that the search looked at? | the light in the middle of four of them | 5.1–8.0 times, 4.3 in the worst word |
| How even is a letter? | the light within it | it varies by 0.70–0.85 of its mean |
| Is the quick light the light? | every wave, added up | the same contrast along 63 rows; off by 4.2–7.1% of the light in a row on average, 15.8% in the worst |
| Does a piece of it hold them? | a half, and a quarter | 5.0–7.6 times, and 4.6–6.7, with 2.3 in the worst word |
| And a pane with a hole? | the middle covered | 4.8–7.2 times, 3.8 in the worst word |
| How well must it be made? | 5% and 10% too shallow or too deep | 3.8–6.9 times, and 2.2–4.0 |
| How many depths does it need? | 32, 16 and 8 of them | 4.6–7.7, 3.1–5.5 and 1.4–2.2 times |
| Would the plain way do? | phases carried to and fro[^gerchberg], card by card | 2.3–3.7 times, 2.0 in the worst word |

[`hologram.test.ts`](../../tests/hologram.test.ts) also slides the card, switches lamps, blacks out the glass and follows a link, on both devices, and looks for a pane while the stage is out of sight.

### Limits

No such pane has been made yet. Steps of 6&nbsp;µm and depths of a few micrometres are within reach of a mask writer, but the depth has to be right to about 5%, and nothing here has been tried on glass. The lamps are lasers, with flat waves that come straight on, and a real laser would add a speckle of its own. The piece that is left sits in a black mount; an open gap would let a white square through that outshines the words. A tenth of the light in each word is not much, and the haze around the card takes most of the rest. Within a letter the light is grainy, and no even stroke. Where you leave a word out, its row does not get dark: what glows there is light on its way to the next card, and the page says so. Words of more than eight letters get thin, and an emoji is only its outline, filled.

## How the glass works

### Why

The bright lines at the bottom of a pool are light that the surface has bent and gathered. To gather it into a chosen word, somebody has to decide which ray goes where. There are endless ways to share even light out over a word, and most of them need rays that cross, so no single smooth surface can do them.

### Principle

One way moves the light least, counting distance squared, and Brenier showed that it is the gradient of a convex function[^brenier]. Rays that follow such a map never cross, which is just what one lens surface can do. The map is $`T(\mathbf{x}) = \mathbf{x} - \nabla\psi(\mathbf{x})`$, and $`\psi`$ maximises the dual of the transport problem:

<div align="center">

$`\displaystyle \begin{aligned} \max_{\varphi}\ & \int \varphi\, d\nu + \int \varphi^{c}\, d\mu\\ \varphi^{c}(\mathbf{x}) &= \min_{\mathbf{y}}\ \tfrac12\lVert\mathbf{x}-\mathbf{y}\rVert^2 - \varphi(\mathbf{y}) \end{aligned}`$

</div>

$`\mu`$ is the even light on the pane and $`\nu`$ the word on the table. Two facts keep this fast enough to do while you type:

- **The minimum over every pair of cells is an envelope of parabolas.** It splits into rows and columns, and each takes a single sweep[^felzenszwalb]. So the transform costs one pass over the grid, not one pass for each cell.
- **The right step is the solution of a Poisson equation.** The back-and-forth method[^bfm] climbs on $`\varphi`$ and on $`\psi`$ in turn and smooths each step with $`(-\Delta)^{-1}`$. A cosine transform solves that at once, because its waves already meet the edges as light in a frame does.

For LIGHT, 34.1% of the light lands on the letters, of 34.5% that was asked for. The plain way, a pane that is simply curved as much as the word is bright, brings 23.3%, for its rays have moved before they arrive, and with a strong word they cross. A flat pane leaves 13.9% there.

The glass follows from Snell's law. A ray that enters the flat top straight travels inside along $`-\hat{\mathbf{z}}`$ and has to leave along the unit vector $`\mathbf{r}`$ towards its landing spot. The surface that turns the one into the other has a normal along $`n(-\hat{\mathbf{z}}) - \mathbf{r}`$, so its slope is known without approximation:

<div align="center">

$`\displaystyle \nabla h = -\frac{\mathbf{r}_{xy}}{n + r_z}`$

</div>

Heights with those slopes solve one more Poisson equation. Where a ray leaves depends on the height itself, so the lab shapes the pane and aims again four times.

### Structure

The page puts the word on a grid of 512 × 256 cells and hands it to a worker, which solves on coarser grids first and reports every round. `desk.ts` is the worker's desk: only the newest job counts, a busy worker is let go rather than waited for, and without workers the same generator runs on the page in small turns. The scene then lays the pane on the table as a net of triangles, each vertex where its ray lands. A triangle is as bright as it has shrunk, and where the net folds the brightness adds up. Less light than on the open table is never drawn brighter, and the darker tones lie closer together by day than by night: LIGHT stands at 9.5:1 against its ground by day, and at 11.0:1 by night. Nothing in the scene knows the word: at the wrong height the same net draws something else. The picture itself is one ray for every quarter of a pixel, traced through both faces of the pane.

### Cost

Shaping took a median of 1.7&nbsp;s for sixteen words on an Apple M4 that was busy with other work, in the worker. If the second frame takes longer than 90&nbsp;ms, no GPU is at work, and the scene draws a net sixteen times as coarse at a third of the size.

### Tests

The solver and the check share no formula: one inverts Snell's law for a slope, the other refracts vectors at a surface it has only heights for. The last two rows are printed by [`lens-proof.mjs`](../tools/lens-proof.mjs), with 2,000,000 rays for each pane:

| Question                             | Against                                          | Result                                                                                         |
| ------------------------------------ | ------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Is the envelope the minimum?         | a search over every pair of cells                | equal to 12 decimals (a unit test)                                                             |
| Is the map the best one?             | the one-dimensional answer, known in closed form | every probe lands within half a hundredth of the width (a unit test)                           |
| Does any ray cross another?          | the order of the landing spots, along every row  | none (a unit test)                                                                             |
| Can the solid be made?               | the edges of the STL, each walked once each way  | closed, and as thick as it says (a unit test)                                                  |
| Does the light fall where it should? | the word, over sixteen words | correlation 0.996 in the median and 0.992 at worst; the share of light on the letters within 0.7 points of what was asked |
| Would the plain way do? | a pane curved as much as the word is bright, at the best of six strengths | correlation 0.23 in the median, 0.739 at best |

[`lens.test.ts`](../../tests/lens.test.ts) shapes a Latin and a Korean word on both devices, moves the pane out of focus, saves the solid, and runs once with workers blocked.

### Limits

No pane has been made yet, so everything here is computed light. The STL is acrylic (n&nbsp;=&nbsp;1.49), 120&nbsp;mm wide and made to hang 120&nbsp;mm above the table with its shaped side down; it has to be milled and polished, because the steps of a printed layer scatter the light. Reflections, colour fringes and the grain of a tool are not modelled. The glass is flat only to the eye: LIGHT needs 3.09&nbsp;mm of relief, and in raking light the letters show in the surface. The space between the letters cannot be quite dark, because one smooth surface cannot tear the light apart; the darkest setting asks for 15% of what falls on the letters, and leaves LIGHT with 16%.

[← README](../../README.md#-deep-dives)

[^annealing]: S. Kirkpatrick, C. D. Gelatt and M. P. Vecchi, "Optimization by Simulated Annealing," _Science_ 220(4598), 1983. Cited in [`arrange.ts`](../../src/lib/engine/shadow/arrange.ts).

[^nets]: S. F. F. Gibson, "Constrained Elastic Surface Nets: Generating Smooth Surfaces from Binary Segmented Data," _MICCAI_, 1998, [doi:10.1007/BFb0056277](https://doi.org/10.1007/BFb0056277). Cited in [`skin.ts`](../../src/lib/engine/shadow/skin.ts).

[^taubin]: G. Taubin, "A Signal Processing Approach to Fair Surface Design," _SIGGRAPH_, 1995. Cited in [`skin.ts`](../../src/lib/engine/shadow/skin.ts).

[^hologram]: D. Gabor, "A New Microscopic Principle," _Nature_ 161, 1948, [doi:10.1038/161777a0](https://doi.org/10.1038/161777a0). The code does not cite it.

[^malitson]: I. H. Malitson, "Interspecimen Comparison of the Refractive Index of Fused Silica," _Journal of the Optical Society of America_ 55(10), 1965. Cited in [`light.ts`](../../src/lib/engine/hologram/light.ts).

[^adam]: D. P. Kingma and J. Ba, "Adam: A Method for Stochastic Optimization," _ICLR_, 2015 ([arXiv:1412.6980](https://arxiv.org/abs/1412.6980)). Named in [`shaders.ts`](../../src/lib/engine/tissue/shaders.ts) and [`search.ts`](../../src/lib/engine/hologram/search.ts).

[^stockham]: T. G. Stockham, "High-Speed Convolution and Correlation," _AFIPS Spring Joint Computer Conference_, 1966, [doi:10.1145/1464182.1464209](https://doi.org/10.1145/1464182.1464209). Cited in [`fourier.ts`](../../src/lib/engine/hologram/fourier.ts).

[^gerchberg]: R. W. Gerchberg and W. O. Saxton, "A Practical Algorithm for the Determination of Phase from Image and Diffraction Plane Pictures," _Optik_ 35, 1972. Cited in [`hologram-proof.mjs`](../tools/hologram-proof.mjs).

[^brenier]: Y. Brenier, "Polar factorization and monotone rearrangement of vector-valued functions," _Communications on Pure and Applied Mathematics_ 44(4), 1991. Cited in [`transport.ts`](../../src/lib/engine/optics/transport.ts) and [`distance.ts`](../../src/lib/engine/glyph/distance.ts).

[^felzenszwalb]: P. F. Felzenszwalb and D. P. Huttenlocher, "Distance Transforms of Sampled Functions," _Theory of Computing_ 8, 2012. Cited in [`transport.ts`](../../src/lib/engine/optics/transport.ts).

[^bfm]: M. Jacobs and F. Léger, "A fast approach to optimal transport: the back-and-forth method," _Numerische Mathematik_ 146, 2020. Cited in [`transport.ts`](../../src/lib/engine/optics/transport.ts).
