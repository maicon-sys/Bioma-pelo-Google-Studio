import { Biome, CardType, SpecialEffect, Card } from './types';

export const ANIMALS_BY_BIOME: Record<Biome, string[]> = {
  [Biome.Amazonia]: ["Onça-pintada", "Arara-azul", "Boto-cor-de-rosa", "Preguiça", "Tucano", "Jacaré", "Macaco-aranha", "Anaconda"],
  [Biome.MataAtlantica]: ["Mico-leão-dourado", "Papagaio", "Jaguatirica", "Sagui", "Tatu", "Anta", "Tamanduá", "Bugio"],
  [Biome.Cerrado]: ["Lobo-guará", "Tamanduá-bandeira", "Seriema", "Tatu-canastra", "Ema", "Veado-campeiro", "Cachorro-do-mato", "Capivara"],
  [Biome.Caatinga]: ["Tatu-bola", "Asa-branca", "Preá", "Cachorro-do-mato", "Jiboia", "Sagui-de-tufos", "Veado-catingueiro", "Mocó"],
  [Biome.Pantanal]: ["Tuiuiú", "Jacaré-do-pantanal", "Onça-pintada", "Ariranha", "Capivara", "Sucuri", "Garça", "Piranha"],
  [Biome.Pampa]: ["Graxaim", "Tamanduá", "Veado-campeiro", "Gato-do-pampa", "Capivara", "Quero-quero", "Perdiz", "Ratão-do-banhado"],
};

export const SORTE_CARD_DEFINITIONS: Readonly<Omit<Card, 'id'>>[] = [
  { name: "Piedade", biome: null, type: CardType.Sorte, effect: SpecialEffect.SortePiedade },
  { name: "Devolve", biome: null, type: CardType.Sorte, effect: SpecialEffect.SorteDevolve },
  { name: "Pulo +1", biome: null, type: CardType.Sorte, effect: SpecialEffect.SortePuloMaisUm },
  { name: "+2", biome: null, type: CardType.Sorte, effect: SpecialEffect.SorteMaisDois },
];

export const AZAR_CARD_DEFINITIONS: Readonly<Omit<Card, 'id'>>[] = [
  { name: "Devolve", biome: null, type: CardType.Azar, effect: SpecialEffect.AzarDevolve },
  { name: "Pulo", biome: null, type: CardType.Azar, effect: SpecialEffect.AzarPulo },
  { name: "Piedade", biome: null, type: CardType.Azar, effect: SpecialEffect.AzarPiedade },
];

export const FAUNA_CARD_DEFINITION: Readonly<Omit<Card, 'id'>> = { name: "Fauna", biome: null, type: CardType.Fauna, effect: null };

export const BIOMAS: Biome[] = [
  Biome.Amazonia,
  Biome.MataAtlantica,
  Biome.Cerrado,
  Biome.Caatinga,
  Biome.Pantanal,
  Biome.Pampa,
];