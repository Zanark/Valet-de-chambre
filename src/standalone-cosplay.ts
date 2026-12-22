import raimon from './raimon-style.json' with { type: 'json' };
import naruto from './naruto-style.json' with { type: 'json' };

export const standaloneCosplayLooks = [raimon, naruto];
export const standaloneCosplayFor = (garmentId: unknown) =>
  standaloneCosplayLooks.find(look => look.garmentId === garmentId);
