export type PremiumRequest = { requestId: string; revision: number } & (
  | { kind: 'crate'; rank: number }
  | { kind: 'upgrade'; key: string }
  | { kind: 'soundtrack'; track: string }
  | { kind: 'boatSkin'; skin: string }
);
export interface AquariumItem {
  instanceId: string;
  speciesId?: string;
  species?: { id?: string; name?: string };
  name?: string;
  type: string;
  [key: string]: unknown;
}
export interface AquariumSnapshot {
  tipCount?: number;
  aquarium?: { isUnlocked?: boolean; tier?: number; maxCapacity?: number; theme?: string; slottedItemIds?: string[]; decor?: Record<string, string>; sanctuary?: SanctuaryDisplayInput };
  upgrades?: { personalAquarium?: number };
  inventory?: AquariumItem[];
}
export interface SanctuaryDisplayInput {
  musicId?: string;
  anchors?: Record<string,{x:number;y:number}>;
  comfort?: Record<string,string>;
  version: number; tier: number; backgroundId: string;
  offspring: AquariumItem[];
  placements: Array<{id:string;catalogId:string;x:number;y:number;scale:number;flip:boolean;layer:number}>;
  fish: Record<string,{nickname?:string;bornAt?:number;growthBonus?:number;growthDelay?:number;generation?:number;mutation?:string;hunger?:number;happiness?:number;parents?:Array<{name:string}>}>;
  nests: Array<{id:string;speciesId:string;hatchesAt:number}>;
  stats: {visitors?:number;likes?:number;tips?:number};
}
