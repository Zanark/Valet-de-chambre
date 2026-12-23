import raimon from './raimon-style.json' with { type: 'json' };
import naruto from './naruto-style.json' with { type: 'json' };
import kakashi from './kakashi-style.json' with { type: 'json' };
import yuji from './yuji-style.json' with { type: 'json' };
import spiderManStitched from './spider-man-stitched-style.json' with { type: 'json' };
import ben10AlienForce from './ben-10-alien-force-style.json' with { type: 'json' };

export const standaloneCosplayLooks = [raimon, naruto, kakashi, yuji, spiderManStitched, ben10AlienForce];
export const standaloneCosplayFor = (garmentId: unknown) =>
  standaloneCosplayLooks.find(look => look.garmentId === garmentId);
