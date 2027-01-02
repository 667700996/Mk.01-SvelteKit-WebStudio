[← README](../../README.md#-deep-dives)

# Glyph Suite

_Every letter becomes a drum: the page works out the pitches that the letter's own shape can sound. Ask for a chord, and it works out the shape instead. In two other modes thousands of grains go from word to word with the least way in all, and marbles fly apart and come together again as the word, by the laws of motion alone._

**Source.** [`membrane.ts`](../../src/lib/engine/glyph/membrane.ts) · [`tune.ts`](../../src/lib/engine/glyph/tune.ts) · [`distance.ts`](../../src/lib/engine/glyph/distance.ts) · [`outline.ts`](../../src/lib/engine/ground/outline.ts) · [`chords.ts`](../../src/lib/engine/glyph/chords.ts) · [`skins.ts`](../../src/lib/engine/glyph/skins.ts) · [`strike.ts`](../../src/lib/engine/glyph/strike.ts) · [`twins.ts`](../../src/lib/engine/glyph/twins.ts) · [`drum.ts`](../../src/lib/engine/glyph/drum.ts) · [`drum-keys.ts`](../../src/lib/engine/glyph/drum-keys.ts) · [`pairs.ts`](../../src/lib/engine/swarm/pairs.ts) · [`crossings.ts`](../../src/lib/engine/swarm/crossings.ts) · [`grains.ts`](../../src/lib/engine/swarm/grains.ts) · [`rivals.ts`](../../src/lib/engine/swarm/rivals.ts) · [`crowd.ts`](../../src/lib/engine/swarm/crowd.ts) · [`gas.ts`](../../src/lib/engine/gas/gas.ts) · [`gas/work.ts`](../../src/lib/engine/gas/work.ts)<br>
**Tests.** [`membrane.test.ts`](../../src/lib/engine/glyph/membrane.test.ts) · [`tune.test.ts`](../../src/lib/engine/glyph/tune.test.ts) · [`strike.test.ts`](../../src/lib/engine/glyph/strike.test.ts) · [`drum-keys.test.ts`](../../src/lib/engine/glyph/drum-keys.test.ts) · [`swarm.test.ts`](../../src/lib/engine/swarm/swarm.test.ts) · [`crowd.test.ts`](../../src/lib/engine/swarm/crowd.test.ts) · [`gas.test.ts`](../../src/lib/engine/gas/gas.test.ts) · in the browser [`drum.test.ts`](../../tests/drum.test.ts), [`swarm.test.ts`](../../tests/swarm.test.ts), [`marbles.test.ts`](../../tests/marbles.test.ts) and [`labs.test.ts`](../../tests/labs.test.ts)

The lab has three modes: Swarm, which opens first, Marbles and Drum. The flowchart shows Drum, which solves a word once and then only adds up what it found:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: From a word to a struck drum
  accDescr: Once for each word, in a module worker: every connected piece of the word becomes a skin, the skin becomes a sparse matrix that knows where the outline cuts each cell, the matrix is factorised, a Lanczos iteration finds 40 modes, and a count of signs shows whether any was missed. At every blow, on the page: the mallet gives each mode a push, and the sum of the modes is both the sound and the picture.
  word(["a word"]):::ink
  subgraph S["① Once a word · in a worker"]
    direction LR
    skin["Skins, one per<br/>connected piece"]:::violet --> matrix["Matrix,<br/>outline cut<br/>into the cells"]:::violet --> factor["Factorise<br/>A = LDLᵀ"]:::violet --> modes["Lanczos<br/>40 modes"]:::violet --> count["Count signs:<br/>any missed?"]:::violet
  end
  subgraph B["② Every blow · on the page"]
    direction LR
    push["A push for each<br/>mode, by where<br/>the mallet lands"]:::accent --> sum["Add up<br/>the modes"]:::accent --> sound["Sound:<br/>fading sines"]:::accent
    sum --> picture["Picture:<br/>the same sum,<br/>in a shader"]:::accent
  end
  word --> S --> B
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style S fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style B fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

## How it works

### Why

The shape of a drum fixes its pitches, so every letter has a sound that nobody composed. In 1966 Mark Kac asked whether the pitches also fix the shape[^kac]. They do not, and the **Twins** chip shows it: two different shapes with the same pitches[^gordon].

### Principle

A skin held still along its outline moves in modes. Each mode has a shape $`\varphi_k`$ and a number $`\lambda_k`$, and its pitch goes as the square root of that number. A blow pushes each mode by the average $`a_k`$ of its shape under the mallet, and each then fades at a rate $`d_k`$ of its own. $`f_{\text{low}}`$ is the **Lowest pitch** slider and $`\lambda_{\text{low}}`$ the lowest number in the word, so the letters keep their intervals:

<div align="center">

$`\displaystyle \begin{aligned} -\nabla^2\varphi_k &= \lambda_k\,\varphi_k, \quad \varphi_k = 0 \text{ on the outline}\\ f_k &= f_{\text{low}}\,\sqrt{\lambda_k / \lambda_{\text{low}}}\\ u(\mathbf{x}, t) &\propto \textstyle\sum_k \dfrac{a_k}{f_k}\,\varphi_k(\mathbf{x})\,e^{-d_k t}\sin(2\pi f_k t) \end{aligned}`$

</div>

A soft mallet covers several ripples of a high mode, which cancel under it, so it sounds duller. The picture runs 60 times slower than the sound.

### Structure

Five steps lead from the word to its pitches:

- **Skins.** Each connected piece of the word is a skin of its own, so an "i" is two drums and a "B" is one with two holes. A letter and its dots have one key. Letters that are written as one stroke, as in Arabic, are one skin, and so have one key between them.
- **The matrix.** Between two grid points the outline can fall anywhere. A symmetric five-point Laplacian[^gibou] keeps the exact place, so a smooth letter is not solved as a staircase.
- **The factors.** Reverse Cuthill–McKee numbering[^cuthill] runs from one end of the letter to the other. It keeps the band of the matrix thin: an M then takes 2.8 million multiplications to factorise, not 15.3 million.
- **The modes.** A Lanczos iteration[^lanczos] on the inverse finds the lowest modes first, because there they are the largest.
- **The count.** Factorising $`A - \sigma I`$ shows how many pitches lie below $`\sigma`$: as many as there are negative signs in $`D`$ (Sylvester's law of inertia). While the count is higher than the number found, the search goes on, for up to 12 rounds. The lab shows the difference as **Missed**.

### Backwards: from a chord to a shape

The intervals between a drum's pitches depend on its outline alone, since tension moves them all together. So a chord is a question about the outline. **Bend the letters into** asks it: major (4:5:6), minor (10:12:15) or **Song**, which gives one chord of I–vi–IV–V to each letter in turn.

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: From a chord to the shape of a letter
  accDescr: A loop in the worker. The letter is solved for its three lowest modes. Each mode gives the slope of its pitch against every point of the outline. The least smooth swell that brings both intervals nearer moves the outline, and the letter is solved again. Once its own grid is satisfied, the letter is cut afresh and solved on a finer grid, and the aim is corrected by the difference. When both agree, a third grid checks the result.
  solve["Solve the letter,<br/>3 lowest modes"]:::violet --> slope["Slope of each<br/>pitch at every<br/>outline point"]:::violet --> move["Least smooth<br/>swell that closes<br/>both intervals"]:::accent --> solve
  solve -->|"satisfied"| finer["Cut afresh,<br/>ask a finer grid,<br/>correct the aim"]:::accent
  finer -->|"differs"| solve
  finer -->|"agrees"| check["Check on a<br/>third grid"]:::ink
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
```

- **The slope.** Pushing the outline out by $`h`$ lowers a pitch by the square of how steeply its mode meets the outline there, as Hadamard found in 1908[^hadamard]. On the grid it is exact and costs nothing: with $`\varphi_i`$ the mode at the last point inside and $`\theta_i`$ its distance to the outline, in cells,

<div align="center">

$`\displaystyle \frac{\partial \lambda}{\partial h} = -\left(\frac{\partial \varphi}{\partial n}\right)^2 \;\longrightarrow\; \frac{\partial \lambda}{\partial h_i} = -\frac{\varphi_i^2}{\theta_i^2}`$

</div>

- **The step.** Countless swells would do. The lab takes the smallest one that is smooth on the scale of a stroke and closes both intervals by the same share, at most half a semitone a round. That is a system of two equations. If a step makes things worse, it starts again from the same place with half the share.
- **The outline.** It is the zero line of a signed distance[^felzenszwalb] plus the pushes so far, so it can move without points that tangle. Two letters that swell into one gap each keep to their own half of it, and leave 1.5 cells between them. A notch narrower than 1.6 cells is filled, because no grid can tell how deep it goes.
- **The correction.** A coarse grid can be 35 cents wrong at the sharp notches of an M. So the lab asks a finer grid as well, and aims off by the difference, up to four times. The figure it shows comes from a third grid, which had no part in the tuning.
- **The strike.** Each note is strongest somewhere else on the letter, as on a steel pan. A letter's button drops three mallets at once, one where each note has the largest share of the blow, and equally loud. A single touch still sounds the place it hits.
- **The wait.** Letters are bent at the same time, in as many workers as the machine has cores to spare. Every round is drawn as it comes, and the rows of pitches count down how many cents each letter is still off.

[Osher and Santosa](../../README.md#-lineage) had already shaped drums by level sets and slopes of this kind. Here the aim is a chord, and the shape has to stay a letter.

### Cost

On an Apple M4 a word takes a median of 0.5&nbsp;s to solve, over 22 words, or 1.1&nbsp;s when other programs keep the machine busy. The letters of a word share 12,000–12,500 grid points, and each skin has 40 modes. A blow then costs the page a median of 7–11&nbsp;ms, most of it for the sound. The first one takes 0.1–0.2&nbsp;s, while the browser opens the audio device. Frames stay at a median of 16.7&nbsp;ms while the letters ring. Bending takes 2.7&nbsp;s of processor time for DRUM, 2.5&nbsp;s for Quartz, 2.1&nbsp;s for GRAVITY and 7.0&nbsp;s for مرحبا, and the cores share it. Drum's code is 20.7&nbsp;kB gzip and arrives only when you open the mode.

### Tests

Each claim has its own check. The first two rows and the sixth are also unit tests, on coarser grids or other shapes; all seven are printed by [`drum-proof.mjs`](../tools/drum-proof.mjs):

| Question                     | Against                                                                      | Result                                                                                                               |
| ---------------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Are the pitches right?       | a square and a disc, whose pitches are known, on about 10,000 points         | the lowest within 0.01%, the first 20 within 0.2%; the error falls with the square of the cell                       |
| Do the twins match?          | each other, and the six pitches that Driscoll published[^gordon]             | 40 pitches within 0.03% of each other, the six within 0.11%; a rectangle of equal area and outline length is 35% off |
| Is a pitch missed?           | the count of signs, in every letter of 22 words                              | none                                                                                                                 |
| Does it sound like the wave? | the wave equation on the same grid, stepped through time                     | 12 of 12 peaks agree within 0.03 of a frequency bin                                                                  |
| Is the inverse worth it?     | the same Lanczos iteration on the matrix itself                              | 13–21 times slower, over several runs                                                                                |
| Is a bent letter in tune?    | a finer grid that had no part in it, for the four chords of Song in 22 words | the worst letter of a word a median of 610 cents off before and 1.1 after; within 2 cents in 21 words, and one A at 15                          |
| Does it ring that chord?     | the wave equation, stepped through time on a bent F and a bent M             | all three notes within 1 cent of where they should be                                                                |

[`tune.test.ts`](../../src/lib/engine/glyph/tune.test.ts) compares the slopes with finite differences, and requires that two letters that swell into one gap stay apart. [`drum.test.ts`](../../tests/drum.test.ts) strikes the letters on both devices, bends a word into chords and saves its outline, compares the twins, and types blanks and symbols. It also removes the worker, takes the GPU context away and asks for reduced motion. [`drum-keys.test.ts`](../../src/lib/engine/glyph/drum-keys.test.ts) checks which letters share a key.

### Limits

Corners that point inwards are solved less exactly: the lowest pitch of an L is 0.14% off on 10,800 points. The wave check shares the grid with the solver, so it tests the modes and not the grid. The skin is ideal: it has no stiffness and moves no air, and how fast each mode fades is chosen, not derived. Two pieces less than a grid cell apart become one skin, and so do joined letters. Only the three lowest pitches are tuned. The others stay where the shape puts them, so a bent letter sounds like a drum with a chord in it, not like an organ. On the curve that Plomp and Levelt measured[^plomp], a bent F or M is only 3–25% less rough to the ear than before. Some shapes do not get there: a round 😀 stays 416 cents off, and a letter with no room beside it stops early. The lab then says how near it came.

## How the swarm pairs its grains

### Why

When one word of grains becomes another, somebody has to say which grain goes where. Picked by lot, the grains swap sides and the word falls apart on the way. Two quick rules do better: send each grain to the nearest place that is left, or sort both words along one curve and pair them in that order. **Swarm** finds the pairing with the least way to go for all grains together, shows both quick rules beside it, and proves that none is shorter. 4,000 grains can be paired in more ways than a 1 with 12,000 noughts.

### Principle

Let grain $`i`$ stand at $`\mathbf{x}_i`$ and go to the place $`\mathbf{y}_{\pi(i)}`$. What is asked for is the pairing $`\pi`$ with the smallest sum of distances. Give every place a price $`p_j`$, whatever it is, and no pairing can be shorter than the right-hand side:

<div align="center">

$`\displaystyle \sum_i \lVert \mathbf{x}_i - \mathbf{y}_{\pi(i)} \rVert \;\ge\; \sum_i \min_j \bigl( \lVert \mathbf{x}_i - \mathbf{y}_j \rVert + p_j \bigr) - \sum_j p_j`$

</div>

If both sides are equal, the pairing is the shortest there is, and the prices are the proof[^kuhn]. It follows that no two ways cross: two that did would be the diagonals of a four-sided figure, and two opposite sides of it are always shorter together.

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: From one word of grains to the next
  accDescr: The page draws the new word. In a worker, the grains are spread evenly over its ink, an auction pairs every grain with a place, and the prices of the auction are checked as a proof. Two quick pairings are worked out beside it. Then the page sends all grains off at once, each on a straight way. A hand that pushes them about, or a new word, starts the auction again from where they stand.
  word(["a word, drawn"]):::ink --> spread["Spread grains<br/>evenly over it"]:::violet --> auction["Auction:<br/>who goes where"]:::violet --> proof["Check every way<br/>against the prices"]:::violet --> go["All go at once,<br/>in straight lines"]:::accent
  spread --> quick["Two quick<br/>rules, beside it"]:::violet --> go
  go -->|"a hand, or a new word"| spread
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
```

### Structure

- **The places.** The word is drawn on a stage of 1,000 by 620 units. Its grains begin along a Hilbert curve[^hilbert] through the ink. Then each patch of ink goes to its nearest grain and each grain to the middle of its patch, 24 times over[^lloyd], until none has much less room than another.
- **The auction.** A grain without a place looks for the one where way and price together are least, and bids just so much more that its second best would be as good[^auction]. Whoever stood there has to look again. Bids are bold at first and smaller in each round. At the end all of them together are less than one step too high, and a step is a 4,194,304th of a unit ([`pairs.ts`](../../src/lib/engine/swarm/pairs.ts)). Two ways that cross at next to no angle would gain less than that by a swap, so a last pass swaps them.
- **Short cuts.** Places that lie together form blocks of 16, and a block that cannot hold anything cheaper is not opened. Each grain also keeps its eight cheapest places in mind, because prices only rise.
- **The proof.** A separate function trusts none of that. It looks at every way from every grain to every place, 5,760,000 for 2,400 grains, and accepts the pairing only if it is within rounding of the bound.
- **The trip.** All grains leave and arrive together, 2.6 seconds later, on straight lines drawn in a colour for each direction. **Keep the ways in sight** leaves the lines there. Under reduced motion the grains are in their places at once.
- **Hands.** A drag takes along the grains near it, as a finger does in sand, and **Scatter** throws them all over the stage. Either way they are paired anew from where they lie.

### Tests

[`swarm-proof.mjs`](../tools/swarm-proof.mjs) pairs 2,400 grains, from a round heap to each of six words, and then checks the result without the engine: the bound with sums of its own, and the crossings by trying every two ways. A plain solver of another kind, which grows one shortest path for each grain in turn, finds the same length for 500 grains:

| Word | All ways, in units | Could be less by, at most | Crossings | Nearest first | By a curve |
| --- | --- | --- | --- | --- | --- |
| Mk.01 | 393,527 | 0.00007 | 0 | 9.3% farther, 78,754 crossings | 58.9% farther, 617,419 crossings |
| Svelte | 373,911 | 0.00007 | 0 | 2.2%, 49,900 | 63.0%, 501,516 |
| Signal | 366,427 | 0.00007 | 0 | 5.0%, 59,163 | 68.9%, 555,348 |
| Matter | 359,220 | 0.00007 | 0 | 8.2%, 57,409 | 70.9%, 600,978 |
| 한글 | 193,751 | 0.00007 | 0 | 10.0%, 54,945 | 136.9%, 550,785 |
| Hello | 323,082 | 0.00007 | 0 | 5.6%, 56,456 | 75.6%, 555,976 |

On crowds of seven the unit tests compare the pairing with all 5,040 there are. They also hand the proof a swapped pair, a place given twice and a price one step too high, and it has to refuse each. In the browser [`swarm.test.ts`](../../tests/swarm.test.ts) reads the lab's own table, pushes the grains about, scatters them, and types a word without ink.

### Limits

What is least is the way, and not the time, nor how good it looks. Grains on ways that do not cross can still touch, since all are under way at once. The places are spread well, but not proven to be spread best. A long auction takes seconds: the lab has 2,400 grains at first and allows 600 to 4,000. Of an emoji only the outline is used.

## How the marbles come together

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../media/marbles-dark.webp">
  <img src="../media/marbles-light.webp" width="100%" alt="Three boxes of the same dark marbles: spread evenly over the box; drawing together in the middle; and standing as the word ORDER, every marble against its neighbours. A line under each box runs level and dips where the word is.">
</picture>
<br><sub>The same 1,242 marbles, 4,000 steps before the word, 700 steps before it, and on it. Below each, how far they spread over time.</sub>
</div>

### Why

Every law of motion works as well backwards as forwards, and yet nobody has seen a gas gather into a word. Loschmidt put it to Boltzmann in 1876[^loschmidt]: turn every speed round, and the smoke must go back into the pipe. On a computer it does not, because each step is rounded, and going back the roundings are other ones. **Marbles** does what Loschmidt asked for.

### Principle

Places are whole numbers, $`2^{22}`$ to the radius of a marble. A step takes where a marble is, where it was, and how its neighbours push it, and the push is rounded _once_, before anything is added:

<div align="center">

$`\displaystyle \mathbf{x}_{t+1} = 2\mathbf{x}_t - \mathbf{x}_{t-1} + \bigl\lfloor \mathbf{f}(\mathbf{x}_t) \bigr\rceil \quad\Longleftrightarrow\quad \mathbf{x}_{t-1} = 2\mathbf{x}_t - \mathbf{x}_{t+1} + \bigl\lfloor \mathbf{f}(\mathbf{x}_t) \bigr\rceil`$

</div>

Both are the same sentence, whatever is rounded away[^verlet]. So to go back is to swap two lists of numbers, and nothing is lost: not a little, but nothing.

### Structure

The marbles stand in the letters, get a small push each, drawn by lot, and are run 4,000 steps into the past while you watch. What stands there is a gas to the eye. Then it is run forwards by the same steps, and every marble is compared with its place in the word as a whole number, together with its speed. Marbles press each other like springs where they overlap, and the walls do too; a grid of squares finds who touches whom. No force pulls towards the word. Time then passes by itself, quickly among the gas and slowly near the word, where it rests for 2.6 seconds.

### One nudge

**Nudge one**, or a click, moves one marble by one unit, a four-millionth of its radius. Both stories then run side by side. Early on, the word is lost; late, it comes all the same, and the lab looks ahead and says which. The strip under the box is how far the marbles spread: e to the entropy of the marbles over 160 squares, as a share of the box. A drag along it sets the time. A hand on it or on the slider stops time, even where it leaves it as it is. Without the nudge it dips at the word, which the second law allows, but only if somebody has seen to it.

### Cost

A thousand steps take about 98&nbsp;ms of processor time on an Apple M4. With every pair of 834 marbles looked at, one step takes 8.876&nbsp;ms; with the grid of squares, 0.082&nbsp;ms, and not one number comes out different in 4,000 steps.

### Tests

[`marbles-proof.mjs`](../tools/marbles-proof.mjs) has the law written down once more, and runs it forwards and back with whole numbers and with floats. This many of 834 marbles end more than half a radius from where they began:

| Steps there and back | Whole numbers | Double precision | Single precision |
| --- | --- | --- | --- |
| 1,000 | 0 | 0 | 798 |
| 2,000 | 0 | 784 | 834 |
| 4,000 | 0 | 833 | 834 |

The last three rows of the next table are printed by the same tool for eight words:

| Question                               | Against                                    | Result                                                                                                                                                                  |
| -------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Is a step really undone?               | the numbers before it, bit for bit         | the same, for any gas (a unit test)                                                                                                                                     |
| Would one wrong bit be noticed?        | a gas with one marble off by one unit      | it is counted (a unit test)                                                                                                                                             |
| How fast does a nudge grow?            | the largest difference, by hand            | the same doubling time (a unit test)                                                                                                                                    |
| Do all marbles come back?              | their places in the word, as whole numbers | all of 278–1,499 marbles in each of eight words                                                                                                                         |
| Is energy made on the way?             | the energy in the word                     | the same to 0.01–0.43%                                                                                                                                                  |
| Is it a gas before, and after a nudge? | how far the marbles spread                 | 90–96% of the box before and 16–29% in the word; after a nudge, 46–96% where the word should be. In I, the word of one letter, 68% and 7%, and the nudge undoes nothing |

[`marbles.test.ts`](../../tests/marbles.test.ts) watches the word fly apart and come back, sets the time with the slider and on the strip, nudges one marble, and asks for reduced motion.

### Limits

Two dimensions, one size of marble, and springs instead of hard shells. A gas that becomes a word exists only because it was made from the word; that is what the lab is about. Another browser may set the type a little differently, and then starts from other places. Of an emoji only the outline is used.

[← README](../../README.md#-deep-dives)

[^kac]: M. Kac, "Can One Hear the Shape of a Drum?," _The American Mathematical Monthly_ 73(4), 1966. Cited in [`twins.ts`](../../src/lib/engine/glyph/twins.ts).

[^gordon]: C. Gordon, D. L. Webb and S. Wolpert, "One cannot hear the shape of a drum," _Bulletin of the American Mathematical Society_ 27(1), 1992. Cited in [`twins.ts`](../../src/lib/engine/glyph/twins.ts). The pitches are from T. A. Driscoll, "Eigenmodes of Isospectral Drums," _SIAM Review_ 39(1), 1997, cited in [`membrane.test.ts`](../../src/lib/engine/glyph/membrane.test.ts).

[^gibou]: F. Gibou, R. Fedkiw, L.-T. Cheng and M. Kang, "A Second-Order-Accurate Symmetric Discretization of the Poisson Equation on Irregular Domains," _Journal of Computational Physics_ 176(1), 2002. Cited in [`membrane.ts`](../../src/lib/engine/glyph/membrane.ts).

[^cuthill]: E. Cuthill and J. McKee, "Reducing the bandwidth of sparse symmetric matrices," _Proceedings of the 24th National Conference of the ACM_, 1969. Named in [`membrane.ts`](../../src/lib/engine/glyph/membrane.ts).

[^lanczos]: C. Lanczos, "An iteration method for the solution of the eigenvalue problem of linear differential and integral operators," _Journal of Research of the National Bureau of Standards_ 45(4), 1950. Named in [`membrane.ts`](../../src/lib/engine/glyph/membrane.ts).

[^hadamard]: J. Hadamard, "Mémoire sur le problème d'analyse relatif à l'équilibre des plaques élastiques encastrées," _Mémoires présentés par divers savants à l'Académie des sciences_ 33(4), 1908. Named in [`tune.ts`](../../src/lib/engine/glyph/tune.ts).

[^felzenszwalb]: P. F. Felzenszwalb and D. P. Huttenlocher, "Distance Transforms of Sampled Functions," _Theory of Computing_ 8, 2012. Cited in [`distance.ts`](../../src/lib/engine/glyph/distance.ts).

[^hilbert]: D. Hilbert, "Über die stetige Abbildung einer Linie auf ein Flächenstück," _Mathematische Annalen_ 38, 1891. Named in [`curve.ts`](../../src/lib/engine/swarm/curve.ts).

[^auction]: D. P. Bertsekas, "A distributed algorithm for the assignment problem," working paper, Laboratory for Information and Decision Systems, MIT, 1979. Cited in [`pairs.ts`](../../src/lib/engine/swarm/pairs.ts).

[^kuhn]: H. W. Kuhn, "The Hungarian method for the assignment problem," _Naval Research Logistics Quarterly_ 2, 1955. Cited in [`pairs.ts`](../../src/lib/engine/swarm/pairs.ts).

[^lloyd]: S. P. Lloyd, "Least squares quantization in PCM," _IEEE Transactions on Information Theory_ 28(2), 1982. Cited in [`grains.ts`](../../src/lib/engine/swarm/grains.ts).

[^plomp]: R. Plomp and W. J. M. Levelt, "Tonal Consonance and Critical Bandwidth," _The Journal of the Acoustical Society of America_ 38(4), 1965. [`drum-proof.mjs`](../tools/drum-proof.mjs) uses the formula that W. A. Sethares fitted to their curve in "Local consonance and the relationship between timbre and scale," in the same journal, 94(3), 1993.

[^loschmidt]: J. Loschmidt, "Über den Zustand des Wärmegleichgewichtes eines Systems von Körpern mit Rücksicht auf die Schwerkraft," _Sitzungsberichte der Kaiserlichen Akademie der Wissenschaften, Wien_ 73, 1876.

[^verlet]: D. Levesque and L. Verlet, "Molecular dynamics and time reversibility," _Journal of Statistical Physics_ 72, 1993. Cited in [`gas.ts`](../../src/lib/engine/gas/gas.ts).
