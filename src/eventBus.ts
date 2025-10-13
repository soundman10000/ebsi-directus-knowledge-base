import mittImport from 'mitt';
import type { Emitter } from 'mitt';

type MittFn = <Events extends Record<string | symbol, unknown>>() => Emitter<Events>;
const mittFn: MittFn = ((mittImport as any).default ? (mittImport as any).default : mittImport) as MittFn;

export type AppEvents = {
  'audience-changed': string[];
};

export const eventBus = mittFn<AppEvents>();