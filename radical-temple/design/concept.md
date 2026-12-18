# Radical Temple — concepts

Kickoff: a Mandarin beginner (about 5 points on Duolingo) plays alone on a laptop, about 10 minutes a run.
The object is the simplified character built from a meaning part (氵 water, 木 tree, 亻 person, 口 mouth, 女 woman, 讠 speech, 日 sun, 土 earth) and a second component.
The judgement: which meaning part and which component make a real character whose meaning fits what the room needs.
Look: carved stone temple lit by lanterns, pixel art after the owner's reference (a black cat alchemist under night-blue foliage).
Musts: pinyin hidden by default with a toggle, English meaning after each build, no timer, rooms replayable, a door chime, a short reading check before and after the run.

Source: Make Me a Hanzi `dictionary.txt` (skishore/makemeahanzi, commit bddc96d), excerpt in `design/sources/makemeahanzi-dictionary-excerpt.txt`. It records each character's decomposition, its semantic part, its phonetic part and a meaning hint. For example 河 is ⿰氵可 with 氵 as the semantic part ("water") and 可 as the phonetic part, while 法 is ⿰氵去 and means "law, rule, method".

## Friction list (what goes wrong for real beginners)

- Insiders: learners call the meaning part a "radical" and expect it to give the whole meaning; teachers say it only gives the category.
- Unwritten rule: in most compound characters the left part hints the meaning and the right part hints the sound (河 hé from 可 kě).
- Objects: radical charts, flashcards, stroke-order sheets, character tiles, seal stamps.
- Numbers judged at a glance: which side holds the meaning, how many strokes, whether two parts are the same (林, 森).
- Funny mistakes: building 法 "law" when you wanted water; writing 妈 "mum" when you meant the question word 吗.
- Serious mistakes: reading the sound part as meaning (thinking 也 "also" makes 池 mean "also-water").
- Two sides: the meaning part pulls toward a category, the sound part is shared across unrelated words (也 sits in 他, 她, 池, 地).
- Rules that surprise outsiders: the same component 青 gives 清 clear water, 请 please and 晴 sunny weather, decided only by the meaning part.

## The obvious design (calibration, must fail)

Show a picture of a river. Four radical buttons sit under it. Click the right radical and the door opens; a glowing hint marks the correct button after one miss. Repeat for twenty pictures.

## Banned obvious concepts

Flashcard door quiz; radical multiple choice; stroke-order tracing; a shop where customers order characters against a queue clock; a memory-match of radical pairs.

---

## Concept A — The Lantern Cat's Seals (recommended)

**Experience target.** Discovery, with Challenge second. The moment a player retells: "I had one 也 tile left and three doors needing it — I made 池 to drain the pond and paid two oil to take the side stair past the sleeping guard instead of making 他."

**Who you are and where.** You are Mo, a black cat lantern-keeper in a sunken mountain temple at night. Your satchel holds carved stone tiles: meaning parts (氵 木 亻 口 女 讠 日 土) and components (也 青 主 马 可 乞 子 木 门).

**Dynamics.** Planning ahead under scarcity: the corridor map shows the next three sealed doors, and each component tile is spent when a seal takes it, so the move that looks best now is sometimes wrong later. Discovery: a seal accepts any real character whose meaning fits its need, so a player learns that the meaning part decides the category while the same component serves many words.

**Mechanics.**
- Each door seal shows a need drawn in the world, never a word: a flooded hall needs a water word, a dark grove needs a tree word, a sleeping guard needs a person word, a silent bell-mouth needs a mouth word.
- Slot one meaning part and one component into the seal. The seal checks the pair against the character table. The door opens only if the pair is a real character and the whole character's meaning fits the need (not just its meaning part): the character lights up, the door grinds open and the English meaning appears.
- One component, several doors: 也 makes 池 pool (water), 他 he (person), 她 she (woman) and 地 ground (earth); 青 makes 清 clear (water), 请 please (speech) and 晴 sunny (sun). Spending 也 on 池 now leaves no 也 for the guard's door two rooms ahead.
- A side alcove refills one component per room if you light its lantern, which costs one lantern oil. Oil also pays for a second try at a seal.
- Trap characters exist in the table: 法 is ⿰氵去 and means "law", so slotting 氵 + 去 into a flooded seal builds a real character that does not fit; the seal carves 法 "law" in stone, water keeps rising and one oil burns.
- Real 氵 characters that are not water words also fail a water seal: 注 "concentrate", 活 "live" and 法 "law" are carved but do not drain the hall.
- Some doors have a side stair: the player can skip that seal by paying two lantern oil, keeping the tiles for a later door.
- Win a room by opening its last door; the run is 5 rooms and about 24 seals.

**What the player sees first.** Mo stands in a lantern-lit hall, water lapping at the steps, a round stone seal glowing on the far door with a carved wave. The satchel bar at the bottom holds six tiles: 氵 木 亻 也 可 青.

**The decision on the first seal.** Two moves both open the flooded door: 氵 + 可 builds 河 river and keeps 也 for later; 氵 + 也 builds 池 pool and keeps 可. The next corridor shows a sleeping guard and a sunny courtyard, so the player weighs which component the later doors will need.

**Choice line A.** Slot 氵 + 可 to build 河 hé river; the water drains down a new channel and the 也 tile stays in the satchel.
**Choice line B.** Slot 氵 + 也 to build 池 chí pool; the water settles into a pond and the 可 tile stays in the satchel.
**Payoff.** Two rooms later the guard's seal takes 亻 + 也 to build 他 tā "he", the guard wakes and bows, and the player who kept 也 walks straight through.

**Feedback and first minute.** The first move is obvious at its object: the glowing seal and the tiles in the satchel. Every slot answers in the world within half a second: stone grinds, the character fills with lantern light, water drains or a tree sprouts. A wrong fit shows its cause on the seal: the carved character and its real meaning, for example 法 "law", with the water still rising.

**Fun to watch.** A watcher can see the next three doors on the corridor map and shout "don't spend the 也!" The clip moment is the last door of a room: the seal spins, the character blazes gold, Mo's lantern flares and the whole hall lights up.

**Replay.** Each run deals a different tile satchel and door order from the seeded table, so a player tries a new route: hoard shared components like 也 and 青, or spend oil on alcoves and build fast.

---

## Concept B — The Living Word Spells

**Experience target.** Fantasy with Discovery. The moment a player retells: "I wrote 林 and a grove burst out of the floor, so I climbed it to the window and saved my only 也 for the flooded crypt below."

**Who you are and where.** You are Lin, a young temple scribe with a talking ink-stone companion, Old Yan, crossing a ruined lantern temple whose written words come alive.

**Dynamics.** Planning ahead with scarce, shared components: every spell spends its component tile, the same component (也, 青, 主, 马, 木) belongs to words in several categories, and the next room is visible through an open archway, so a word spent now has a cost you can see coming. On a recording you would see the player hover a tile, glance at the next room, and put it back.

**Mechanics.**
- Obstacles sit in the room: a chasm, a flood, a stone mouth sealing a gate, a sleeping guardian, a dark stair.
- Build a character from a meaning part and a component; its whole meaning appears in the world. 桥 makes a bridge, 林 grows a grove, 池 sinks a flood into a pool, 叫 makes the stone mouth shout the gate open, 他 wakes the guardian with "he", 晴 clears the sky over a dark stair.
- Component tiles are scarce and spent: 也 can become 池 (flood), 他 (guardian) or 地 (solid ground over a chasm); 青 can become 清 (clear murky water), 请 (ask the guardian politely) or 晴 (sun on the stair). Each room deals only enough tiles for one of its two routes.
- Ink is tight: each spell costs one ink, a wrong word costs two, and 休 (亻 + 木) lets Lin rest to regain one ink at the price of the 木 tile.
- A word whose meaning part looks right but whose meaning is wrong makes the wrong thing appear: 法 "law" raises a stone law tablet, which blocks the path until a 口 spell shouts it away.

**First move and screenshot.** Lin stands at the edge of a chasm; the far ledge holds a lantern and a window glows above. The tile ring around the brush holds 木 木 亻 氵 也 乔. The first move is at the brush: drag a meaning part and a component onto the scroll at Lin's feet.

**Choice line A.** Build 桥 qiáo bridge across the chasm; the bridge spans the gap but uses the 木 tile the grove needs.
**Choice line B.** Build 林 lín grove under the window; the trees lift the scribe to the ledge and the chasm stays open.
**Payoff.** The window route reaches the bell room with ink to spare, where 叫 opens the gate in one build.

**Feedback.** Every build appears in the room within half a second, with its English meaning carved underneath; a wrong meaning appears as the wrong object, and Old Yan groans or cheers.

**Fun to watch.** A watcher can see the next room through the archway and shout "keep the 也 for the crypt!" The clip moment is a wrong word producing a comic object, like a stone law tablet sliding into the flood while Old Yan sighs. The payoff shot: the last spell of a room, the whole word blooming into the world and the archway's lanterns lighting one by one.

**Replay.** Rooms have two routes that need different tiles, the tile deal is seeded per run, and the run score is ink left, so a second run tries the other route.

---

## Concept C — The Broken Rubbings

**Experience target.** Discovery: "The rubbing showed someone drinking by a river; the left half was missing, so I knew it was 口 and the word was 喝."

**Who you are and where.** A rubbings collector in the temple archive restoring damaged stone tablets.

**Dynamics.** Deduction from partial evidence: each tablet shows a scene and one surviving half of a character.

**Mechanics.**
- A tablet shows a carved scene and one surviving component; the player chooses the missing meaning part from a tray.
- Some components fit several meaning parts (也 with 氵, 亻, 女, 土), and the scene decides which.
- A wrong part restores the tablet to the wrong word and the scene redraws to match: 地 ground makes the river scene turn to earth.
- Each restored tablet adds to an archive wall grouped by meaning part.

**First screenshot.** A cracked stone tablet under a lantern with a carved river and a person, the right half 也 intact, five meaning tiles below.

**Choice line A.** Choose 氵 to restore 池 pool; the river scene fills into a still pond.
**Choice line B.** Choose 亻 to restore 他 he; a figure steps forward in the carving and the pond stays dry.
**Payoff.** The archive wall fills by meaning part, so the player sees every 氵 word side by side.

**Feedback.** The scene redraws to the restored word.

**Fun to watch.** A watcher can guess from the scene.

**Replay.** New tablets each run.

---

## Vetoes

- Swap test: replacing the character table with arbitrary symbol pairs would break Concept A's routing, because shared components (也, 青, 主, 马) belong to real words in several categories; Concept B and C survive the swap less well.
- No-lesson test: Concept A and B teach the meaning parts through what the seals and spells do; no paragraph explains radicals.
- The calibration design is vetoed: one right button per picture and a hint that marks it.
