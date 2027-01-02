[← README](../../README.md#-deep-dives)

# Sense Grid

_Collaboration has to survive bad networks: here you make the network lossy, slow or partitioned and watch two replicas agree anyway, then try every order there is and see which rules they owe it to._

**Source.** [`hlc.ts`](../../src/lib/engine/crdt/hlc.ts) · [`lww.ts`](../../src/lib/engine/crdt/lww.ts) · [`network.ts`](../../src/lib/engine/crdt/network.ts) · [`replica.ts`](../../src/lib/engine/crdt/replica.ts) · [`copies.ts`](../../src/lib/engine/crdt/copies.ts) · [`duet.ts`](../../src/lib/engine/crdt/duet.ts) · [`easel.ts`](../../src/lib/engine/crdt/easel.ts) · [`check.ts`](../../src/lib/engine/crdt/check.ts) · [`world.ts`](../../src/lib/engine/crdt/world.ts) · [`states.ts`](../../src/lib/engine/crdt/states.ts) · [`schedule.ts`](../../src/lib/engine/crdt/schedule.ts) · [`tree.ts`](../../src/lib/engine/crdt/tree.ts)<br>
**Tests.** [`crdt.test.ts`](../../src/lib/engine/crdt/crdt.test.ts) · [`check.test.ts`](../../src/lib/engine/crdt/check.test.ts) · [`labs.test.ts`](../../tests/labs.test.ts) · [`orders.test.ts`](../../tests/orders.test.ts)

The lab opens on **Every order**, which shows itself: the question, the same with a rule gone, and back. **One network**, at `#orders=one`, holds two copies of one picture, 16 × 16 cells each. Two people draw there until you do. The sequence diagram shows both replicas writing the same cell during a partition, then agreeing after it:

```mermaid
%%{init: {"themeVariables": {"actorBkg": "#2450e6", "actorBorder": "#7b96ff", "actorTextColor": "#ffffff", "actorLineColor": "#8b8c93", "signalColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteBorderColor": "#8b8c93", "noteTextColor": "#ffffff", "labelBoxBkgColor": "#2b2c31", "labelBoxBorderColor": "#8b8c93", "labelTextColor": "#f3f3f4", "sequenceNumberColor": "#0b0b0c", "activationBkgColor": "#7b96ff", "activationBorderColor": "#2450e6"}, "sequence": {"actorMargin": 30, "messageAlign": "left", "mirrorActors": false}}}%%
sequenceDiagram
  accTitle: Two replicas agree after a partition
  accDescr: During a partition the network holds every message. Replica A writes blue at cell 3,4, and replica B writes red there with a later stamp. After heal, B receives the older blue and keeps red, and A receives the newer red and takes it. No cell then differs between them.
  participant A as Replica A
  participant N as Network
  participant B as Replica B
  rect rgba(139, 140, 147, 0.15)
    Note over A,B: partition: the network holds every message
    A->>A: write(3,4) = blue,<br/>stamp w₁
    A-)N: delta, held
    B->>B: write(3,4) = red,<br/>stamp w₂ > w₁
    B-)N: delta, held
  end
  Note over N: heal()
  N-)B: blue arrives
  B->>B: older stamp:<br/>keep red
  N-)A: red arrives
  A->>A: newer stamp:<br/>take red
  Note over A,B: no cell differs: converged
```

## Why

Two people can edit the same cell while the network between them is down. Both replicas must later reach one answer, with no server to decide it.

## Principle

A state-based **LWW-Map**[^shapiro], with entries stamped by **hybrid logical clocks**[^kulkarni]. A stamp is $`(w, c, \text{node})`$, ordered lexicographically. With physical time $`p`$, a local event and a received stamp $`r`$ update the clock as [`hlc.ts`](../../src/lib/engine/crdt/hlc.ts) does:

<div align="center">

$`\displaystyle \begin{aligned} &\text{tick:}\\ (w, c) &\leftarrow \begin{cases} (p,\ 0) & p > w\\ (w,\ c+1) & \text{otherwise} \end{cases}\\[6pt] &\text{receive:}\\ w' &= \max(p,\ w,\ w_r)\\ c' &= \begin{cases} \max(c, c_r) + 1 & w' = w = w_r\\ c + 1 & w' = w \ne w_r\\ c_r + 1 & w' = w_r \ne w\\ 0 & \text{otherwise} \end{cases} \end{aligned}`$

</div>

Merge keeps the entry with the greater stamp for each key. That is a join on a semilattice: commutative, associative and idempotent. Duplication and reordering therefore cannot change the result, and a lost delta only delays convergence until anti-entropy resends the state.

## Structure

A stamp's string form sorts in the same order as the stamp, so stamps compare correctly as text. The Telemetry panel of **One network** has an "HLC · A" readout, which shows replica A's latest one, without its node field. Merge itself compares stamp objects. `0mxx2qcw0:0003:A` is the fourth event in one millisecond at 2026-12-21 09:30 UTC (the counter starts at 0). The packet diagram counts one cell per character, for a single-letter node id; the lab's replicas are named `A-` and `B-` plus a random four-character tag, so their node field is six characters.

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}, "packet": {"bitsPerRow": 16, "bitWidth": 48, "rowHeight": 40}}}%%
packet-beta
  accTitle: HLC stamp string, one cell per character
  accDescr: Characters 0 to 8 hold the wall clock in milliseconds since the epoch, base 36, nine digits. Character 9 is a colon, 10 to 13 hold the counter in base 36, 14 is a colon and 15 is the node id. The example 0mxx2qcw0, counter 0003, node A is the fourth event in one millisecond at 09:30 UTC on 2026-12-21.
  title HLC stamp string, one cell per character
  0-8: "wall · ms since epoch · base 36 · 9 digits"
  9: ":"
  10-13: "counter · base 36 · 4 digits"
  14: ":"
  15: "node"
```

<details>
<summary><b>Static image of this diagram</b></summary>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../media/diagrams/hlc-packet-dark.svg">
  <img src="../media/diagrams/hlc-packet-light.svg" width="100%" alt="HLC stamp string layout: characters 0 to 8 hold wall time in base 36, character 9 a colon, characters 10 to 13 the counter in base 36, character 14 a colon and character 15 the node id.">
</picture>

</details>

Without a partition, messages still get lost or arrive twice. The sequence diagram shows what repairs each case:

```mermaid
%%{init: {"themeVariables": {"actorBkg": "#2450e6", "actorBorder": "#7b96ff", "actorTextColor": "#ffffff", "actorLineColor": "#8b8c93", "signalColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteBorderColor": "#8b8c93", "noteTextColor": "#ffffff", "labelBoxBkgColor": "#2b2c31", "labelBoxBorderColor": "#8b8c93", "labelTextColor": "#f3f3f4", "sequenceNumberColor": "#0b0b0c", "activationBkgColor": "#7b96ff", "activationBorderColor": "#2450e6"}, "sequence": {"actorMargin": 30, "messageAlign": "left", "mirrorActors": false}}}%%
sequenceDiagram
  accTitle: Loss, duplication and anti-entropy
  accDescr: A delta from replica A is lost, at 10% loss. A delta from replica B is delivered twice, at 5% duplication, and the second merge changes nothing. Every 1.5 s both sides send their full state, which repairs what loss dropped.
  participant A as Replica A
  participant N as Lossy network
  participant B as Replica B
  A-)N: delta {5,6}
  N--xB: lost (loss 10%)
  B-)N: delta {7,8}
  N-)A: delivered twice (duplication 5%)
  A->>A: the second merge<br/>changes nothing
  loop anti-entropy every 1.5 s
    A-)N: full state
    N-)B: the lost {5,6} arrives
    B-)N: full state
    N-)A: nothing new
  end
```

The class diagram shows the classes behind the lab. `Copies` holds two replicas and the `Network` that carries their messages:

```mermaid
%%{init: {"themeVariables": {"primaryColor": "#2450e6", "primaryTextColor": "#ffffff", "primaryBorderColor": "#7b96ff", "mainBkg": "#2450e6", "nodeBorder": "#7b96ff", "classText": "#ffffff", "lineColor": "#8b8c93"}, "class": {"hideEmptyMembersBox": true}}}%%
classDiagram
  accTitle: Classes behind Sense Grid
  accDescr: A Replica owns a hybrid logical Clock and an LWWMap. The Clock issues Stamps of wall time, counter and node. The map sets values, merges deltas, returns its full state and counts the cells in which it differs from another. Copies holds two replicas and the Network between them, which simulates latency, loss, duplication and partitions.
  class Clock {
    +last: Stamp
    +tick() Stamp
    +receive(remote) Stamp
  }
  class Stamp {
    +wall: number
    +counter: number
    +node: string
  }
  class LWWMap~V~ {
    -entries: Map
    +set(key, value, stamp) Delta
    +merge(delta) string[]
    +state() Delta
    +differing(other) number
  }
  class Replica~V~ {
    +id: string
    +write(key, value) SyncMessage or null
    +snapshot() SyncMessage
    +receive(message)
  }
  class Network~M~ {
    +conditions: latency, loss, duplicate, partitioned
    +join(node, handler)
    +broadcast(from, message, now)
    +tick(now)
    +heal(now)
  }
  class Copies {
    +replicas: two
    +differing: number
    +write(who, key, ink)
    +tick()
  }
  Copies *-- Replica : holds two
  Copies *-- Network : holds
  Replica *-- Clock : owns
  Replica *-- LWWMap : owns
  Clock ..> Stamp : issues
  LWWMap o-- Stamp : holds one per entry
```

Replica A also posts to a BroadcastChannel named `mk01-sense-grid`, so every open tab joins the same document. A new tab says hello, and the others answer with their full state.

## Every order

One run over a bad network shows that the replicas agreed this time. **Every order** asks whether they always do. It takes a few writes to one cell and treats the network as an adversary: a message may be lost, late, doubled or out of order, and each clock may say any of a few times whenever it is read. That leaves a finite number of schedules, and the lab plays them all, nearest first.

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: The search through every order
  accDescr: Each state is taken out of store and one more move is made on a real replica: a write, a deletion or an arrival. If the new state is known, it is dropped. If not, two properties are checked. A sound state is stored for the next ring. A wrong one ends the search after its ring, and its schedule is played forwards on live replicas.
  take["Take a state<br/>from the last ring"]:::soft
  move["Make one move<br/>on a real replica"]:::accent
  known{"Seen<br/>before?"}:::soft
  check["Check both<br/>properties"]:::violet
  store["Pack it into<br/>16 bytes"]:::soft
  play["Play its schedule<br/>on live replicas"]:::ink
  take --> move --> known
  known -->|"yes"| take
  known -->|"no"| check
  check -->|"sound"| store --> take
  check -->|"wrong"| play
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef soft fill:#5b5c63,stroke:#8b8c93,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
```

- **The moves.** A replica writes, deletes or receives, and its clock says one of up to three times as it does. Loss and delay need no moves of their own, since a schedule that goes on without a message is also in the list. A write can come back to its author, as it does when a whole state is sent.
- **The properties.** With $`K_r`$ the writes that replica $`r`$ has had, $`s_r`$ the write it shows and $`x \to y`$ if the author of $`y`$ had seen $`x`$, every state has to satisfy

<div align="center">

$`\displaystyle \begin{aligned} K_q = K_r &\Rightarrow s_q = s_r\\[4pt] \nexists\, y \in K_r &:\ s_r \to y \end{aligned}`$

</div>

- **Real code.** [`check.ts`](../../src/lib/engine/crdt/check.ts) has no model of the replica. It gives the state to the class that the lab runs, [`replica.ts`](../../src/lib/engine/crdt/replica.ts), lets it make the move and takes the state back, as CMC[^cmc] did for network protocols in C.
- **The shortest failure.** The search goes ring by ring, one move further each time, so a failure that it meets is among the shortest there are. This is how TLC[^tlc] finds short counterexamples for TLA+.
- **Forwards.** The schedule is then played on replicas that live from its first move to its last, which the search never does. **Played live** in Telemetry says whether both came to the same end.

Three rules make the replicas agree. Each has a switch, and without it the search needs less than a tenth of a second to find out what the rule was for. These are the first failures for three writes on two replicas:

| Without                    | Moves | Wrong states | What happens                                                                                                 |
| -------------------------- | ----: | -----------: | ------------------------------------------------------------------------------------------------------------ |
| Clocks learn from messages |     3 |    18 of 402 | A writes 1 with a fast clock. B gets it and writes 2 with a slow one, and still shows 1: its answer is lost. |
| Names settle a tie         |     4 |  28 of 2,672 | A and B write at the same time and swap messages. Each keeps its own write, for good.                        |
| Deleting leaves a mark     |     4 |  78 of 2,688 | A writes 1 and deletes it. The write comes back from B, and nothing says that it was deleted.                |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../media/sense-broken-dark.webp">
  <img src="../media/sense-broken-light.webp" width="100%" alt="Every order without the rule that names settle a tie. The tree has 3,225 states, and 28 of the 2,672 in its last ring are marked as wrong. The schedule reads: A writes 1 / B writes 2 / A gets 2 / B gets 1 / and A then shows 1 where B shows 2, though both have had the same writes.">
</picture>

That no state is looked at twice is what makes this possible. **Without memory** in Telemetry says how many moves it would take to try every schedule by itself:

| Replicas, writes, times, arrivals | States | Moves tried | Without memory | Fewer |
| --- | ---: | ---: | ---: | ---: |
| 3, 2, 2, 1 | 15,445 | 59,004 | 3,205,566 | 54 times |
| 2, 3, 2, 1 | 28,453 | 85,264 | 5,166,948 | 61 times |
| 2, 3, 3, 1, the first question | 130,169 | 548,640 | 165,399,432 | 301 times |

The first two were also walked schedule by schedule, and the last was counted.

In the picture every dot is a state, and each ring is one move further from the start. A dot is one byte on the GPU: [`tree.ts`](../../src/lib/engine/crdt/tree.ts) works out its place from its number alone, in the vertex shader for the picture and in TypeScript for the pointer.

## Cost

A merge costs one stamp comparison per key in the delta. A local write sends a one-entry delta, so it costs one comparison on each receiving replica. Anti-entropy resends the full state, at most 16 × 16 = 256 entries. A merge returns only the keys whose visible value changed, so the lab flashes exactly those cells. On an Apple M4, Every order takes 0.9 s for its first question, 130,169 states and 548,640 moves, and 3.6 s to reach its bound of a million states. It runs in a worker, and frames stay at a median of 16.7 ms while it does.

## Tests

[`crdt.test.ts`](../../src/lib/engine/crdt/crdt.test.ts) has 43 cases. The clock stays monotonic when wall time stands still or runs backwards. String order equals stamp order. For each of 25 seeds, 60 conflicting deltas replayed in eight shuffled orders, with random duplicates, reach the same state. Merge is commutative, associative and idempotent. Deletion converges. Three replicas converge after 35% loss, 20% duplication and a partition, once anti-entropy runs. In the browser, the replicas must diverge under a partition and converge when healed ([`labs.test.ts`](../../tests/labs.test.ts)), by hand and from the keyboard: on a copy the arrows move, Space paints and 1 to 4 choose the ink.

The search has checks of its own in [`check.test.ts`](../../src/lib/engine/crdt/check.test.ts). A second model that remembers nothing, and tries every schedule in full on live replicas, must come to the same depth and the same failure with each rule in place and with each one gone. States packed into 16 bytes must be as many as states written out as text, and the largest one must come out as it went in. [`orders.test.ts`](../../tests/orders.test.ts) switches off each rule in the browser, reads the schedule, and does without the worker, the GPU and a wide screen. [`order-proof.mjs`](../tools/order-proof.mjs) prints the figures above.

## Limits

The last writer wins, so one of two concurrent writes to a cell is lost. Where two people paint the same thing at once, it comes out in both inks, which neither of them meant. A deleted cell stays in the map as a tombstone, and nothing collects it. Every order proves what it says only within its bounds: one cell, at most three replicas, four writes and three times of day, and a million states. Where there are more, the lab says how far it got: with three replicas, four writes and doubled messages, that is every schedule of up to five moves. Losing one of two concurrent writes counts as sound, because that is what last-writer-wins means.

[← README](../../README.md#-deep-dives)

[^shapiro]: M. Shapiro, N. Preguiça, C. Baquero and M. Zawirski, "Conflict-free Replicated Data Types," _SSS_, 2011. Cited in [`lww.ts`](../../src/lib/engine/crdt/lww.ts).

[^kulkarni]: S. Kulkarni, M. Demirbas, D. Madappa, B. Avva and M. Leone, "Logical Physical Clocks," _OPODIS_, 2014. Cited in [`hlc.ts`](../../src/lib/engine/crdt/hlc.ts).

[^cmc]: M. Musuvathi, D. Y. W. Park, A. Chou, D. R. Engler and D. L. Dill, "CMC: A Pragmatic Approach to Model Checking Real Code," _OSDI_, 2002.

[^tlc]: Y. Yu, P. Manolios and L. Lamport, "Model Checking TLA+ Specifications," _CHARME_, 1999.
