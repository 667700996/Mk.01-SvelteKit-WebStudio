[← README](../../README.md#-deep-dives)

# Quantum Docs

_A document whose numbers are formulas, and which runs both ways: drag an input and the answers follow, or drag an answer and the inputs move, by as little as will do._

**Source.** [`parser.ts`](../../src/lib/engine/calc/parser.ts) · [`sheet.ts`](../../src/lib/engine/calc/sheet.ts) · [`order.ts`](../../src/lib/engine/calc/order.ts) · [`unroll.ts`](../../src/lib/engine/calc/unroll.ts) · [`tape.ts`](../../src/lib/engine/calc/tape.ts) · [`interval.ts`](../../src/lib/engine/calc/interval.ts) · [`ask.ts`](../../src/lib/engine/calc/ask.ts) · [`question.ts`](../../src/lib/engine/calc/question.ts) · [`QuantumDocs.svelte`](../../src/lib/components/labs/experiments/QuantumDocs.svelte) · [`labs/docs/`](../../src/lib/components/labs/docs)<br>
**Tests.** [`calc.test.ts`](../../src/lib/engine/calc/calc.test.ts) · [`ask.test.ts`](../../src/lib/engine/calc/ask.test.ts) · [`question.test.ts`](../../src/lib/engine/calc/question.test.ts) · [`long.test.ts`](../../src/lib/engine/calc/long.test.ts) · [`document.test.ts`](../../tests/document.test.ts) · [`labs.test.ts`](../../tests/labs.test.ts)

The flowchart follows source text to updated prose, and a wanted answer back to the inputs:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
flowchart TB
  accTitle: From formula to prose
  accDescr: Source text is tokenised and Pratt-parsed with spans on every node, then turned into a dependency graph with a reverse index. Tarjan's algorithm finds cycles, which become errors that mark their readers upstream. Otherwise Kahn's algorithm orders only the affected subgraph, each cell is evaluated once, and the prose updates. A wanted answer unrolls its formulas into a tape. Intervals read the tape forwards and prove how far the answer can go. A sweep backwards gives the slopes, from which a small change to the inputs is found. The new inputs go through the same evaluation, which checks them.
  src["lcp = handshake<br/>+ download<br/>+ parse * 0.4"]:::ink --> parse["Tokenise → Pratt parse<br/>spans on every node"]:::accent
  parse --> dag["Dependency graph<br/>+ reverse index"]:::accent
  dag --> scc{"Tarjan SCC"}:::accent
  scc -- "cycle" --> cyc["cycle error names its cells;<br/>readers get 'upstream'"]:::danger
  scc -- "acyclic" --> kahn["Kahn order<br/>affected subgraph only"]:::accent
  kahn --> evaluate["evaluate<br/>each cell once"]:::accent
  evaluate --> prose["prose updates"]:::ink
  want(["an answer<br/>you want"]):::ink --> tape["Unroll its formulas<br/>into a tape"]:::violet
  tape --> proof["Intervals, forwards<br/>how far it can go,<br/>proven"]:::violet
  tape --> slopes["One sweep, backwards<br/>a slope for<br/>every input"]:::violet
  proof & slopes --> least["Smallest change<br/>found to do it"]:::violet
  least -- "new inputs" --> kahn
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef danger fill:#c4271d,stroke:#ff6b5e,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
```

## Why

A drag changes one number many times a second. Recomputing everything each time is wasted work, and a formula that reads itself must not hang the page. And a model that only runs forwards answers the wrong question: nobody wants to know what 180&nbsp;KB of script costs so much as what would have to change for the page to land in a second.

## Principle

A tokeniser, a **Pratt parser**[^pratt] with a source span on every node, and a reactive sheet. When a cell changes, the cells downstream of it are recomputed once each, in topological order (Kahn's algorithm[^kahn] on the affected subgraph). Cycles are found with Tarjan's strongly connected components[^tarjan] and reported with the cells in the cycle. None of these walks calls itself, so a chain of 20,000 cells, each reading the one before, is calculated, asked backwards and proven like a short one ([`order.ts`](../../src/lib/engine/calc/order.ts)). Binding powers, from [`parser.ts`](../../src/lib/engine/calc/parser.ts), with higher binding tighter:

| Power | Operators                 | Associativity      |
| ----: | ------------------------- | ------------------ |
|    10 | `a ? b : c`               | right              |
|    20 | `or`                      | left               |
|    30 | `and`                     | left               |
|    40 | `==` `!=`                 | left               |
|    50 | `<` `<=` `>` `>=`         | left               |
|    60 | `+` `-`                   | left               |
|    70 | `*` `/` `%`               | left               |
|    80 | unary `-a`, `+a`, `not a` | prefix             |
|    90 | `^`                       | right, above unary |

Built-in functions: `min`, `max`, `abs`, `sqrt`, `floor`, `ceil`, `log`, `ln`, `exp`, `sin`, `cos`, `round`, `clamp`, `sum`, `avg`.

## Backwards

The page shows this by itself once it is in view: it pulls an answer, and stops when you take over. Threads run from the answer that is asked to every input, as thick as the answer leans on it. Everything behind an answer is unrolled into a tape ([`unroll.ts`](../../src/lib/engine/calc/unroll.ts)), a list of steps in which each reads earlier ones. That tape is read three ways:

- **Forwards with numbers**, it gives the answer, to the last bit what the sheet gives.
- **Backwards**, it gives the slope of the answer against every input in one sweep, however many inputs there are. This is reverse-mode differentiation[^ad]. The halos in the graph show how much each cell counts, and on a wide screen the One more column runs the tape again to show what one more of an input would do.
- **Forwards with ranges**, it bounds the answer for every choice of inputs at once[^interval].

Many inputs would give the answer, so the lab looks for the least change. With $`\mathbf{x}_0`$ the inputs as they were and $`s_i`$ the size of each, it solves

<div align="center">

$`\displaystyle \min_{\mathbf{x}} \sum_i \left( \frac{x_i - x_{0,i}}{s_i} \right)^2 \quad \text{with} \quad f(\mathbf{x}) = \text{wanted}, \quad g_j(\mathbf{x}) = g_j(\mathbf{x}_0), \quad \mathbf{l} \le \mathbf{x} \le \mathbf{u}`$

</div>

where the $`g_j`$ are the answers you chose to keep. Each round replaces the formulas by their tangents, and the nearest point on a set of tangents inside a box has a short answer: every input moves in proportion to its slope until it meets an end. One unknown per goal decides how far, so the size of that search does not grow with the inputs. Twelve starting points, spread evenly by the square roots of primes[^richtmyer], and the furthest points that the proof below has met, guard against settling in the wrong valley, and the new inputs are told in the fewest digits that still give the answer.

A question always starts from the inputs as they were when you asked it. So dragging an answer down and back up leaves every input exactly where it began, and holding an input half-way asks the same question again from the start. **Put back** returns the inputs to where they were, **Undo** takes back the last change, and **Reset** the whole document.

Three plain ways to do the same were run beside it. One moves a single input, one tries 759,375 points at random, and one lays as many on a grid; each has to come within 1% of what is wanted. The size of a change is the root of the summed squares of its shares, in per cent:

| Inputs, and lcp times | Asked | One input | At random | On a grid |
| --- | ---: | ---: | ---: | ---: |
| 5, × 0.5 | 80.0 | none | 81.4 | 131.7 |
| 5, × 0.7 | 45.1 | 74.9 | 47.8 | 81.6 |
| 5, × 1.5 | 44.7 | 48.9 | 49.0 | 87.3 |
| 5, × 3 | 78.4 | 79.3 | 83.0 | 149.6 |
| 10, × 0.7 | 63.8 | none | 92.2 | — |
| 20, × 0.7 | 90.4 | none | 162.6 | — |
| 50, × 0.7 | 142.6 | none | 347.7 | — |

Asking took 4–52&nbsp;ms, and the plain ways 3–57&nbsp;s.

## A word can be wanted too

Click the verdict and choose "over budget". A comparison has a margin, the distance from changing its mind; `and` takes the lesser of two margins and `or` the greater, as in the robust reading of temporal logic[^robust]. The words then hang on the sign of one number, which is asked for like any other.

## The proof

The slider runs between the furthest answers the search has met, and the line under it says what lies beyond: not where a search gave up, but where an answer is impossible. Every step of the tape gets a range sure to contain it, with its ends pushed outwards by more than the rounding error. The same reading backwards bounds every slope, and where a slope never changes sign, the extreme is at that input's end. What is left is halved and bounded again. So a number past the proven ends, or a word crossed out, is impossible within the inputs' ranges and not just unfound. With answers to keep, the proof is Lagrange's: adding any multiple of how far a kept answer strays changes nothing wherever it stays, so a bound on the sum is a bound on the answer, and the slopes at the furthest point found say which multiple makes it close.

## Structure

[`sheet.ts`](../../src/lib/engine/calc/sheet.ts) knows nothing of questions. [`question.ts`](../../src/lib/engine/calc/question.ts) opens one on a cell, and its reply is a set of new inputs, which go into the sheet like any edit and come out through the ordinary evaluation: that is the check forwards. The flowchart shows the 13 cells of the document's sheet. Five are inputs that you drag in the prose, and one is a constant:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: The 13 cells of the Quantum Docs sheet
  accDescr: Inputs: scripts 180 KB, images 420 KB, fonts 60 KB, bandwidth 9 Mbps, rtt 150 ms, and the constant budget, 2,500 ms. weight sums scripts, images and fonts; handshake is rtt times 3; download is weight times 8 over bandwidth; parse is scripts times 1.2; lcp adds handshake, download and 0.4 of parse; verdict compares lcp with the budget and with 4,000 ms, and headroom is the distance between lcp and the budget.
  scripts(["scripts · 180 KB"]):::accent
  images(["images · 420 KB"]):::accent
  fonts(["fonts · 60 KB"]):::accent
  bandwidth(["bandwidth<br/>9 Mbps"]):::accent
  rtt(["rtt · 150 ms"]):::accent
  budget[/constant<br/>budget<br/>2,500 ms/]:::soft
  weight["weight =<br/>scripts + images + fonts"]:::ink
  handshake["handshake =<br/>rtt * 3"]:::ink
  download["download =<br/>weight * 8 / bandwidth"]:::ink
  parse["parse =<br/>scripts * 1.2"]:::ink
  lcp["lcp =<br/>handshake + download<br/>+ parse * 0.4"]:::ink
  verdict{{"verdict<br/>inside / over / far over budget"}}:::violet
  headroom{{"headroom =<br/>abs(budget<br/>- lcp)"}}:::violet
  scripts & images & fonts --> weight
  rtt --> handshake
  weight & bandwidth --> download
  scripts --> parse
  handshake & download & parse --> lcp
  lcp & budget --> verdict
  lcp & budget --> headroom
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef soft fill:#5b5c63,stroke:#8b8c93,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
```

With the defaults the sheet gives:

<div align="center">

$`\displaystyle \begin{aligned} \text{weight} &= 180 + 420 + 60 = 660\ \text{KB}\\ \text{handshake} &= 150 \times 3 = 450\ \text{ms}\\ \text{download} &= 660 \times 8 / 9 \approx 587\ \text{ms}\\ \text{parse} &= 180 \times 1.2 = 216\ \text{ms}\\ \text{lcp} &= 450 + 587 + 216 \times 0.4\\ &\approx 1{,}123\ \text{ms}\\ \text{headroom} &= \lvert 2{,}500 - 1{,}123 \rvert \approx 1{,}377\ \text{ms} \end{aligned}`$

</div>

That is the "1.12&nbsp;s … inside the budget, by 1.38&nbsp;s" of the page as it opens, which the [grid overlay](../../README.md#-gallery) screenshot shows. The source panel shows every formula whole, on as many lines as it needs, and each can be changed. Under a name that is taken already, a new cell says what it would replace and which cells read it before it does so.

<details>
<summary><b>Every state a cell can be in</b></summary>

<br>

The state diagram shows that a cell either reaches a value or fails with one of five typed errors:

```mermaid
%%{init: {"themeVariables": {"primaryColor": "#2450e6", "primaryTextColor": "#ffffff", "primaryBorderColor": "#7b96ff", "mainBkg": "#2450e6", "stateBkg": "#2450e6", "stateBorder": "#7b96ff", "stateLabelColor": "#ffffff", "nodeTextColor": "#ffffff", "compositeBackground": "#5b5c63", "compositeTitleBackground": "#2450e6", "compositeBorder": "#8b8c93", "altBackground": "#8b8c931a", "lineColor": "#8b8c93", "transitionColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteTextColor": "#ffffff", "noteBorderColor": "#8b8c93", "specialStateColor": "#8b8c93", "innerEndBackground": "#8b8c93"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
stateDiagram-v2
  accTitle: States of a sheet cell
  accDescr: A cell is set, parsed into an AST, linked to its references and evaluated in Kahn order to a number, text or boolean, re-evaluating when an input changes. Parse errors and cycles, then missing names, bad operands and broken inputs during evaluation, lead to Failed, with five kinds: syntax, reference, cycle, type and upstream. A healed cell returns to Linked.
  [*] --> Parsing: set(name, source)
  Parsing --> Linked: AST + references
  Linked --> Evaluating: in Kahn order
  Evaluating --> Value: number, text or boolean
  Value --> Evaluating: an input changed
  Parsing --> Failed: FormulaError with span
  Linked --> Failed: in a cycle
  Evaluating --> Failed: missing name,<br/>bad operand, broken input
  Failed --> Linked: healed
  state "Failed · syntax, reference, cycle, type or upstream" as Failed
```

</details>

## Cost

The source panel reports how many cells were recomputed and how long it took. Kahn order is computed over the cells downstream of the edit only, so an edit touches $`V'`$ cells and $`E'`$ references rather than the whole sheet. [`document-proof.mjs`](../tools/document-proof.mjs) measures that, and the sweep backwards, on documents that grow. All times in this section are from an Apple M4; those in the two tables were taken while it was busy, so their order of magnitude counts:

| Cells in the sheet | Recomputed after one edit | Time | Recomputing all |
| -----------------: | ------------------------: | ---: | --------------: |
| 10 | 3 | 0.019 ms | 0.127 ms |
| 101 | 4 | 0.025 ms | 1.08 ms |
| 1,011 | 5 | 0.020 ms | 3.92 ms |
| 10,111 | 6 | 0.017 ms | 187 ms |

| Inputs | All slopes in one sweep backwards | Nudging each input |
| -----: | --------------------------------: | -----------------: |
| 5 | 0.013 ms | 0.024 ms |
| 50 | 0.049 ms | 0.98 ms |
| 500 | 0.53 ms | 201 ms |
| 5,000 | 5.5 ms | 11.9 s |

In Node, with the code warm, opening a question about lcp, bounds included, takes under 1&nbsp;ms and about the verdict 6&nbsp;ms. Every answer to keep adds a goal and a proof: one takes about 50&nbsp;ms, five about 300&nbsp;ms. So with answers kept the proof is a job for a worker ([`prove.worker.ts`](../../src/lib/engine/calc/prove.worker.ts)), sent once the hand has paused for 160&nbsp;ms. The wider ends, proven as if nothing were kept, are at hand at once and still true, so a question can be put before the closer ones arrive. With two answers kept, the longest task on the page's own thread fell from 90&nbsp;ms to none over 50&nbsp;ms, and from 364&nbsp;ms to 112&nbsp;ms on a CPU slowed four times.

## Tests

Four files share 71 cases, and the browser adds its own:

- [`calc.test.ts`](../../src/lib/engine/calc/calc.test.ts) has 33 on the sheet. Precedence is checked by printing the parse tree. Only downstream cells recompute, each once, in order. A cycle is named instead of overflowing the stack, the cells behind it settle once each, and all recover when it is broken. Errors keep their cause and point at the step that failed.
- [`ask.test.ts`](../../src/lib/engine/calc/ask.test.ts) has 16 on the three readings. For 2,000 random formulas the tape gives exactly what the sheet gives, and its slopes match small nudges. For 3,000 more, no value and no slope ever falls outside its range. The change found is as small as the least that a fine search of the whole curve can find.
- [`question.test.ts`](../../src/lib/engine/calc/question.test.ts) has 12 on whole questions. More than 40,000 points that keep an answer all lie inside the proven ends, which are at most a tenth of the span too wide, and the ends that stand in until then lie further out still.
- [`long.test.ts`](../../src/lib/engine/calc/long.test.ts) has 10 on size: a chain of 20,000 cells forwards, backwards, in a cycle and with a word passed along it, and a formula of 1,000 parts, however it is nested.
- In the browser, [`document.test.ts`](../../tests/document.test.ts) drags an answer there and back, holds an input half-way, keeps an answer, asks for a word that can be said and for one that can't, checks that the number under the pointer never leaves its line, and has the slow proof done with a worker and without one. [`labs.test.ts`](../../tests/labs.test.ts) breaks a formula with a cycle and heals it.

## Limits

Values are numbers, text and booleans; there are no ranges of cells. The change shown is the smallest that the search found: its size is checked against an exhaustive search in one test, not proven each time. The ends are proven, the change is not. Where a question with answers to keep finds nothing, that may be the search's failure, and the lab says so. Bounds can be wider than the truth, never narrower, given that `Math.exp`, `Math.sin` and their kind are right to 13 digits, which the language does not promise. Text that is joined from pieces can't be asked for. A formula has at most 1,000 parts, and a longer one is refused like any other mistake.

[← README](../../README.md#-deep-dives)

[^pratt]: V. R. Pratt, "Top Down Operator Precedence," _POPL_, 1973. Cited in [`parser.ts`](../../src/lib/engine/calc/parser.ts).

[^kahn]: A. B. Kahn, "Topological sorting of large networks," _Communications of the ACM_ 5(11), 1962. Named in [`sheet.ts`](../../src/lib/engine/calc/sheet.ts) and [`engines.md`](../engines.md).

[^tarjan]: R. Tarjan, "Depth-first search and linear graph algorithms," _SIAM Journal on Computing_ 1(2), 1972. Named in [`sheet.ts`](../../src/lib/engine/calc/sheet.ts) and [`engines.md`](../engines.md).

[^richtmyer]: R. D. Richtmyer, "The evaluation of definite integrals, and a quasi-Monte-Carlo method based on the properties of algebraic numbers," Los Alamos report LA-1342, 1951. Cited in [`ask.ts`](../../src/lib/engine/calc/ask.ts).

[^ad]: S. Linnainmaa, "Taylor expansion of the accumulated rounding error," _BIT Numerical Mathematics_ 16(2), 1976. Cited in [`tape.ts`](../../src/lib/engine/calc/tape.ts).

[^interval]: R. E. Moore, _Interval Analysis_, Prentice-Hall, 1966. Cited in [`interval.ts`](../../src/lib/engine/calc/interval.ts).

[^robust]: A. Donzé and O. Maler, "Robust Satisfaction of Temporal Logic over Real-Valued Signals," _FORMATS_, 2010. Cited in [`unroll.ts`](../../src/lib/engine/calc/unroll.ts).
