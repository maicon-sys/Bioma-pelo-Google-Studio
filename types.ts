export enum Biome {
  Amazonia = "Amazônia",
  Caatinga = "Caatinga",
  Cerrado = "Cerrado",
  MataAtlantica = "Mata Atlântica",
  Pampa = "Pampa",
  Pantanal = "Pantanal",
}

export enum CardType {
  Animal = "Animal",
  Fauna = "Fauna",
  Sorte = "Sorte",
  Azar = "Azar",
}

export enum SpecialEffect {
  SortePiedade = "Sorte-Piedade",
  SorteDevolve = "Sorte-Devolve",
  SortePuloMaisUm = "Sorte-Pulo+1",
  SorteMaisDois = "Sorte-+2",
  AzarDevolve = "Azar-Devolve",
  AzarPulo = "Azar-Pulo",
  AzarPiedade = "Azar-Piedade",
}

export interface Card {
  id: number;
  name: string;
  biome: Biome | null;
  type: CardType;
  effect: SpecialEffect | null;
  isTrap?: boolean;
}

export interface Player {
  id: string;
  name: string;
  isHuman: boolean;
  biome: Biome;
  hand: Card[];
  biomeZone: Card[];
  effects: {
    skipTurn: boolean;
    devolveAzarPending: boolean;
    piedadeAzarPending: boolean;
    puloMaisUmOwedTo: string | null; // Player ID of who is owed a card
  };
}

export interface GameState {
  players: Player[];
  deck: Card[];
  discardPile: Card[];
  currentPlayerIndex: number;
  turn: number;
  gameStarted: boolean;
  winner: Player | null;
  log: string;
}
