type HemRecipe = { hems?: readonly string[] };

export function cosplayHems(look: HemRecipe): ('untucked' | 'tucked')[] {
  return look.hems?.includes('tucked') ? ['untucked', 'tucked'] : ['untucked'];
}
