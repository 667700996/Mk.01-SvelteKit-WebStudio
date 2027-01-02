[← README](../../README.md#-deep-dives)

# One Cut

_Type a word, and the page folds a sheet of paper so that all edges of all letters lie on one line. One straight cut, and the word falls out._

**Source.** [`creases.ts`](../../src/lib/engine/fold/creases.ts) · [`corridors.ts`](../../src/lib/engine/fold/corridors.ts) · [`stack.ts`](../../src/lib/engine/fold/stack.ts) · [`layers.ts`](../../src/lib/engine/fold/layers.ts) · [`molecules.ts`](../../src/lib/engine/fold/molecules.ts) · [`cut.ts`](../../src/lib/engine/fold/cut.ts) · [`motion.ts`](../../src/lib/engine/fold/motion.ts) · [`front.ts`](../../src/lib/engine/fold/front.ts) · [`scene.ts`](../../src/lib/engine/fold/scene.ts)<br>
**Tests.** [`fold.test.ts`](../../src/lib/engine/fold/fold.test.ts), [`letters.test.ts`](../../src/lib/engine/fold/letters.test.ts), [`molecules.test.ts`](../../src/lib/engine/fold/molecules.test.ts) and [`motion.test.ts`](../../src/lib/engine/fold/motion.test.ts) beside the source · [`fold.test.ts`](../../tests/fold.test.ts) in the browser

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: From a word to a folded sheet that one cut frees it from
  accDescr: The wish is a word or an outline. In a worker, the straight skeleton of its edges is found, and plumb lines are dropped from its corners until they end. Walls of plumb lines part the paper into corridors, which say what is folded and what lies on what. If nothing comes of that for a single outline, the sheet is packed with disks instead. Then two checks. A knife goes through all layers, and what it cut is unfolded and held against the wish. And the folded sheet is taken apart into strips, to see whether paper goes through paper.
  wish(["a word, or an outline"]):::ink
  subgraph G["Backwards · find the folds"]
    direction LR
    skeleton["Skeleton<br/>every edge moves in"]:::violet --> plumb["Plumb lines<br/>dropped until they end"]:::violet
    plumb --> tree["Walls and corridors<br/>what is folded, what lies on what"]:::violet
    plumb -. "an outline, and no end" .-> disks["Disks<br/>a second way, always there"]:::violet
  end
  sheet[("the folds, on screen<br/>and as a drawing to print")]:::ink
  subgraph F["Forwards · check it"]
    direction LR
    knife["Cut, and unfold<br/>is it the wish?"]:::accent
    strips["Take it apart in strips<br/>paper through paper?"]:::accent
  end
  wish --> G --> sheet --> F
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style G fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style F fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

## Why

Fold a napkin a few times, snip off a corner, and there is a snowflake, or a star if you know how. In 1998 it was proven that this works for everything with straight edges, however many pieces and holes it has: there always is a way to fold the sheet so that one straight cut does it[^demaine]. That says that the folds exist. This lab finds them for the word you type, together with the order in which a hundred layers of paper lie.

## Principle

Let all edges of the letters move sideways at one speed, inwards and outwards. The corners between them draw lines, the straight skeleton[^aichholzer], and along each of those lines two edges are equally far away. Fold there, and one edge comes to lie on the other. So on the folded sheet, a point at the distance $`d`$ from its edge lies at the height $`\pm d`$, and every edge at 0:

<div align="center">

$`\displaystyle y(\mathbf{p}) = \pm\min_{e}\ \mathbf{n}_e\cdot(\mathbf{p}-\mathbf{a}_e), \qquad y = 0\ \text{on every edge}`$

</div>

where the least is taken over the edges whose fields meet at $`\mathbf{p}`$, and the sign tells the inside from the outside. That alone does not lie flat. Around every point where folds meet, every second angle has to add up to half a turn, which is Kawasaki's condition. So from each corner of the skeleton a plumb line is dropped onto each edge that meets there, and goes on, at right angles to the next edge, from field to field until it leaves the sheet.

What is left is to say which of these lines are folded, and what lies on what. In general that is as hard as any riddle there is[^bernhayes]. But a sheet has a shape that helps. Plumb lines that hang together are walls, and the paper between two walls is a corridor. A sheet of paper has no holes, so walls and corridors are a tree. Take one corridor as the root, and let the paper open at every wall like the pages of a book. Then the order of the layers can be read off by walking around the walls, with no search at all.

## Structure

Five steps, in a worker:

- **Letters.** Capitals, figures and Hangul are drawn with a broad pen of one width, because inside a stroke like that the only fold is the line itself. A syllable of Hangul is put together from its letters by rule, and there are three hands to draw it in, with a second N for words that do not fold with the first. Any other sign is traced from the page's typeface, with as few straight edges as will do.
- **Folds.** The skeleton, its plumb lines, and the corridors that they make. The page tries several sheets for a word, with even gaps between the letters and with uneven ones, and several roots for each.
- **Layers.** They are read off the sheet where that can be done. Where a wall closes a piece of paper in, the walk has no beginning, and a SAT solver finds the order[^grasp]. It is told about a circle only when it has walked into one.
- **A second way.** For an outline that you draw yourself, plumb lines may never end. Then the sheet is packed with disks that touch, along the outline first[^bern]. The folds run between their middles, and the folded paper is a book whose pages all hang on one spine. That takes more folds, but it always ends.
- **The way there.** Stiff panels on hinges would lock at once, so the paper bends and gives a little: each panel turns to where it fits best, then the corners follow, over and over[^sorkine]. The page starts from the folded sheet, unfolds it, and plays that backwards. The folds that clasp most of the stack open first, as with a parcel, so that paper gets less into the way of paper.

## Forwards

Two checks follow, and neither knows how the folds were found. In the first, a knife goes along one line through every layer. Each cut is unfolded again, and only then is it held against the outline: how much is missing, how much was cut that should not be, and whether the pieces that fall out are the letters. The second looks for paper that goes through paper. It takes the folded sheet apart into strips, within which every layer is a band and every fold joins two of them, so that nothing is left to do but compare numbers.

What you see on the way is a drawing. Nothing there keeps paper from going through paper, and from halfway on some of it would. As it is known what will lie on top, the picture is looked at twice: first for what is nearest, then again to choose, of all that is hardly further away, what will be on top in the end. Only that gets its light. Towards the end the order alone decides, and the paper is drawn from the top down, so that hidden layers cost next to nothing ([`front.ts`](../../src/lib/engine/fold/front.ts)).

## Cost

For the 36 words below, 0.5 to 8.1&nbsp;s from the word to the first frame, and 1.9&nbsp;s in the median, on an Apple M4. The page's own thread only draws. When no folds are found for a common noun, the page says so after about ten seconds: a sheet is left once the solver has given up on it twice, as nothing ever came after that. Reading the layers off the sheet took 13 to 409&nbsp;ms for ten words; the solver alone needed four to twelve times as long for seven of them and gave up on the other three ([`fold-compare.mjs`](../tools/fold-compare.mjs)).

## Tests

The last six rows are printed by [`fold-proof.mjs`](../tools/fold-proof.mjs) and `fold-compare.mjs`; the rest are unit tests:

| Question                             | Against                                                   | Result                                                                           |
| ------------------------------------ | --------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Does the sheet lie flat?             | Kawasaki's and Maekawa's conditions, at every point       | they hold for nine sheets                                                        |
| Does one cut free it?                | the outline that was wished for                           | nothing is missing, and nothing else is cut; a cut beside the line frees nothing |
| Would a wrong order be noticed?      | the right one, shuffled in three ways                     | two programs that share no rule name the same ones as wrong                      |
| Is there an order at all?            | a sheet for which there is none                           | the solver proves it                                                             |
| Which words can be folded?           | 20 in Latin letters and figures, and 17 in Hangul         | all but one, 종이접기                                                            |
| How many common nouns can be?        | 50 in English and 50 in Korean, of one to three syllables | all 50, and 47: not 여자, 경제 and 생활                                          |
| How many layers does the knife meet? | the same 36 words                                         | 38 to 281                                                                        |
| How much longer is the outline?      | the cut that made it                                      | 16 to 50 times as long                                                           |
| Can any outline be folded? | 200 with 5 to 12 corners, drawn by lot | 172 by the skeleton alone, and all 200 with disks |
| Does it help to open the outer folds first? | all folds at once, for ten words | less paper in paper for nine of them, 3.4 times less for LIGHT, and as much for FOLD |

The browser tests cut out a word and an outline of their own, pull a corner by hand and with the keys, cross two edges, reload the page with an outline in its address, ask for a word without folds, step through the folding, and open the drawing that was saved.

## Limits

The theorem is about a sheet without thickness. No word has been folded from paper yet, and a hundred layers would be as thick as a book: print **Save the folds** for the star or for a letter or two, not for a whole word. Some words find no folds on the sheets that are tried, and the lab says so. Longer ones fail more often, above all in Korean: 안녕하세요 and 컴퓨터 do. Either their slanted strokes send plumb lines around without end, or walls close in a piece of paper and no order is left. The sheet on the way to the fold passes through itself and gives, by 3.1 to 4.6&nbsp;% on the whole for ten words, but a short fold may give by a third of its length and more. The page prints both. Whether real paper could take that way is not known. The letters are chosen so that they fold well, which is why they are square.

[← README](../../README.md#-deep-dives)

[^demaine]: E. D. Demaine, M. L. Demaine and A. Lubiw, "Folding and Cutting Paper," _Japan Conference on Discrete and Computational Geometry_, 1998. Cited in [`creases.ts`](../../src/lib/engine/fold/creases.ts).

[^aichholzer]: O. Aichholzer, F. Aurenhammer, D. Alberts and B. Gärtner, "A novel type of skeleton for polygons," _Journal of Universal Computer Science_ 1(12), 1995. Cited in [`skeleton.ts`](../../src/lib/engine/fold/skeleton.ts).

[^bernhayes]: M. Bern and B. Hayes, "The complexity of flat origami," _SODA_, 1996. Cited in [`layers.ts`](../../src/lib/engine/fold/layers.ts).

[^grasp]: J. P. Marques-Silva and K. A. Sakallah, "GRASP: A New Search Algorithm for Satisfiability," _ICCAD_, 1996. Cited in [`logic.ts`](../../src/lib/engine/ground/logic.ts).

[^bern]: M. Bern, E. Demaine, D. Eppstein and B. Hayes, "A Disk-Packing Algorithm for an Origami Magic Trick," _Fun with Algorithms_, 1998. Cited in [`disks.ts`](../../src/lib/engine/fold/disks.ts) and [`molecules.ts`](../../src/lib/engine/fold/molecules.ts).

[^sorkine]: O. Sorkine and M. Alexa, "As-Rigid-As-Possible Surface Modeling," _Symposium on Geometry Processing_, 2007. Cited in [`motion.ts`](../../src/lib/engine/fold/motion.ts).
