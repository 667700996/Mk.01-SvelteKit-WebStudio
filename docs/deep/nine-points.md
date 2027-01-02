[← README](../../README.md#-deep-dives)

# Nine Points

_Put nine points on a sheet of paper, and the page finds the machines of four bars whose pen goes through all of them: 1,442 families in all, most of them only as numbers. It says which can exist, which a motor can drive, and which can be built._

**Source.** [`count.ts`](../../src/lib/engine/linkage/count.ts) · [`find.ts`](../../src/lib/engine/linkage/find.ts) · [`points.ts`](../../src/lib/engine/linkage/points.ts) · [`homotopy.ts`](../../src/lib/engine/ground/homotopy.ts) · [`cognates.ts`](../../src/lib/engine/linkage/cognates.ts) · [`machine.ts`](../../src/lib/engine/linkage/machine.ts) · [`verdict.ts`](../../src/lib/engine/linkage/verdict.ts) · [`build.ts`](../../src/lib/engine/linkage/build.ts) · [`giveway.ts`](../../src/lib/engine/linkage/giveway.ts) · [`picture.ts`](../../src/lib/engine/linkage/picture.ts)<br>
**Tests.** [`linkage.test.ts`](../../src/lib/engine/linkage/linkage.test.ts) and [`homotopy.test.ts`](../../src/lib/engine/ground/homotopy.test.ts) beside the source · [`points.test.ts`](../../tests/points.test.ts) in the browser

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: From nine points to a machine that can be built
  accDescr: The wish is nine points. All answers that are known for some other nine points, 1,442 of them, are led to these, each along its own path through the complex numbers. Where one is missing, its mirror or the number of the others says so, and it is led once more. Those that are real are machines. Then each machine is run. Does its pen meet all nine points without being taken apart, does it meet them in order, can a motor drive it, and do its parts get past each other? The known answers come from a count that begins with one machine that was made up, and goes round in circles until no new answer comes.
  wish(["nine points"]):::ink
  subgraph C["Once · count from nothing"]
    direction LR
    one["One machine<br/>made up"]:::violet --> round["Led round in circles<br/>1 → 2 → 4 → … → 1,442"]:::violet
  end
  subgraph G["Backwards · all answers at once"]
    direction LR
    lead["1,442 paths<br/>from there to here"]:::violet --> miss["Is one missing?<br/>lead it once more"]:::violet
    miss --> real["Those that are real<br/>are machines"]:::violet
  end
  subgraph F["Forwards · run every machine"]
    direction LR
    pen["Does its pen come by<br/>all nine, in order?"]:::accent --> motor["Does an arm<br/>go all the way round?"]:::accent
    motor --> parts["Do its parts<br/>get past each other?"]:::accent
  end
  sheet[("the machine, turning,<br/>and its parts to cut")]:::ink
  C --> G
  wish --> G --> F --> sheet
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style C fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style G fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style F fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

## Why

Two arms stand on a table, and a plate joins their ends. That is the simplest machine whose pen draws anything but a circle, and it works in windscreen wipers, cranes and the legs of walking toys. To find out where its pen goes is easy. The other way round, Alt asked in 1923 for a machine whose pen goes through given points[^alt]. Nine is the most that can be asked, and it took until 1992 to find out how many there are[^wampler].

## Principle

While the pen goes from the first point to another, $`d`$ further on, the plate turns by some angle. Written as a complex number $`t`$ on the unit circle, that angle joins two sentences, one for each arm, which say that the arm is as long as before. For the arm from the pivot $`a`$ to the plate at $`x`$:

<div align="center">

$`\displaystyle \lvert d + t\,x - a\rvert = \lvert x - a\rvert \quad\Longrightarrow\quad p\,t + q\,\bar t + r = 0, \qquad t\,\bar t = 1`$

</div>

where $`p`$, $`q`$ and $`r`$ come from the point and the arm. The two arms give $`t`$ and $`\bar t`$, and what is left is that the two are conjugates of each other. That is one equation for each of the eight further points, for eight unknowns. Now let every conjugate be a number of its own. Then nothing says any more that the answers have to be machines, but how many there are no longer depends on the points, as long as these do not lie in some special way.

## Structure

Four steps, on all cores but one:

- **The count.** It is easy to make up a machine together with nine points that it goes through. Move those points about in the complex numbers and back to where they were, and take the machine along: it comes back as an answer, but often as another one[^monodromy]. One answer gives two, two give four, and after some fourteen rounds no new ones come. Nobody tells the count where to stop: it does so after four rounds without news.
- **The way to your points.** The page comes with what one such count found. From there to your points, every answer is followed along its own path: a step ahead with the fourth-order Runge–Kutta rule, then back onto the path with Newton's. Where two paths pass close by, one may slip onto the other. But then two answers arrive at one place, and as it is known how many there have to be, it is noticed and done again more slowly, or by a way round.
- **Mirrors.** For real points, an answer that is no machine has a mirror image that is an answer too. If one stands alone, the other is missing, and it is known what it is.
- **Threes.** Whatever one machine of four bars draws, two others draw as well[^roberts]. The page counts the three as one family, follows the one with the smallest numbers, and shows you all of them.

## Forwards

That the pen meets all nine points does not make it a useful machine. So each one is run, and the run knows nothing of the equations: it holds the plate and the arms together by their lengths alone, and goes on until all is back where it was. Some machines have to be taken apart on the way and put together the other way round. Others meet the points in the wrong order, or none of their arms goes all the way round. For the rest, the parts are stacked on three floors in each of six ways, to see how near any of them comes to a pin that goes past it. A pin and a part that could meet always hang on one joint, so how far they are apart depends on one angle only. The nearest they come is therefore found at once, over all that the angle goes through, and not looked up moment by moment ([`build.ts`](../../src/lib/engine/linkage/build.ts)). Less than a millimetre of air is too little, and so is a part of more than 300&nbsp;mm.

Where nothing is left, **Let the points give way** looks for the machine whose path comes nearest. It begins with 2,000 machines by lot, makes each better by Levenberg's method[^levenberg], and moves the points onto the best path. **By lot** makes up a machine and takes nine points from its path. The search is not told which machine it was, and has to come upon it again. **Try the plain way** solves the same equations by Newton's method with a brake, from 20,000 starts, and colours the families that it comes upon.

Each thin line that the machine leaves on the table is its plate at one of 110 moments. The lines are straight, and the curves that they close in are drawn by nobody. The number of each point is printed on the paper, on the side that the machine leaves free for most of its run, and a bar that passes over it hides it. The metal is brushed: a scratch is a thin mirror that throws light to all sides but along itself, so an arm flares up and goes dark again as it turns ([`workshop.ts`](../../src/lib/engine/gl/workshop.ts)).

## Cost

From letting a point go to all machines takes 1.1–2.7&nbsp;s on an Apple M4, in the median of three for each of the five sets; on one of its cores alone it takes 7.5–8.5&nbsp;s. Counting from nothing takes 14&nbsp;s. The answers that the page comes with are 90&nbsp;kB. While somebody pulls at a point, the machines that are there go along with it in one worker, at a third of the steps, so the page's own thread only draws.

## Tests

The last seven rows are printed by [`points-proof.mjs`](../tools/points-proof.mjs) and [`count-machines.mjs`](../tools/count-machines.mjs); the rest are unit tests:

| Question                         | Against                                                 | Result                                                                              |
| -------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Do all three draw one path?      | the other two, run on their own                         | they never leave it                                                                 |
| Is the room between parts right? | the same distance, taken from the run moment by moment  | it agrees for all six ways to stack them                                            |
| Are they all there?              | a count from nothing, that knows no number to reach     | 1,442 families after 14 rounds, and four rounds more bring none                     |
| Does any get lost on the way?    | 40 sets of nine points by lot                           | all 1,442 arrive, for all 40                                                        |
| Is it the right machine?         | 40 machines made up by lot, and nine places of each pen | all 40 are among those found, to 6&nbsp;×&nbsp;10⁻¹⁰&nbsp;mm at every pivot         |
| Does the pen meet the points?    | the machine, run by the lengths of its bars             | within 7 × 10⁻¹¹&nbsp;mm for the five sets                                          |
| How many can exist?              | the 40 sets by lot                                      | 20 to 74 families, 36 in the median; 7 to 36 meet all nine in one go                |
| Would a plain way do? | 20,000 starts by lot, each led by Newton's method with a brake | 76 of 84, 64 of 73, 57 of 58, 40 of 42 and 58 of 67 families, in 3.2–3.4&nbsp;s against 7.5–8.5&nbsp;s on one thread, and no word of what is missing |
| And with ten times as many starts? | the same five sets | 81, 68, 58, 41 and 64 |

The browser tests wait for all 1,442, run the best machine, step through the four lines, pull a point by hand and with the keys, let the points give way, try the plain way, count from nothing, take points by lot, open the parts that were saved, and do it all again without motion.

## Limits

Nine points by lot hardly ever belong to a machine that works: for none of the 40 sets was there one that meets them in their order. That is no fault of the search, which would have found it. Points that lie in some special way have fewer answers than 1,442: on a line none can be followed, and on a grid some eighteen are missing. Then the page says how many did not come. If two points lie close together, a path may slip onto its neighbour without being noticed, and one family is missed. That the number is 1,442 was counted, here and by others, and not proven here. The points can give way only to machines that 2,000 starts come upon, so if none is found, there may still be one. And no machine has been built from its parts yet: bars have no weight here, and joints have no play.

[← README](../../README.md#-deep-dives)

[^alt]: H. Alt, "Über die Erzeugung gegebener ebener Kurven mit Hilfe des Gelenkvierecks," _Zeitschrift für Angewandte Mathematik und Mechanik_ 3, 1923, pp. 13–19. The code does not cite it.

[^wampler]: C. W. Wampler, A. P. Morgan and A. J. Sommese, "Complete Solution of the Nine-Point Path Synthesis Problem for Four-Bar Linkages," _Journal of Mechanical Design_ 114(1), 1992. Named in [`points.ts`](../../src/lib/engine/linkage/points.ts).

[^monodromy]: T. Duff, C. Hill, A. Jensen, K. Lee, A. Leykin and J. Sommars, "Solving polynomial systems via homotopy continuation and monodromy," _IMA Journal of Numerical Analysis_, 2018. The code does not cite it.

[^roberts]: S. Roberts, "On Three-bar Motion in Plane Space," _Proceedings of the London Mathematical Society_ s1-7(1), 1875. The theorem is named in [`cognates.ts`](../../src/lib/engine/linkage/cognates.ts).

[^levenberg]: K. Levenberg, "A Method for the Solution of Certain Non-Linear Problems in Least Squares," _Quarterly of Applied Mathematics_ 2(2), 1944. Named in [`giveway.ts`](../../src/lib/engine/linkage/giveway.ts).
