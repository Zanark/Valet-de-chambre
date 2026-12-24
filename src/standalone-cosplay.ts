import raimon from './raimon-style.json' with { type: 'json' };
import naruto from './naruto-style.json' with { type: 'json' };
import kakashi from './kakashi-style.json' with { type: 'json' };
import yuji from './yuji-style.json' with { type: 'json' };
import spiderManStitched from './spider-man-stitched-style.json' with { type: 'json' };
import ben10AlienForce from './ben-10-alien-force-style.json' with { type: 'json' };

export const standaloneCosplayLooks = [raimon, naruto, kakashi, yuji, spiderManStitched, ben10AlienForce];
export const standaloneCostumeLooks = standaloneCosplayLooks.filter(look => !('styleId' in look));
export function standaloneHems(look: typeof standaloneCosplayLooks[number]): ('tucked' | 'untucked')[] {
  return 'hems' in look ? look.hems as ('tucked' | 'untucked')[] : ['untucked'];
}
export function standaloneStoredHems(look: typeof standaloneCosplayLooks[number]): ('tucked' | 'untucked')[] {
  return [...standaloneHems(look), ...('retiredHems' in look ? look.retiredHems as ('tucked' | 'untucked')[] : [])];
}
export const standaloneCosplayFor = (garmentId: unknown) =>
  standaloneCosplayLooks.find(look => look.garmentId === garmentId);
