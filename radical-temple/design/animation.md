# Animation plan — The Lantern Cat's Seals

## Feedback for the first playable

| Scene | Target | Visible before | Visible after | Reduced equivalent |
| --- | --- | --- | --- | --- |
| decision | Flooded hall door seal | Seal dark with a carved wave, two empty slots, water at the second step | Tiles 氵 + 也 drop into the slots, 池 lights gold, the seal turns and the water settles into a pond below the door sill | Seal shown lit with 池 and its meaning, water drawn at the pond line, door open |
| mistake | Same seal with a non-water 氵 character | Seal dark, water at the second step, 氵 and 去 in the satchel | 法 is carved and glows ember pink with "law", the seal shudders and stays shut, the water rises one step and one lantern-oil drop empties | Seal shows 法 "law" with a cracked mark, water drawn one step higher, oil meter one lower |
| ending | Last door of the run and Mo's lantern | Last seal dark, lantern oil low, one door left on the corridor map | Win: the seal spins, the character blazes gold and every lantern in the hall lights. Loss: the lantern gutters out and the hall goes dark with the door still sealed | Hold the lit hall with the open door on a win, or the dark hall with the sealed door on a loss |

## State and transition chart

| State | Enters on | Leaves on |
| --- | --- | --- |
| idle | room start, after a resolve | tile picked |
| tile-held | tile picked from the satchel | tile dropped in a slot, or returned |
| seal-full | both slots filled | resolve |
| resolve-open | real character whose meaning fits the need | door open, next door |
| resolve-reject | not a real character, or meaning does not fit | water rises, back to idle |
| room-clear | last door of a room opens | next room |
| run-end | last room cleared (win) or lantern oil reaches zero (loss) | retry |

## Timing (ms at 60 fps)

| Beat | Acknowledge | Contact | Result | Recover |
| --- | --- | --- | --- | --- |
| tile drop | 0-60 slot glows | 120 stone clack | 120-240 character carves | 300 |
| door opens | 240 seal turns | 480 grind and chime | 480-900 door slides, water settles | 900 |
| rejection | 240 seal shudders | 360 dull thud | 360-700 water rises a step, oil drop fades | 700 |
