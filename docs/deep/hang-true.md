[← README](../../README.md#-deep-dives)

# Hang True

_Letters of soft gel, each cast as the one wrong shape that its own weight pulls right, and hung between two polarisers that show where the weight is._

**Source.** [`rubber.ts`](../../src/lib/engine/soft/rubber.ts) · [`body.ts`](../../src/lib/engine/soft/body.ts) · [`rest.ts`](../../src/lib/engine/soft/rest.ts) · [`work.ts`](../../src/lib/engine/soft/work.ts) · [`swing.ts`](../../src/lib/engine/soft/swing.ts) · [`touch.ts`](../../src/lib/engine/soft/touch.ts) · [`light.ts`](../../src/lib/engine/soft/light.ts) · [`mould.ts`](../../src/lib/engine/soft/mould.ts) · [`bench.ts`](../../src/lib/engine/soft/bench.ts) · [`soft/scene.ts`](../../src/lib/engine/soft/scene.ts) · [`rig.ts`](../../src/lib/engine/soft/rig.ts) · [`mesh.ts`](../../src/lib/engine/ground/mesh.ts) · [`fronts.ts`](../../src/lib/engine/ground/fronts.ts) · [`HangTrue.svelte`](../../src/lib/components/labs/experiments/HangTrue.svelte)<br>
**Tests.** [`soft.test.ts`](../../src/lib/engine/soft/soft.test.ts), [`rig.test.ts`](../../src/lib/engine/soft/rig.test.ts), [`mesh.test.ts`](../../src/lib/engine/ground/mesh.test.ts) and [`fronts.test.ts`](../../src/lib/engine/ground/fronts.test.ts) beside the source · [`hang.test.ts`](../../tests/hang.test.ts) in the browser

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../media/hang-worlds-dark.webp">
  <img src="../media/hang-worlds-light.webp" width="100%" alt="The same five pieces of gel three times, with the word JELLY drawn in thin outline behind them. At the top, without weight, they are clear, and J, E and both Ls are bent far to the side: each L looks like a V with a broken arm. In the middle, on the Moon, they hang a little lower, and bands of colour run down their stems. At the bottom, on Earth, they fill the outlines, and read JELLY in dense bands of colour.">
</picture><br><sub>One cast, three places: without weight, on the Moon and on Earth. The top row is what the moulds look like.</sub>
</div>

The flowchart shows the way from a letter to its mould, the three tests it has to pass there, and what becomes of it when it is let go:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: From a letter to its mould, and back
  accDescr: In a worker, a letter is cut into curved triangles. The search asks which shape the letter must have been made in, so that it is at rest as the letter under its own weight, for a third of the weight, then more, then all. The mould is tested: it must not go through itself, the letter must not lean out of its plane, and what was cast, hung up by a search that does not know the letter, must come back to it. If one test fails, the gel gets firmer by a quarter and the search begins again. Then the cast letter is let go, swings in time, and comes to rest. Its stresses become the colours on screen, and on request the mould is worked out again with finer triangles and saved as an STL file.
  letter(["a letter<br/>cut into triangles"]):::ink
  subgraph S["Backwards · find the mould"]
    direction LR
    load["Which shape sags into it?<br/>for a third of the weight,<br/>then more, then all"]:::violet --> test{"Free of itself? Upright?<br/>Does it hang back?"}:::violet
    test -. "no: a gel that is<br/>firmer by a quarter" .-> load
  end
  subgraph F["Forwards · let it go"]
    direction LR
    swing["It falls and swings,<br/>step by step,<br/>until it is still"]:::accent --> light["Its stress turns<br/>the light that<br/>goes through it"]:::accent
  end
  letter --> S --> mould[("the mould, on screen<br/>and, worked out finer, as STL")]:::ink
  mould --> F --> word(["the word again,<br/>in colour"]):::ink
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#5b5c63,stroke:#8b8c93,color:#ffffff
```

## Why

Cast a letter L in a gel of 28&nbsp;kPa, about as soft as jelly that still holds together, hang it by its top, and its foot drops far below the line. Everybody who casts soft things knows the remedy by feel: make it wrong, so that it comes out right. How wrong, exactly, is a question with an answer, and for this L the answer is 123&nbsp;mm wrong in a letter that is 150&nbsp;mm high.

## Principle

The usual question is where a body of known shape comes to rest. This one is turned round: the resting shape $`\mathbf{x}`$ is known, for it is the letter, and the shape $`\mathbf{X}`$ that it was made in is not[^govindjee]. The gel is a neo-Hookean solid[^rivlin], a net of long molecules that would all like to be short, and it hardly lets itself be squeezed. Both questions have the same balance of forces, between how the energy $`W`$ changes and the weight, and only differ in what they solve it for:

<div align="center">

$`\displaystyle \begin{aligned} \mathbf{F} &= \frac{\partial \mathbf{x}}{\partial \mathbf{X}}, \qquad J = \det \mathbf{F}\\ W &= \tfrac{\mu}{2}\bigl(J^{-2/3}\,\lVert\mathbf{F}\rVert^2 - 3\bigr) + \tfrac{\kappa}{2}(J-1)^2\\ 0 &= \frac{\partial}{\partial \mathbf{x}} \int_{\mathbf{X}} \bigl( W + \rho\, g\, y \bigr)\, dV \\ &\text{for } \mathbf{x} \text{ forwards: where does it hang?}\\ &\text{for } \mathbf{X} \text{ backwards: how was it made?} \end{aligned}`$

</div>

Newton's method solves either, with the exact derivatives for both: how the forces change when a corner is moved, and how they change when it had been made elsewhere. Three things could still be wrong with what it finds, and each has a test of its own:

- **The mould could go through itself.** Gel cannot be in one place twice. So the outlines are checked against themselves, every piece for a fold, and the top for gel that would run into the clamp.
- **The letter could fall over.** A thin strip on its edge turns sideways when it gets too long, and a foot does so too. The number of ways in which the letter would rather lean out of its plane is read off the signs of the pivots when its stiffness is factorised; it has to be none.
- **It could hang in another way.** A soft letter can have more than one place to rest. So what was cast is hung up by a search that is never told of the letter, and has to come back to it within a hundredth of a millimetre.

If one fails, the gel is made firmer by a quarter, and so on until all hold. So the slider says **Stiffness, at least**, and the page names the letters that got a firmer gel, and how firm it is.

## Structure

A letter is cut into curved triangles, set on the outline and inside it and joined after Delaunay[^delaunay], and four times smaller at every notch, where the pull is strongest. Each becomes a prism with 18 corners. Its volume is not held at every place, which would make the mesh as good as rigid, but by a pressure that is a plane within each piece[^nagtegaal]. The stiffness of the whole is never written down: it is solved by a front that moves through the letter, and always next where the fewest neighbours are[^duff].

Letters stay with the worker that cast them. Once all are found they are let go together, and every thirtieth of a second asks for the place where the forces there explain how the letter got there. That is never wild, however stiff the gel[^curtiss]. A letter slides on itself where it touches itself, and a hand holds it by a spring. All hang from one rail, each by a clamp for every end that is held. A clamp is no larger than what stands beside it allows, and its rod goes up past the other letters where it can ([`rig.ts`](../../src/lib/engine/soft/rig.ts)). Time runs as fast as the workers can, and the readout says how fast that is.

The colours are photoelasticity[^brewster]. Gel under tension has two speeds of light, and between polarisers the difference shows. How much a pull does was measured for gelatine[^yokoyama]; each fringe of green stands for another 1.0&nbsp;kPa. The lamp has three narrow lines, as a tube has, because in daylight a strong pull would look as white as none. Stress is known best inside the triangles, so each corner lays the bowl through its surroundings that fits best[^zz], and the three bowls of a triangle go over into one another without a seam.

**Save mould** works the letter out once more, with pieces half as large, and asks all three questions of it again. Every notch is led round there from 4&nbsp;mm before it, as gel tears in a sharp one, and as there is no end to the pull in it either: the finer the triangles, the larger it gets. The file holds two blocks side by side, the second in the mirror of the first, so that it fits when it is turned over. They are open at the top, where the clamp will hold.

## Cost

On an Apple M4 the moulds of JELLY are found in 3.9&nbsp;s, those of GRAVITY in 5.0&nbsp;s, of 그네 in 1.5&nbsp;s and of 물질 in 4.8&nbsp;s, in the median of three. On one thread a piece takes 0.9&nbsp;s in the median and 13.5&nbsp;s at most; most of that goes into gels that turn out to be too soft. Once let go, JELLY moves at 96&nbsp;% of true speed and GRAVITY at 72&nbsp;%. To save a mould takes 3&nbsp;s in the median, and half a minute for a Q.

## Tests

The last six rows are printed by [`hang-proof.mjs`](../tools/hang-proof.mjs), for 79 different pieces of 22 words:

| Question                               | Against                                                                                           | Result                                                                                                                             |
| -------------------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Does it stretch as gel does?           | a thread of gel, each slice of which carries what hangs below it                                  | the same length to half a per cent, at more than one and a half times its own                                                      |
| Does it bend as theory says?           | the equation of a heavy strip that is held by one end                                             | the free end is right to 1.2&nbsp;% of the length, and hangs down by over a third of it                                            |
| When does a column buckle?             | Greenhill, 1881                                                                                   | it stands with 98&nbsp;% of the weight, and no longer with 103&nbsp;%                                                              |
| When does a thin strip lean over?      | Prandtl and Michell, 1899                                                                         | it is upright with 97&nbsp;% of the weight, and no longer with 115&nbsp;%                                                          |
| Does it swing in time?                 | the lowest tone of a strip that is held by one end                                                | right to 3.5&nbsp;%                                                                                                                |
| Does what was cast hang as the letter? | a search that is not told of the letter                                                           | all 79, to 7 × 10⁻¹²&nbsp;mm                                                                                                       |
| Does it come to rest there?            | the fall itself, for ten seconds                                                                  | all 79, to 0.01&nbsp;mm                                                                                                            |
| Is that only true of these triangles?  | the same mould, with every triangle cut in four                                                   | it hangs 0.20&nbsp;mm off in the median, under 1.5&nbsp;mm for 74 of 79, and 4.1&nbsp;mm at most; none leans over                  |
| Is the mould right that is saved?      | its finer triangles, cut in four again, for the 25 pieces that are over 0.5&nbsp;mm off on screen | 0.24&nbsp;mm off in the median, 0.89&nbsp;mm at most; all 79 files are closed                                                      |
| Does the gel do that you ask for?      | the three tests, at 24&nbsp;kPa                                                                   | for 57 of 79; the other 22 get a firmer one                                                                                        |
| Would a plain way do?                  | cast the letter, see how far off it hangs, move the mould by as much, and so on                   | 71 of 79 get there, in 4 rounds in the median and 1.8 times the time; but of the 16 whose mould is over 30&nbsp;mm off, 7 never do |

[`hang.test.ts`](../../tests/hang.test.ts) lets letters fall on both devices, takes gravity away and doubles it, casts a letter as it reads, pulls one by hand and by keyboard, empties the field and turns the polarisers. It saves a mould, loses one on the way and asks again, and takes two letters to Jupiter, where they would fall over.

## Limits

No mould has been cast in real gel yet. How much a pull turns the light was measured for one soft gelatine, and a firmer gel is taken to do the same. A letter moves in its own plane only: whether it would lean out of that is asked where it rests, not on the way there. Letters slide on themselves without rubbing. They pass through each other when one is pulled, and where two overlap their colours are simply laid over one another. In Arabic the stripes lie so close together that they turn into a dense grey. Letters with a long way round need a gel far firmer than you ask for. G takes 1.0&nbsp;MPa and the ㄹ of 물 takes 2.5&nbsp;MPa, which is rubber and no longer jelly. “0.1&nbsp;mm off” is what the triangles on screen say of themselves; the table tells how far off those are. The mould that you save has round notches, and so will the letter.

[← README](../../README.md#-deep-dives)

[^govindjee]: S. Govindjee and P. A. Mihalic, "Computational methods for inverse finite elastostatics," _Computer Methods in Applied Mechanics and Engineering_ 136, 1996, [doi:10.1016/0045-7825(96)01045-6](https://doi.org/10.1016/0045-7825%2896%2901045-6). The code does not cite it.

[^rivlin]: R. S. Rivlin, "Large elastic deformations of isotropic materials," _Philosophical Transactions of the Royal Society A_ 240, 1948. Cited in [`rubber.ts`](../../src/lib/engine/soft/rubber.ts).

[^delaunay]: B. Delaunay, "Sur la sphère vide," _Bulletin de l'Académie des Sciences de l'URSS_, 1934. Cited in [`mesh.ts`](../../src/lib/engine/ground/mesh.ts).

[^nagtegaal]: J. C. Nagtegaal, D. M. Parks and J. R. Rice, "On numerically accurate finite element solutions in the fully plastic range," _Computer Methods in Applied Mechanics and Engineering_ 4(2), 1974. Cited in [`rubber.ts`](../../src/lib/engine/soft/rubber.ts).

[^duff]: I. S. Duff and J. K. Reid, "The multifrontal solution of indefinite sparse symmetric linear systems," _ACM Transactions on Mathematical Software_ 9(3), 1983. Cited in [`fronts.ts`](../../src/lib/engine/ground/fronts.ts).

[^curtiss]: C. F. Curtiss and J. O. Hirschfelder, "Integration of Stiff Equations," _Proceedings of the National Academy of Sciences_ 38(3), 1952. Cited in [`swing.ts`](../../src/lib/engine/soft/swing.ts).

[^brewster]: D. Brewster, "On the communication of the structure of doubly refracting crystals to glass, muriate of soda, fluor spar, and other substances, by mechanical compression and dilatation," _Philosophical Transactions of the Royal Society_ 106, 1816. Cited in [`light.ts`](../../src/lib/engine/soft/light.ts).

[^yokoyama]: Y. Yokoyama, B. R. Mitchell, A. Nassiri, B. L. Kinsey, Y. P. Korkolis and Y. Tagawa, "Integrated photoelasticity in a soft material: phase retardation, azimuthal angle, and stress-optic coefficient," _Optics and Lasers in Engineering_ 161, 2023 ([arXiv:2208.00769](https://arxiv.org/abs/2208.00769)). Cited in [`light.ts`](../../src/lib/engine/soft/light.ts).

[^zz]: O. C. Zienkiewicz and J. Z. Zhu, "The superconvergent patch recovery and a posteriori error estimates. Part 1: The recovery technique," _International Journal for Numerical Methods in Engineering_ 33, 1992. Cited in [`light.ts`](../../src/lib/engine/soft/light.ts).
