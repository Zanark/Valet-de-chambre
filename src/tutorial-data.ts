import navigation from './navigation.json' with { type: 'json' };

export type TutorialStep = {
  id: string;
  title: string;
  guide: string;
  view: keyof typeof navigation.main;
  panel?: string;
  tool?: string;
  target: string;
};

export const tutorialSteps: TutorialStep[] = [
  { id: 'welcome', title: 'Welcome to your wardrobe', guide: navigation.main.studio.guide, view: 'studio', panel: 'wardrobe', target: '.panel-tabs' },
  ...Object.entries(navigation.panels).map(([panel, content]) => ({
    id: `panel-${panel}`, title: content.label, guide: content.guide, view: 'studio' as const, panel,
    target: ({ wardrobe: '#wardrobe', combinations: '#combination-pages', preview: '#look-scene', compare: '#outfit-compare', boards: '#outfit-boards' } as Record<string, string>)[panel] ?? `[data-panel="${panel}"]`,
  })),
  ...navigation.details.filter(step => step.id === 'selection' || step.id === 'ratings').map(step => ({ ...step, view: 'studio' as const })),
  ...(['random', 'saved', 'tools'] as const).map(view => ({
    id: `view-${view}`, title: navigation.main[view].label, guide: navigation.main[view].guide, view,
    target: `.tabs [data-nav="${view}"]`,
  })),
  ...Object.entries(navigation.tools).map(([tool, content]) => ({
    id: `tool-${tool}`, title: content.label, guide: content.guide, view: 'tools' as const, tool,
    target: `#tool-${tool}`,
  })),
  ...navigation.details.filter(step => step.id !== 'selection' && step.id !== 'ratings').map(step => ({ ...step, view: 'studio' as const })),
];
