// Build a fitting character for the current need, preferring one that keeps later doors solvable.
const CHARS = {"河":["氵","可"],"湖":["氵","胡"],"海":["氵","每"],"江":["氵","工"],"池":["氵","也"],"洗":["氵","先"],"清":["氵","青"],"汤":["氵","昜"],"酒":["氵","酉"],"林":["木","木"],"树":["木","对"],"桥":["木","乔"],"椅":["木","奇"],"休":["亻","木"],"你":["亻","尔"],"他":["亻","也"],"住":["亻","主"],"吃":["口","乞"],"喝":["口","曷"],"叫":["口","丩"],"唱":["口","昌"],"她":["女","也"],"妈":["女","马"],"请":["讠","青"],"晴":["日","青"]};
const NEEDS = {flood:["河","湖","海","江","池"],wash:["洗","清"],hungry:["汤","酒","吃","喝"],guard:["你","他","她"],grove:["林","树"],gap:["桥"],rest:["休","椅"],bell:["叫","唱"],shrine:["妈","她"],sun:["晴"],ask:["请"],house:["住"]};
function solvable(needs, satchel, rads) {
  if (!needs.length) return true;
  const [n, ...rest] = needs;
  return NEEDS[n].some((ch) => { const [r, c] = CHARS[ch]; const i = satchel.indexOf(c); if (i < 0 || !rads.includes(r)) return false; const s = satchel.slice(); s.splice(i, 1); return solvable(rest, s, rads); });
}
export function act({ observation: o, legal }) {
  const ids = new Set(legal.map((a) => a.id));
  let pick = null;
  for (const ch of NEEDS[o.need] ?? []) {
    const [r, c] = CHARS[ch]; const i = o.satchel.indexOf(c);
    if (i < 0 || !o.radicals.includes(r)) continue;
    const s = o.satchel.slice(); s.splice(i, 1);
    if (solvable(o.upcoming, s, o.radicals)) { pick = [r, c]; break; }
    pick ??= [r, c];
  }
  if (!pick) return ids.has('alcove') ? 'alcove' : ids.has('stair') ? 'stair' : legal[0].id;
  if (o.slot.rad && o.slot.rad !== pick[0]) return ids.has('clear') ? 'clear' : `rad-${pick[0]}`;
  if (!o.slot.rad) return `rad-${pick[0]}`;
  return `comp-${pick[1]}`;
}
