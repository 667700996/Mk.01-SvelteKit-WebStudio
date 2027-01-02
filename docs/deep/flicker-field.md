[← README](../../README.md#-deep-dives)

# Flicker Field

_A word that grows from one cell for each letter, and grows back when you cut it. Every cell follows the same rule of 3,864 numbers, and your browser can go on teaching it. Two other parts of the lab go backwards: one finds what the word was a few generations ago in the Game of Life, the other the few seeds from which a chemical reaction grows it._

**Source.** [`rule.ts`](../../src/lib/engine/tissue/rule.ts) · [`plan.ts`](../../src/lib/engine/tissue/plan.ts) · [`shaders.ts`](../../src/lib/engine/tissue/shaders.ts) · [`cells.ts`](../../src/lib/engine/tissue/cells.ts) · [`judge.ts`](../../src/lib/engine/tissue/judge.ts) · [`tissue/scene.ts`](../../src/lib/engine/tissue/scene.ts) · [`logic.ts`](../../src/lib/engine/ground/logic.ts) · [`past.ts`](../../src/lib/engine/life/past.ts) · [`columns.ts`](../../src/lib/engine/life/columns.ts) · [`eden.ts`](../../src/lib/engine/life/eden.ts) · [`recipe.ts`](../../src/lib/engine/reaction/recipe.ts) · [`grow.ts`](../../src/lib/engine/reaction/grow.ts) · [`search.ts`](../../src/lib/engine/reaction/search.ts) · [`seeds.ts`](../../src/lib/engine/reaction/seeds.ts) · [`letters.ts`](../../src/lib/engine/reaction/letters.ts) · [`dish.ts`](../../src/lib/engine/reaction/dish.ts) · [`Cells.svelte`](../../src/lib/components/labs/flicker/Cells.svelte) · [`Life.svelte`](../../src/lib/components/labs/flicker/Life.svelte) · [`Chemistry.svelte`](../../src/lib/components/labs/flicker/Chemistry.svelte)<br>
**Tests.** [`tissue.test.ts`](../../src/lib/engine/tissue/tissue.test.ts) · [`life.test.ts`](../../src/lib/engine/life/life.test.ts) · [`reaction.test.ts`](../../src/lib/engine/reaction/reaction.test.ts) · in the browser [`cells.test.ts`](../../tests/cells.test.ts), [`life.test.ts`](../../tests/life.test.ts), [`chemistry.test.ts`](../../tests/chemistry.test.ts) and [`labs.test.ts`](../../tests/labs.test.ts)

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../media/cells-dark.webp">
  <img src="../media/cells-light.webp" width="100%" alt="Six stages of one growth. Five small clumps of blue cells; the first strokes of letters; LICHT with a G that is still open; the word LIGHT, complete; the word with a round hole across the G and the H; and the hole closed again, with a slightly heavier H.">
</picture>
<br><sub>One cell a letter, and 96 steps later the word. The hole is cut at the fifth picture, and at the last one it has healed: the H is not quite what it was.</sub>
</div>

The flowchart shows one lesson. The arrows to the right grow the word, the arrows back carry the blame, and the thick one changes the rule:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: One lesson in Flicker Field
  accDescr: Eight dishes are taken from a pool of 32. Two of them begin again from the seeds and four are cut. All eight grow for 48 steps under the rule. What they become is compared with the drawing of the word. The blame for the difference is carried back through the 48 steps, every step's share of it is summed into one slope for each of the 3,864 numbers, and the rule is moved against it. The grown dishes go back to the pool.
  pool[("pool of<br/>32 dishes")]:::ink --> eight["8 dishes<br/>2 reseeded<br/>4 of them cut"]:::ink
  eight --> grow["48 steps<br/>of the rule"]:::violet
  grow --> miss["compared with<br/>the drawing"]:::accent
  miss --> back["blame, carried<br/>back 48 steps"]:::violet
  back --> sum["3,864 slopes<br/>summed over<br/>cells and steps"]:::violet
  sum ==> rule["the rule<br/>3,864 numbers"]:::accent
  rule ==> grow
  grow --> pool
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
```

## How it works

### Why

No cell in a hand knows what a hand looks like. It knows its neighbours, and a hand comes out; cut a salamander's off, and it comes out again. This lab asks how little a cell has to know for a word to do the same. Here nobody writes the rule: it is found, by the slope of the result to every number in it.

### Principle

A cell holds twelve numbers $`\mathbf{x}`$ and eight genes $`\mathbf{g}`$. The first number says how solid it is, and what the others mean is left open. At each step a cell looks at itself and its eight neighbours through four filters $`K`$ (itself, two slopes and a curvature). What it sees, and its genes, go through one hidden layer of 56, and the outcome is added to what it holds:

<div align="center">

$`\displaystyle \mathbf{p} = \begin{bmatrix} K * \mathbf{x} \\ \mathbf{g} \end{bmatrix}, \qquad \mathbf{h} = \max(0,\; W\mathbf{p} + \mathbf{b}), \qquad \mathbf{x}' = a\,(\mathbf{x} + m\,V\mathbf{h})`$

</div>

$`W`$, $`\mathbf{b}`$ and $`V`$ are the rule: 3,136 + 56 + 672 numbers, the same for every cell of every letter. $`a`$ is 0 where neither the cell nor a neighbour is solid, so growth starts from what is there. $`m`$ is a lot, drawn anew for each pair of cells at each step: one of the two moves and the other waits. There is no clock to rely on, so the cells cannot count.

A letter begins as one cell. Its genes were drawn by lot, once, and stand for that letter wherever it turns up; every new cell takes over the genes of its most solid neighbour, and they never change. They say nothing about a shape. Eight numbers are far too few to draw a letter with, so what makes an A of them is the rule. The one in [`alphabet.rule`](../../src/lib/engine/tissue/alphabet.rule), 7.7&nbsp;kB, was taught 40 signs, A–Z, 0–9 and .!?-, in 51,000 lessons with this code ([`teach-alphabet.mjs`](../tools/teach-alphabet.mjs)) and 38,000 more in three rounds, so no single command gives exactly this rule again.

**Every cell knows** shows how much of a word lies in the genes. With **Nothing**, the same rule grows cells that were not told which letter they belong to. With **The drawing**, no rule is needed: each cell is told how solid its place should be, and plain diffusion fills it. That is exact, but every dish then holds the whole drawing, 2,640 numbers for CELL alone. The rule has 3,864 for the whole alphabet.

### Teaching

The cost is the sum of $`(x_1 - \text{drawing})^2`$ over the cells after 48 steps, and a little for numbers past ±2. Cells do not all count alike: a C whose mouth closes is an O, and only a handful of cells are wrong. So the paper in a narrow gap counts up to four times as much, and the ink of a small piece up to three times ([`plan.ts`](../../src/lib/engine/tissue/plan.ts) `careOf`). Every sign stands on whole cells, so that it has the same drawing in every word. Its slope $`\boldsymbol\lambda`$ to every cell's numbers is carried back one step at a time by the same filters turned round:

<div align="center">

$`\displaystyle \mathbf{e} = [\mathbf{h} > 0]\,V^\top(m\boldsymbol\lambda'), \qquad \boldsymbol\lambda = a\boldsymbol\lambda' + K^\top * W^\top\mathbf{e}, \qquad \frac{\partial J}{\partial W} = \sum_{\text{cells, steps}} \mathbf{e}\,\mathbf{p}^\top`$

</div>

and the rule takes a step against the sum, by Adam[^adam], with the slopes of $`W`$, $`\mathbf{b}`$ and $`V`$ each scaled to length one. This is a neural cellular automaton, and the recipe is Mordvintsev and colleagues'[^nca]: a pool of 32 dishes, from which each lesson takes eight and to which it returns them, teaches a word to stay when it is done, and cuts in four of the eight teach it to heal. Genes, one rule for a whole alphabet and lessons in the reader's own browser are this project's, and so are the derivative and the passes.

A word is planted, grows for 96 steps and is measured: the squared error over all cells, as a share of the drawing's own squares. Then it rests. It counts as grown only if it is at most 15% off, no opening has closed, no eye has filled up, no piece is missing and none is too many ([`judge.ts`](../../src/lib/engine/tissue/judge.ts)). Otherwise the lab says what is wrong. A word that does not come out is taught at once, up to 600 lessons, starting from the alphabet. **Teach it this word** does the same for a word that is known but could be neater.

### Structure

Everything happens in WebGL2. The states are 32-bit float layers, up to eight written at once. Only every eighth state is kept, and the seven in between are grown again on the way back: one more run forwards for a third of the memory. The passes over cells that moved are half as wide, since of every pair one waited. What the sums need is laid out eight steps at a time, and blending adds the rows up. The rule is read back into the uniform buffer it is drawn from, and never leaves the GPU. A lesson is cut into twelve pieces, and each frame takes as many as the frame rate stands.

### Cost of a lesson and a word

On an Apple M4 a word stands 2.0&nbsp;s after it is planted. A strange word takes longer: a lesson is 151&nbsp;ms, and up to 600 of them are needed. A word at rest costs nothing.

### Tests of the cells

The last three rows, and the table below, are printed by [`cell-proof.mjs`](../tools/cell-proof.mjs). "Off" is the squared error over all cells, as a share of the drawing's own squares:

| Question                             | Against                                                             | Result                                                                          |
| ------------------------------------ | ------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Is the derivative right?             | finite differences, for every sort of number in the rule            | the same (a unit test)                                                          |
| Does a cell see only its neighbours? | cells without a solid neighbour, and genes at a gap                 | they stay dead, and no gene crosses (a unit test)                               |
| Do the shaders compute it?           | the same lesson in float64, by code written apart from them         | the slopes of $`W`$, $`\mathbf{b}`$ and $`V`$ are 8.1, 3.6 and 7.2 × 10⁻⁴ apart |
| Does the alphabet hold? | the drawings of its 40 signs, one by one | off by 6.3% in the median and 20.0% at worst, a W; an M and a W are not that sign by the shape test |
| Can words of known signs be read on the stage? | macOS Vision, for 12 words | 11 as typed; QUARTZ is read as OUARTZ |
| And signs it was never taught? | their drawings, after up to 600 lessons | Hello, seed and Mk.01 1.8–3.3% off, ★ 2.6%, 木 5.1%, 세포, 한글 and 새싹 3.9–9.6%, and Vision reads none of the Hangul |

Fourteen words, each with the same three holes cut into it, and what its cells know:

| Every cell knows | Off when grown, median | Read as typed | After the cuts | Healed | Read once healed |
| --- | --- | --- | --- | --- | --- |
| Its genes | 7.5% | 13 of 14 | 18.6% | 10.2% | 12 of 14 |
| Nothing | 71.7% | 0 | 73.7% | 70.7% | 0 |
| The drawing | 0.0% | 14 of 14 | 10.9% | 0.0% | 14 of 14 |

[`cells.test.ts`](../../tests/cells.test.ts) cuts a word and waits until it heals, takes a letter out whole, compares what the cells know, and has a strange sign taught.

### Limits of the cells

A wound heals only from what is left around it: a letter that is cut out whole stays away, and a large cut leaves a scar that can be seen. In LIGHT it can make the L an I to a reader. The word is not kept alive for ever. After 96 steps it rests, because the rule was taught to build and to mend, and left running it slowly loses its shape. A letter in several pieces, such as i or 빛, begins as one cell for each. Teaching needs a GPU that writes eight layers of 32-bit floats at once; without one, the lab says so and grows only the signs its rule knows. Lessons are drawn by lot, so the same word taught twice comes out a little different.

## How the past is found

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../media/life-dark.webp">
  <img src="../media/life-light.webp" width="100%" alt="Three generations of the Game of Life, as slabs of small cubes: five heaps of cubes that nobody could read; the same two generations later, with the older ones behind it in grey; and two more generations later the letters L, I, G, H and T in blue in front of all their past.">
</picture>
<br><sub>Four generations before the word, two before it, and the word. Each stands in front of what it was, and nothing but the rule leads from one to the next.</sub>
</div>

### Why

Conway's Life says what comes next: a cell lives if three of its eight neighbours do, or two and itself. It is just as clear a question what came _before_, and there the rule is no help. Several pasts lead to the same present, and some patterns have none at all. The lab's **Life** asks what your word was a few generations ago.

### Principle

A cell of the word says something about nine cells of the past, and all of them speak at once. That is a question of logic: is there a choice of yes and no for every cell of the past that makes all these sentences true?

<div align="center">

$`\displaystyle \exists\,\mathbf{x} \in \{0, 1\}^n : \quad \bigwedge_{c} \bigl(\,\text{next}(\mathbf{x}|_{N(c)}) = \text{word}_c\,\bigr)`$

</div>

Trying one choice after another is hopeless: round a word there are some hundreds of cells to choose. A solver concludes instead. When a choice leads to a contradiction, it works out which few choices were to blame, writes that down as a new sentence[^grasp], and never makes the same mistake again. Which cell to ask next[^chaff] and which sentences to keep[^glucose] is what makes it fast.

### Structure

The solver is written from scratch, and so is everything round it:

- **The rule as sentences.** The clauses are worked out from the rule itself, by [`rule.ts`](../../src/lib/engine/life/rule.ts), and not copied from a table.
- **Plots.** Letters that no cell sees two of are questions of their own, and a crew of workers asks them side by side.
- **The plain way, where it is quicker.** All that later cells can see of a past is its last two columns. So one bit for each pair of columns stands for every past that can end in them, and all pasts are gone through at once, column by column ([`columns.ts`](../../src/lib/engine/life/columns.ts)). It costs four times as much for each further row, so the lab takes it for patterns at most seven rows high, which the letters are. It then draws one past by lot, counts how many there are, and can say for certain that none fits into the letter and one cell around it.
- **Further back.** Every past is asked for its own past. From here on patterns are larger, and the solver does the work. If none is found in time, it goes back and looks for a sibling, up to four generations at first. **Further back** asks for one more.
- **Forwards.** What is found is then run by the plain rule, cell by cell, and must become the word. The word stands for 3.2 seconds each time it has come. How high a cell stands is how many neighbours it has, and its colour is its age.

### A pattern without a past

**Grow a garden of Eden** turns the question round: is there a pattern that nothing can have come before? It is seven rows high, and grows cell by cell. All that later cells can see of a past are its last two columns and three cells, so one bit for each such ending stands for every past there could be. The 24 gardens with the fewest endings go on. When there are none left, the pattern is finished. A cell of it is as high as the number of pasts that were still possible when it grew, so a garden slopes down to where nothing is possible. There are 24 gardens to ask for, each with a number in the address, such as `#life=eden-7`; `#life=eden` opens one drawn by lot.

"There is none" is a large claim, so it is proven. The solver is asked about the garden, answers no, and hands over every sentence it wrote on the way. A second, much simpler program then goes through them one by one: each must follow from those before it by plain conclusions, and the last one is a contradiction.

### Cost

0.7–3.1&nbsp;s for ten words on an Apple M4, with 13,686–127,448 dead ends on the way. Of a garden, growing takes a median of 3.8&nbsp;s of processor time, the solver's proof 1.5&nbsp;s and checking it 1.8&nbsp;s.

### Tests

The last two rows, and the table below, are printed by [`life-proof.mjs`](../tools/life-proof.mjs):

| Question                        | Against                                                                 | Result                                                                      |
| ------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Does the solver answer right?   | a count of all choices, for 400 small riddles                           | the same answer every time (a unit test)                                    |
| Are the clauses the rule?       | all 512 neighbourhoods                                                  | they say the same (a unit test)                                             |
| Would a wrong proof be noticed? | the same proof for another field, and one for a pattern that has a past | both are thrown out (a unit test)                                           |
| Does the past become the word? | the plain rule, for ten words | every cell right; four generations back for eight words, three for 빛 and שלום |
| Do the gardens have no past? | the second program, and a plain search through all pasts | both agree for all 24; they are 22–31 columns wide |

Is the solver needed? Processor time to go so many generations back, medians over eight words of three runs each:

| Generations back | Solver alone | Plain way alone | As the lab mixes them |
| --- | --- | --- | --- |
| 1 | 142&nbsp;ms | 183&nbsp;ms | 182&nbsp;ms |
| 2 | 474&nbsp;ms | 789&nbsp;ms | 438&nbsp;ms |
| 3 | 938&nbsp;ms | 4,817&nbsp;ms | 960&nbsp;ms |
| 4 | 3,463&nbsp;ms | 9,410&nbsp;ms | 3,542&nbsp;ms |

The plain way gets just as far, except that the solver alone stops at three for MK.01. What the solver adds is speed from the third generation on, and a proof in writing. With the plain way for the first step, fewer cells are alive in the oldest pattern: a median of 81 and not 91 one generation back.

[`life.test.ts`](../../tests/life.test.ts) looks for the past of two words, asks for one further back, stops the clock with the slider, grows a garden by its number and one by lot, and checks that the page stays smooth while it does.

### Limits

For a word the lab can only say that nothing _further_ back was found in the time it gives itself; that is no proof that there is nothing. Only the gardens have one. The letters are drawn in cells seven rows high, or as a browser writes them if the lab has none of its own.

## How the seeds are found

### Why

A reaction that spreads and feeds on itself grows spots, stripes and mazes. It cannot be run backwards, because it smooths and it forgets. **Chemistry** asks it for a word all the same: where do a few short scratches have to lie in a dish so that they grow together into LIGHT, 450 steps later? One would lay them in the middle of the strokes, a little too short. But two ends that come near may join or push each other away, and which it is depends on all that lies around them. So the page searches.

### Principle

Food $`u`$ is everywhere, and a catalyst $`v`$ turns it into more of itself. Food is fed in at a rate $`F`$, and the catalyst is taken out at the rate $`F + k`$ (Gray and Scott[^grayscott]). A step is two units of time. $`K`$ is the mean of the eight neighbours, the four on the sides counting most, and the food is eaten by what is left of it after the step, so there is never more eaten than there was ([`recipe.ts`](../../src/lib/engine/reaction/recipe.ts), [`grow.ts`](../../src/lib/engine/reaction/grow.ts)):

<div align="center">

$`\displaystyle \begin{aligned} u' &= \frac{K * u + 2F}{1 + 2v^2 + 2F}\\ v' &= v + \tfrac{1}{2}(K * v - v) + 2v^2 u' - 2(F + k)\,v \end{aligned} \qquad K = \begin{bmatrix} 0.05 & 0.2 & 0.05\\ 0.2 & 0 & 0.2\\ 0.05 & 0.2 & 0.05 \end{bmatrix}`$

</div>

At $`F = 0.068`$ and $`k = 0.0626`$, the recipe **Script**, a line keeps its thickness and grows at its ends alone. That is what makes writing possible. What is wrong after 450 steps can be carried back through every one of them, and says how much better the word would be if an end of a seed lay a little further to one side.

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: The search for the seeds of a letter
  accDescr: The middle lines of a letter are cut into pieces, one for each seed. Three beginnings are laid by rule. Each is sown, runs for 450 steps, and is compared with the letter as the reaction itself would keep it. The blame for the difference is carried back through the 450 steps to the four numbers of every seed, and the seeds are moved. After ten rounds only the best of the three goes on, up to round 48. Then the seeds are sown on the dish of the page.
  cut["Strokes of a letter,<br/>cut into pieces"]:::ink --> lay["Seeds by rule:<br/>3 beginnings"]:::ink --> grow["450 steps<br/>of the reaction"]:::violet --> miss["compared with<br/>the letter"]:::accent --> back["blame, carried<br/>back 450 steps"]:::violet --> move["seeds moved<br/>a little"]:::accent
  move ==>|"10 rounds each,<br/>the best to 48"| grow
  move --> dish(["sown on<br/>the dish"]):::ink
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
```

### Structure

- **The pieces.** The word is drawn, thinned to its middle lines and cut where they bend or are long. Each piece gets one seed, a soft-edged line with four numbers: 26 seeds for Mk.01, 38 for Seeds, 24 for WAVE. A dot that lies too near to a stroke is moved away from it, or both would grow into one.
- **What is wanted.** A line and a dot are grown by themselves first. The letter is then compared with its strokes as the reaction would keep them, and not with the letters of a typeface, which it cannot make.
- **The search.** Every letter goes to a worker of its own, up to four at a time. Three beginnings are followed for ten rounds each, because seeds too far apart part for good and seeds too near grow into one. The best goes on to round 48[^adam]. To carry the blame back, the worker keeps every 22nd step and grows the ones between again.
- **The plain way.** Beside it stands **By a rule**: a seed in the middle of every piece, as much too short as its ends will grow. Both can be sown, and the lab says how much of the word each makes.
- **The dish.** The page sows the seeds of all letters together and runs the reaction on the GPU, in 32-bit floats where it can and 16-bit floats elsewhere. The word stands for five seconds at step 450. Then the letters grow on into a maze, four times as fast, until step 6,000, and three seconds later it begins again. To go back in time the dish starts from one of the looks that it keeps every 300 steps.
- **Hands.** Drag a seed, and the word stands as it would have become with the seed there. Anywhere else a hand draws with catalyst. **Nudge a seed** does it for the keyboard.

Other places on the map of $`F`$ and $`k`$ have names, most of them from Pearson[^pearson]. The same seeds become something else there. The chart normalises both axes to the ranges of the lab's own map, [0.01, 0.10] across and [0.045, 0.070] up, inset by 5% on each side so that no label touches the edge:

```mermaid
%%{init: {"themeVariables": {"quadrant1Fill": "#8b8c931a", "quadrant2Fill": "#8b8c931a", "quadrant3Fill": "#8b8c931a", "quadrant4Fill": "#8b8c931a", "quadrantInternalBorderStrokeFill": "#8b8c9366", "quadrantExternalBorderStrokeFill": "#8b8c93", "quadrantPointFill": "#0070cf"}, "quadrantChart": {"pointTextPadding": 10}}}%%
quadrantChart
  accTitle: The six recipes on the lab's map of the reaction
  accDescr: Script F 0.0680 k 0.0626, Mitosis 0.0367 0.0649, Coral 0.0545 0.0620, Labyrinth 0.0290 0.0570, Solitons 0.0300 0.0620 and Bubbles 0.0980 0.0555, plotted with F across from 0.01 to 0.10 and k up from 0.045 to 0.070.
  title The six recipes on the lab's map
  x-axis Little food F --> Much food F
  y-axis Catalyst stays, low k --> Catalyst goes, high k
  Script: [0.63, 0.68]
  Mitosis: [0.32, 0.77]
  Coral: [0.50, 0.66]
  Labyrinth: [0.24, 0.48]
  Solitons: [0.25, 0.66]
  Bubbles: [0.93, 0.43]
```

| Recipe    | F      | k      |
| --------- | ------ | ------ |
| Script    | 0.0680 | 0.0626 |
| Mitosis   | 0.0367 | 0.0649 |
| Coral     | 0.0545 | 0.0620 |
| Labyrinth | 0.0290 | 0.0570 |
| Solitons  | 0.0300 | 0.0620 |
| Bubbles   | 0.0980 | 0.0555 |

The weights of $`K`$, and the values of Mitosis and Coral, are also those of Karl Sims's tutorial[^sims].

### Tests

[`reaction-proof.mjs`](../tools/reaction-proof.mjs) takes the seeds that the page's code finds and grows them again with a reaction of its own, in double precision. "Alike" is how much of the wanted strokes and of what grew is in both. Over the 36 letters of eight words the seeds found make 88.5% of the letters, and seeds by the rule 64.8%:

| Word   | Found | By the rule |
| ------ | ----- | ----------- |
| Mk.01  | 85.9% | 66.4%       |
| Seeds  | 92.2% | 57.4%       |
| Alive  | 88.3% | 65.9%       |
| WAVE   | 87.6% | 69.0%       |
| Quartz | 87.8% | 64.1%       |
| Turing | 86.9% | 66.7%       |
| 산호   | 89.0% | 67.6%       |
| 봄물   | 93.6% | 61.6%       |

macOS Vision reads five of the eight words that were found, one of those by rule, and one from the seeds alone. Single and double precision differ by at most 4.8 × 10⁻⁶ in any cell.

[`reaction.test.ts`](../../src/lib/engine/reaction/reaction.test.ts) compares the blame with finite differences, lets a line grow at its ends, and requires that the search beats every rule on a letter of its own. [`chemistry.test.ts`](../../tests/chemistry.test.ts) drags a seed in the browser, draws, goes back in time, changes the recipe, and asks for reduced motion, where the word is there at once.

### Limits

The seeds lie along the strokes, so a person can guess the word from them. Letters come out as strokes of one thickness with rounded ends, and three of the eight words are not read by Vision. Letters with many fine strokes are drawn larger. Seeds are searched only for the recipe Script; in the others the word is soon lost.

[← README](../../README.md#-deep-dives)

[^adam]: D. P. Kingma and J. Ba, "Adam: A Method for Stochastic Optimization," _ICLR_, 2015 ([arXiv:1412.6980](https://arxiv.org/abs/1412.6980)). Named in [`shaders.ts`](../../src/lib/engine/tissue/shaders.ts) and [`search.ts`](../../src/lib/engine/reaction/search.ts).

[^nca]: A. Mordvintsev, E. Randazzo, E. Niklasson and M. Levin, "Growing Neural Cellular Automata," _Distill_, 2020, [doi:10.23915/distill.00023](https://distill.pub/2020/growing-ca). Cited in [`rule.ts`](../../src/lib/engine/tissue/rule.ts).

[^grayscott]: P. Gray and S. K. Scott, "Autocatalytic reactions in the isothermal, continuous stirred tank reactor: Oscillations and instabilities in the system A + 2B → 3B; B → C," _Chemical Engineering Science_ 39(6), 1984. Cited in [`recipe.ts`](../../src/lib/engine/reaction/recipe.ts).

[^pearson]: J. E. Pearson, "Complex Patterns in a Simple System," _Science_ 261, 1993. Cited in [`recipe.ts`](../../src/lib/engine/reaction/recipe.ts).

[^sims]: K. Sims, "Reaction-Diffusion Tutorial," [karlsims.com](https://www.karlsims.com/rd.html), © 2013–2016. It gives the weights 0.2 and 0.05, a map over F 0.01 to 0.1 and k 0.045 to 0.07, and "mitosis" (0.0367, 0.0649) and "coral growth" (0.0545, 0.062). [`recipe.ts`](../../src/lib/engine/reaction/recipe.ts) uses the same values and does not cite it.

[^grasp]: J. P. Marques-Silva and K. A. Sakallah, "GRASP: A New Search Algorithm for Satisfiability," _ICCAD_, 1996. Cited in [`logic.ts`](../../src/lib/engine/ground/logic.ts).

[^chaff]: M. W. Moskewicz, C. F. Madigan, Y. Zhao, L. Zhang and S. Malik, "Chaff: Engineering an Efficient SAT Solver," _DAC_, 2001. Cited in [`logic.ts`](../../src/lib/engine/ground/logic.ts).

[^glucose]: G. Audemard and L. Simon, "Predicting Learnt Clauses Quality in Modern SAT Solvers," _IJCAI_, 2009. Cited in [`logic.ts`](../../src/lib/engine/ground/logic.ts).
