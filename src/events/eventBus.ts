import mitt from 'mitt';

export type AppEvents = {
  'audience-changed': string[];
};

// @ts-ignore
export const eventBus = mitt<AppEvents>();
