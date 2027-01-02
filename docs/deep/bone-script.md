[← README](../../README.md#-deep-dives)

# Bone Script

_Hang a weight on a word and say how far it may sag: bone grows between the letters until it holds, and a proof says how little any shape could do with. Or have the word written by a machine, whose three cams the page cuts for it._

**Source.** [`plate.ts`](../../src/lib/engine/bone/plate.ts) · [`grow.ts`](../../src/lib/engine/bone/grow.ts) · [`struts.ts`](../../src/lib/engine/bone/struts.ts) · [`prove.ts`](../../src/lib/engine/bone/prove.ts) · [`design.ts`](../../src/lib/engine/bone/design.ts) · [`sheet.ts`](../../src/lib/engine/bone/sheet.ts) · [`bone/scene.ts`](../../src/lib/engine/bone/scene.ts) · [`strokes.ts`](../../src/lib/engine/writer/strokes.ts) · [`middle.ts`](../../src/lib/engine/writer/middle.ts) · [`route.ts`](../../src/lib/engine/writer/route.ts) · [`pace.ts`](../../src/lib/engine/writer/pace.ts) · [`machine.ts`](../../src/lib/engine/writer/machine.ts) · [`judge.ts`](../../src/lib/engine/writer/judge.ts) · [`parts.ts`](../../src/lib/engine/writer/parts.ts) · [`Plate.svelte`](../../src/lib/components/labs/bone/Plate.svelte) · [`Machine.svelte`](../../src/lib/components/labs/bone/Machine.svelte)<br>
**Tests.** [`bone.test.ts`](../../src/lib/engine/bone/bone.test.ts), [`plate.test.ts`](../../src/lib/engine/bone/plate.test.ts), [`writer.test.ts`](../../src/lib/engine/writer/writer.test.ts) and [`strokes.test.ts`](../../src/lib/engine/writer/strokes.test.ts) beside the source · [`bone.test.ts`](../../tests/bone.test.ts) and [`machine.test.ts`](../../tests/machine.test.ts) in the browser · [`labs.test.ts`](../../tests/labs.test.ts)

The flowchart shows how a wish becomes a plate, and the two checks that are made of it afterwards:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: From a weight on a word to the bone that holds it
  accDescr: The wish is a word, a weight, where it is held and how far it may sag. In a worker, bone grows for up to 45 rounds: solve how the plate gives, then give more bone to cells that work hard for what they weigh and take it from cells that idle. What has grown is thinned to the lines it runs along, and those become struts whose thickness follows the work they do until the plate sags just as far as it may. Then two checks. The outline is solved again on a grid twice as fine. And in a second worker a bound is raised round by round: the bone that any shape at all would need.
  wish(["a word, a weight, two feet<br/>and how far it may sag"]):::ink
  subgraph G["Backwards · find the plate"]
    direction LR
    solve["Solve the plate<br/>how each cell gives"]:::violet --> trade["Trade bone<br/>idle cells to busy ones"]:::violet
    trade -- "45 rounds" --> solve
    trade --> struts["Draw it as struts<br/>as thick as their work"]:::violet
  end
  plate[("the plate, on screen<br/>and as an SVG outline")]:::ink
  subgraph F["Forwards · check it"]
    direction LR
    twice["Solve it again<br/>on a grid twice as fine"]:::accent
    floor["Prove a floor<br/>no shape needs less"]:::accent
  end
  wish --> G --> plate --> F
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style G fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style F fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

## How it works

### Why

A stencil falls apart: the middle of an O drops out, and nothing joins one letter to the next. So every cut-out word needs bridges, and somebody has to say where. Bone answers that question by growing where it is loaded and wasting where it is not. This lab asks it of a sheet of acrylic, 256 by 160&nbsp;mm and 5&nbsp;mm thick, in which the letters are given and the rest is up for grabs.

### Principle

The sheet is cut into square cells, and each is filled by a share $`\rho_e`$ between nothing and all. How far every corner moves follows from linear elasticity: $`K(\rho)\,\mathbf{u} = \mathbf{f}`$. The lab looks for the least bone whose weight sags no further than you allow:

<div align="center">

$`\displaystyle \begin{aligned} \min_{\rho}\ & \sum_e \rho_e \quad \text{so that}\quad \mathbf{f}\cdot\mathbf{u} \le s\\ \frac{\partial\,(\mathbf{f}\cdot\mathbf{u})}{\partial \rho_e} &= -\,p\,\rho_e^{\,p-1}\ \mathbf{u}_e^{\top} K_0\,\mathbf{u}_e \end{aligned}`$

</div>

The slope for a cell is the energy it stores, so one solve gives all of them, and no second run is needed. Raising $`\rho`$ to the power $`p = 3`$ makes half a cell a bad bargain[^bendsoe], and a blur followed by a sharpening step that tightens round by round leaves nothing thinner than can be cut[^wang].

Whether there was a better shape is another question, and a search cannot answer it. A bound can. For any way $`\mathbf{v}`$ that the sheet might move, whatever the bone, the Cauchy–Schwarz inequality says:

<div align="center">

$`\displaystyle \sum_{e\ \in\ \text{bone}} \mathbf{v}_e^{\top} K_0\,\mathbf{v}_e \ \ge\ \frac{(\mathbf{f}\cdot\mathbf{v})^2}{s}`$

</div>

On the left, no choice of cells can beat taking the ones with the most energy first. So the number of cells that it takes to reach the right-hand side is a floor under every shape there is, grown or drawn, found or not. Each $`\mathbf{v}`$ gives one, and the lab climbs to a high one with the sag of the best sheet whose thickness may vary.

### Structure

Four steps, all in a worker, and each shown as it happens:

- **Solve.** Conjugate gradients, with one cycle of multigrid in place of the inverse[^amir]. A bend as long as the plate is a few cells long on the coarsest grid, so a finer grid needs no more rounds. That coarsest grid is solved outright.
- **Grow.** 45 rounds on 128 × 80 cells from an even sheet, or 32 from the bone that is there. That is why a weight you drag takes its bone along. A second, lighter load pulls at the letters, so that none hangs loose.
- **Draw.** The bone is thinned to the lines it runs along[^zhang]. Ends that lead nowhere go, lines between joints are pulled straight, and a letter that nothing has reached gets the shortest strut there is. Seven rounds then move thickness to the struts that work hardest.
- **Fit.** All struts are thickened or thinned together until the weight sags as far as it may on a grid twice as fine, and no further. None gets thinner than 4.2&nbsp;mm.

A second worker then raises the floor, in 24 rounds. Everything is laid out in millimetres and shared out over the cells, pads and loads too; otherwise each grid would be asked a slightly different question, and the floor would prove nothing. On screen, pink bone is pulled and blue bone is pressed, and the bend is drawn many times larger than it is; the line under **Show push and pull** says how many. The picture is one ray for each pixel through a field of heights, drawn only when something changes.

### Cost

A plate took a median of 7.9&nbsp;s to grow for sixteen tasks on an Apple M4, with a picture after every round. The page's own thread only draws.

### Tests

The last four rows are printed by [`bone-proof.mjs`](../tools/bone-proof.mjs), over ten words and six other tasks, and by [`bone-rivals.mjs`](../tools/bone-rivals.mjs), over eight; the rest are unit tests:

| Question                                      | Against                                                     | Result                                              |
| --------------------------------------------- | ----------------------------------------------------------- | --------------------------------------------------- |
| Does the plate bend as it should?             | Timoshenko's beam and a stretched bar, known in closed form | within 5%, on a beam 32 cells deep                  |
| Is the slope of a cell right?                 | thickening and thinning that cell, and solving again        | equal to 3 decimals                                 |
| Does the floor hold?                          | twelve plates of random bone, and three plain columns       | under every one of them                             |
| Are the letters all held?                     | a word that nothing has reached                             | one piece, and no strut thinner than was asked      |
| Is the sag that of the plate, or of the grid? | the same outline on 256 × 160 and on 512 × 320 cells        | at most 2.0% apart, in all sixteen                  |
| How far from the best is it? | the floor | 1.56 to 2.80 times the floor, and 1.79 in the median |
| Would a plain way do? | a thinner sheet, or the best of five trusses, each as heavy as it has to be for the same sag | 1.24 and 1.44 times as much bone in the median |
| And the textbook's growth, cut off at a half? | SIMP[^bendsoe], judged on the same letters | 1.05 times as much in the median; lighter than the page's bone for two of the eight, by 2% and 6%, and one letter falls off in three |

The browser tests move the weight with keys, by hand and with a click, save the outline, and ask for what no sheet can give.

### Limits

No plate has been cut or loaded yet, and only the sag is worked out, not the strength: before you hang anything on one, have someone check the stress, above all beside the feet. The sheet stays flat, so nothing is said of buckling or of a push from the side. Acrylic is taken as 3.2&nbsp;GPa and creeps under a load that stays, which is not modelled. The gap to the floor is partly the floor's: it lets bone be as thin and as finely spread as it likes, and the letters are not where a frame would want them. It counts for bone in this sheet, held in these places. The sheets that the plain way needs are about a millimetre thick, and whether they would buckle was not looked at. The search finds a good plate, not a proven best, and a small change of the wish can lead to a plate of another shape.

## How the machine works

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../media/machine-dark.webp">
  <img src="../media/machine-light.webp" width="100%" alt="Bone Script, written by cams: seen from above, a dark disc with a wavy edge sits on a shaft with a small crank, over a blue disc and a third one. Two arms rest on the edges and hold two long rods that meet in a blue pen. On the sheet below it the pen has written Hell, and is half-way round the o. The readouts say Crank / 300° and 62 FPS.">
</picture>
<br><sub>Three cams on one shaft, two arms, two rods and a pen. The word is nowhere in the machine but in the edges of the cams.</sub>
</div>

### Why

A cam is a plate with an edge that is nowhere round. Something rests on the edge, and as the plate turns it is pushed up and let down. A program can be cut into such an edge, and once it is cut, nobody has to be told what it says. The second mode of the lab asks which three edges write your word.

### Principle

The word lies on the sheet in pencil first. Then the parts come down, and the crank turns.

The pen hangs from two rods, and each rod from the end of an arm. So every place of the pen asks for one position of either arm: with the hinge $`\mathbf{a}_k`$ of an arm, its length $`r`$ and the length $`\ell`$ of a rod,

<div align="center">

$`\displaystyle \bigl|\,\mathbf{a}_k + r\,(\cos\theta_k,\ \sin\theta_k) - \mathbf{p}\,\bigr| = \ell, \qquad k = 1, 2`$

</div>

Each arm carries a roller, and the roller rests on a cam. Seen from the turning cam, the roller goes once round it; what is left of a plate when that whole path has been cut away with a cutter as wide as the roller is the cam. A third cam holds the paper up to the pen, and lets it down between two lines.

### Structure

Four steps lead from the word to the cams, all in a worker:

- **Lines.** The drawn word is thinned to lines along its strokes[^zhang]. What thinning leaves is bent: it leans towards every line that joins, curls into corners and stops short of the ends. So each of its points looks to the left and to the right until the ink ends, and steps to the middle; where strokes meet there is none, and the lines go straight on until they cross ([`middle.ts`](../../src/lib/engine/writer/middle.ts)). A sign that is no stroke, such as a heart, gives its edge instead. Every connected piece is then written without lifting the pen, going over as little as possible twice: that is a postman who has to walk every street[^kwan]. Where an odd number of lines meet, the pen gets stuck, so such places go in pairs, and which pairs are cheapest is a matching that is solved exactly[^edmonds].
- **Pace.** The pen may not hurry. Where a cam would be too steep, more than 32° from the way its roller goes, or a corner sharper than the roller, the crank needs more of its turn. The fastest way along a path within such limits is known from robots[^bobrow]: once forwards and once back over the path.
- **Size.** Larger cams are gentler. The smallest at which a whole word fits into one turn is found by halving.
- **Parts.** One table of plates holds every hole and every height, and both the picture and the sheet are drawn from it. **Save the parts** writes all parts in millimetres, ready for a laser cutter.

### Forwards

The check has nothing but the finished edges. For 7,200 angles of the crank it lets each roller down on its cam until it touches, turns the arms as far as that says, and asks the rods where the pen is. A second check, [`judge.ts`](../../src/lib/engine/writer/judge.ts), asks the drawing itself, and knows nothing of how the lines were found. A round pen as thick as the strokes follows what was written: how much of the letters does it leave bare, and how much does it put where there is no letter? And how far was it from the true middle of a stroke?

### Cost

1.4–3.1&nbsp;s from the word to a checked machine, on an Apple M4 that was busy with other work. Turning it costs one frame of plates, and nothing at rest.

### Tests

The last six rows are printed by [`machine-proof.mjs`](../tools/machine-proof.mjs), over 18 words in ten scripts, from **Hello** to مرحبا and 鬱. The plainer ways are in [`machine-rivals.mjs`](../tools/machine-rivals.mjs):

| Question                          | Against                                               | Result                                         |
| --------------------------------- | ----------------------------------------------------- | ---------------------------------------------- |
| Is the angle of push right?       | the normal of the path that the finished roller takes | the same (a unit test)                         |
| Can it turn at all?               | every cam and arm against every post, at every angle  | at least 11&nbsp;mm between them (a unit test) |
| Would a mistake be noticed?       | a pen that leaves something out, or writes too much   | the check finds it (a unit test)               |
| Does it write the word? | the letters as they were drawn | 1.8–9.1% of them stay bare, and 1.2–8.3% of as much goes beside them; 3.1% and 2.5% in the median |
| Do the cams do what they were cut for? | 7,200 angles of the finished cams | off their plan by 0.019–0.087&nbsp;mm |
| What if the saw is not that good? | edges that are wrong by up to 0.1&nbsp;mm | off by 0.45–0.81&nbsp;mm |
| How much is written twice? | the length of all lines | 0–69&nbsp;mm of 107–282&nbsp;mm |
| Would thinning alone do? | the lines as thinning leaves them | 6.1% bare and 5.7% beside in the median, 36.1% bare for I♥한글 |
| Would a plainer motion do? | the same pen at an even speed, or the cycloidal motion of the textbook, under the same limits | cams 1.25 and 3.11 times as wide in the median; ours are 43–115&nbsp;mm wide |

[`machine.test.ts`](../../tests/machine.test.ts) turns the crank, works with a poor saw, saves the parts, and asks for a word that is too much.

### Limits

Nobody has built one yet. Friction, the springs that hold the rollers down, and how far wood bends are not worked out. A saw that is off by a tenth of a millimetre costs half a millimetre at the pen, because the arms are longer than the cams are wide. A round pen cannot fill square corners, and مرحبا comes out worst: 9.1% of it stays bare, and 8.3% goes beside it. With a saw that is off by 0.1&nbsp;mm, 18–24% stays bare in Hangul, Kana and Chinese characters. 鬱鬱鬱鬱 is refused: even with cams 280&nbsp;mm wide the crank would have to go round 1.5 times, and it has one turn.

[← README](../../README.md#-deep-dives)

[^bendsoe]: M. P. Bendsøe, "Optimal shape design as a material distribution problem," _Structural Optimization_ 1, 1989. Cited in [`grow.ts`](../../src/lib/engine/bone/grow.ts).

[^wang]: F. Wang, B. S. Lazarov and O. Sigmund, "On projection methods, convergence and robust formulations in topology optimization," _Structural and Multidisciplinary Optimization_ 43, 2011. Cited in [`grow.ts`](../../src/lib/engine/bone/grow.ts).

[^amir]: O. Amir, N. Aage and B. S. Lazarov, "On multigrid-CG for efficient topology optimization," _Structural and Multidisciplinary Optimization_ 49, 2014. Cited in [`plate.ts`](../../src/lib/engine/bone/plate.ts).

[^zhang]: T. Y. Zhang and C. Y. Suen, "A fast parallel algorithm for thinning digital patterns," _Communications of the ACM_ 27(3), 1984. Cited in [`thin.ts`](../../src/lib/engine/ground/thin.ts).

[^kwan]: M.-K. Kwan, "Graphic programming using odd or even points," _Acta Mathematica Sinica_ 10, 1960; in English in _Chinese Mathematics_ 1, 1962. Cited in [`route.ts`](../../src/lib/engine/writer/route.ts).

[^edmonds]: J. Edmonds, "Maximum matching and a polyhedron with 0,1-vertices," _Journal of Research of the National Bureau of Standards_ 69B, 1965. Cited in [`matching.ts`](../../src/lib/engine/writer/matching.ts).

[^bobrow]: J. E. Bobrow, S. Dubowsky and J. S. Gibson, "Time-Optimal Control of Robotic Manipulators Along Specified Paths," _The International Journal of Robotics Research_ 4(3), 1985. Cited in [`pace.ts`](../../src/lib/engine/writer/pace.ts).
