
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card } from './components/Card';
import { Biome, Card as CardData, Player, GameState, CardType, SpecialEffect } from './types';
import { ANIMALS_BY_BIOME, BIOMAS, SORTE_CARD_DEFINITIONS, AZAR_CARD_DEFINITIONS, FAUNA_CARD_DEFINITION } from './constants';
import { CardsIcon, LeafIcon, ReloadIcon } from './components/Icons';

// --- TYPES ---
type Screen = 'mode-select' | 'local-setup' | 'game';
type GameConfig = { playerCount: number; humanBiome: Biome };
type ActionType = 'draw' | 'steal' | 'play';
type ActionState =
  | { type: 'IDLE' }
  | { type: 'CARD_SELECTED'; cardId: number }
  | { type: 'SELECTING_STEAL_TARGET' }
  | { type: 'STEALING_FROM_PLAYER'; targetId: string }
  | { type: 'SELECTING_PULOMAISUM_TARGET' }
  | { type: 'PLUS_TWO_SELECT'; actions: ActionType[] }
  | { type: 'PLUS_TWO_ACTION'; actions: ActionType[]; originalCardId: number };

// --- HELPER FUNCTIONS ---
const shuffle = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  let currentIndex = newArray.length, randomIndex;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [newArray[currentIndex], newArray[randomIndex]] = [newArray[randomIndex], newArray[currentIndex]];
  }
  return newArray;
};


// --- UI COMPONENTS ---
const ModeSelectScreen: React.FC<{ onLocalGame: () => void; onMultiplayerGame: () => void; }> = ({ onLocalGame, onMultiplayerGame }) => (
    <div className="flex flex-col items-center justify-center min-h-screen bg-cover bg-center p-4" style={{backgroundImage: "linear-gradient(to bottom, rgba(20, 83, 45, 0.8), rgba(16, 185, 129, 0.6)), url('https://source.unsplash.com/random/1600x900/?brazilian-forest')"}}>
        <div className="text-center text-white bg-black/50 p-10 rounded-xl shadow-2xl backdrop-blur-sm">
            <h1 className="text-6xl font-bold mb-2 flex items-center justify-center gap-4"><LeafIcon className="w-14 h-14" /> BIOMA</h1>
            <p className="text-2xl mb-12">Resgate os animais da fauna brasileira</p>
            <div className="space-y-4">
                <button onClick={onLocalGame} className="w-full text-xl font-bold bg-green-600 hover:bg-green-700 text-white py-4 px-8 rounded-lg shadow-lg transition-transform transform hover:scale-105">
                    🤖 Jogar contra IA
                </button>
                <button onClick={onMultiplayerGame} className="w-full text-xl font-bold bg-blue-600 hover:bg-blue-700 text-white py-4 px-8 rounded-lg shadow-lg transition-transform transform hover:scale-105 disabled:bg-gray-500 disabled:cursor-not-allowed" disabled>
                    🌐 Multiplayer Online (em breve)
                </button>
            </div>
        </div>
    </div>
);

const LocalSetupScreen: React.FC<{ onStartGame: (config: GameConfig) => void; onBack: () => void; }> = ({ onStartGame, onBack }) => {
    const [playerCount, setPlayerCount] = useState(2);
    const [humanBiome, setHumanBiome] = useState<Biome>(BIOMAS[0]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onStartGame({ playerCount, humanBiome });
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-green-100">
            <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border-4 border-green-200 relative">
                <button onClick={onBack} className="absolute top-4 left-4 text-gray-500 hover:text-gray-800">&larr; Voltar</button>
                <h2 className="text-3xl font-bold text-green-800 text-center mb-6">Configuração Local</h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="playerCount" className="block text-lg font-semibold text-gray-700 mb-2">Número de Jogadores</label>
                        <select
                            id="playerCount"
                            value={playerCount}
                            onChange={(e) => setPlayerCount(Number(e.target.value))}
                            className="w-full p-3 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white"
                        >
                            <option value={2}>2 Jogadores</option>
                            <option value={3}>3 Jogadores</option>
                            <option value={4}>4 Jogadores</option>
                        </select>
                    </div>
                     <div>
                        <label htmlFor="humanBiome" className="block text-lg font-semibold text-gray-700 mb-2">Seu Bioma</label>
                        <select
                            id="humanBiome"
                            value={humanBiome}
                            onChange={(e) => setHumanBiome(e.target.value as Biome)}
                            className="w-full p-3 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white"
                        >
                            {BIOMAS.map(biome => (
                                <option key={biome} value={biome}>{biome}</option>
                            ))}
                        </select>
                    </div>
                    <button type="submit" className="w-full text-xl font-bold bg-green-600 hover:bg-green-700 text-white py-4 px-8 rounded-lg shadow-lg transition-transform transform hover:scale-105">
                        Iniciar Jogo
                    </button>
                </form>
            </div>
        </div>
    );
};

// Main Game Component
const GameScreen: React.FC<{ gameConfig: GameConfig; onExit: () => void }> = ({ gameConfig, onExit }) => {
    const [gameState, setGameState] = useState<GameState | null>(null);
    const [actionState, setActionState] = useState<ActionState>({ type: 'IDLE' });
    const [activeEffect, setActiveEffect] = useState<'sorte' | 'azar' | null>(null);
    const [turnTimer, setTurnTimer] = useState(30);

    const getSpecialCards = useCallback((playerCount: number): Omit<CardData, 'id'>[] => {
        let sorteCount = playerCount <= 2 ? 1 : playerCount <= 4 ? 2 : 3;
        let azarCount = playerCount <= 2 ? 1 : playerCount <= 5 ? 2 : 3;
        
        const specialCards: Omit<CardData, 'id'>[] = [];
        for (let i = 0; i < 4; i++) specialCards.push(FAUNA_CARD_DEFINITION);
        for (let i = 0; i < sorteCount; i++) specialCards.push(...SORTE_CARD_DEFINITIONS);
        for (let i = 0; i < azarCount; i++) specialCards.push(...AZAR_CARD_DEFINITIONS);

        return specialCards;
    }, []);

    const buildDeck = useCallback((biomes: Biome[], playerCount: number): CardData[] => {
        let deck: CardData[] = [];
        let idCounter = 0;
        biomes.forEach(biome => {
            ANIMALS_BY_BIOME[biome].forEach(animalName => {
                deck.push({ id: idCounter++, name: animalName, biome, type: CardType.Animal, effect: null });
            });
        });
        
        getSpecialCards(playerCount).forEach(card => {
            deck.push({ id: idCounter++, ...card });
        });
        return shuffle(deck);
    }, [getSpecialCards]);
    
    const setupGame = useCallback(() => {
        const { playerCount, humanBiome } = gameConfig;
        
        const availableBiomes = shuffle([...BIOMAS]);
        const humanBiomeIndex = availableBiomes.indexOf(humanBiome);
        if (humanBiomeIndex > -1) {
            availableBiomes.splice(humanBiomeIndex, 1);
        }

        const initialEffects = { skipTurn: false, devolveAzarPending: false, piedadeAzarPending: false, puloMaisUmOwedTo: null };
        const players: Player[] = [{ id: 'human', name: 'Você', isHuman: true, biome: humanBiome, hand: [], biomeZone: [], effects: {...initialEffects} }];
        const aiNames = ['IA Alpha', 'IA Beta', 'IA Gamma'];
        for (let i = 0; i < playerCount - 1; i++) {
            players.push({ id: `ai${i+1}`, name: aiNames[i % aiNames.length], isHuman: false, biome: availableBiomes.pop()!, hand: [], biomeZone: [], effects: {...initialEffects} });
        }
        
        const selectedBiomes = players.map(p => p.biome);
        const deck = buildDeck(selectedBiomes, playerCount);

        players.forEach(p => p.hand.push(...deck.splice(0, 3)));

        setGameState({ players, deck, discardPile: [], currentPlayerIndex: 0, turn: 1, gameStarted: true, winner: null, log: "O jogo começou! Boa sorte!" });
        setActionState({ type: 'IDLE' });
        setActiveEffect(null);
    }, [gameConfig, buildDeck]);

    useEffect(() => {
        setupGame();
    }, [setupGame]);
    
    const currentPlayer = useMemo(() => gameState ? gameState.players[gameState.currentPlayerIndex] : null, [gameState]);

    const handleEndTurn = useCallback(() => {
        setGameState(prev => {
            if (!prev || prev.winner) return prev;
            const winner = prev.players.find(p => p.biomeZone.length >= 8);
            if (winner) return { ...prev, winner, log: `${winner.name} venceu o jogo!` };

            const playersCopy = JSON.parse(JSON.stringify(prev.players));
            let nextPlayerIndex = (prev.currentPlayerIndex + 1) % playersCopy.length;
            let nextPlayer = playersCopy[nextPlayerIndex];
            let currentLog = "";
            
            if (nextPlayer.effects.skipTurn) {
                const skippedPlayerName = nextPlayer.name;
                nextPlayer.effects.skipTurn = false;
                nextPlayerIndex = (nextPlayerIndex + 1) % playersCopy.length;
                nextPlayer = playersCopy[nextPlayerIndex];
                currentLog = `${skippedPlayerName} pulou o turno! É a vez de ${nextPlayer.name}.`
            } else {
                 currentLog = `É a vez de ${nextPlayer.name}.`
            }
            
            return { ...prev, players: playersCopy, currentPlayerIndex: nextPlayerIndex, turn: prev.turn + 1, log: currentLog };
        });
        setActionState({ type: 'IDLE' });
        setActiveEffect(null);
        setTurnTimer(30);
    }, []);
    
    useEffect(() => {
        if (gameState && gameState.gameStarted && !gameState.winner) {
            const interval = setInterval(() => {
                setTurnTimer(t => t > 0 ? t - 1 : 0);
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [gameState?.turn, gameState?.gameStarted, gameState?.winner]);
    
    useEffect(() => {
        if (turnTimer === 0 && currentPlayer?.isHuman && actionState.type === 'IDLE') {
            handleAction('draw');
        }
    }, [turnTimer, currentPlayer, actionState]);

    const triggerEffectVisual = (type: 'sorte' | 'azar') => {
        setActiveEffect(type);
        setTimeout(() => setActiveEffect(null), 1500);
    };

    const applyAzarEffect = useCallback((card: CardData, targetPlayerId: string, state: GameState): GameState => {
        const newState = JSON.parse(JSON.stringify(state));
        let { players, deck } = newState;
        const playerToUpdate = players.find((p: Player) => p.id === targetPlayerId);
        if (!playerToUpdate) return state;

        newState.log = `${playerToUpdate.name} ativou uma carta de Azar: ${card.name}!`;
        triggerEffectVisual('azar');
        
        const cardForHand = { ...card, isTrap: true };

        switch (card.effect) {
            case SpecialEffect.AzarPulo:
                playerToUpdate.effects.skipTurn = true;
                newState.log += ` ${playerToUpdate.name} vai pular o próximo turno.`;
                break;

            case SpecialEffect.AzarDevolve:
                if (playerToUpdate.biomeZone.length > 0) {
                    const cardToReturn = playerToUpdate.biomeZone.shift(); // Oldest card
                    deck.unshift(cardToReturn); // Add to the top of the deck
                    newState.log += ` ${playerToUpdate.name} devolveu ${cardToReturn.name} para o baralho.`;
                } else {
                    playerToUpdate.effects.devolveAzarPending = true;
                    newState.log += ` ${playerToUpdate.name} não tem cartas para devolver. O efeito está pendente.`;
                }
                break;

            case SpecialEffect.AzarPiedade:
                const cardsInHandByBiome: { [key in Biome]?: CardData } = {};
                playerToUpdate.hand.forEach((c: CardData) => {
                    if (c.biome && !cardsInHandByBiome[c.biome]) {
                        cardsInHandByBiome[c.biome] = c;
                    }
                });
                const cardsToGive = Object.values(cardsInHandByBiome);

                if (cardsToGive.length > 0) {
                    const opponents = players.filter((p: Player) => p.id !== playerToUpdate.id);
                    cardsToGive.forEach((cardToGive: CardData, index: number) => {
                        const cardIndexInHand = playerToUpdate.hand.findIndex((c: CardData) => c.id === cardToGive.id);
                        if (cardIndexInHand > -1) {
                            const [removedCard] = playerToUpdate.hand.splice(cardIndexInHand, 1);
                            const opponentToReceive = opponents[index % opponents.length];
                            opponentToReceive.hand.push(removedCard);
                            newState.log += `\n${playerToUpdate.name} deu ${removedCard.name} para ${opponentToReceive.name}.`;
                        }
                    });
                } else {
                    playerToUpdate.effects.piedadeAzarPending = true;
                    newState.log += ` ${playerToUpdate.name} não tinha cartas para dar. O efeito está pendente.`;
                }
                break;
        }
        playerToUpdate.hand.push(cardForHand);
        return newState;
    }, []);
    
    const checkPendingEffects = (state: GameState, player: Player, newCard?: CardData): GameState => {
        // This is a placeholder for a more complex system.
        // For now, it just demonstrates where the checks would go.
        return state;
    };

    const handleAction = (type: ActionType, payload?: any) => {
        if (actionState.type !== 'IDLE' && actionState.type !== 'CARD_SELECTED') return;

        setGameState(prev => {
            if (!prev || !currentPlayer || prev.winner) return prev;
            const newState = JSON.parse(JSON.stringify(prev));
            const playerToUpdate = newState.players[newState.currentPlayerIndex];
            let turnShouldEnd = true;

            // FIX: Encapsulate case statements in blocks to prevent variable redeclaration errors (e.g., 'cardIndex').
            switch (type) {
                case 'draw': {
                    if (newState.deck.length === 0) return prev;
                    const drawnCard = newState.deck.shift()!;
                    if (drawnCard.type === CardType.Azar) {
                        return applyAzarEffect(drawnCard, playerToUpdate.id, newState);
                    } else {
                        playerToUpdate.hand.push(drawnCard);
                        newState.log = `${playerToUpdate.name} comprou uma carta.`;
                    }
                    break;
                }
                case 'steal': {
                    const { targetId, cardIndex } = payload;
                    const targetPlayer = newState.players.find((p: Player) => p.id === targetId);
                    if (!targetPlayer || targetPlayer.hand.length < 2 || cardIndex >= targetPlayer.hand.length) return prev;
                    const [stolenCard] = targetPlayer.hand.splice(cardIndex, 1);
                    if (stolenCard.type === CardType.Azar) {
                         return applyAzarEffect(stolenCard, playerToUpdate.id, newState);
                    } else {
                        playerToUpdate.hand.push(stolenCard);
                        newState.log = `${playerToUpdate.name} roubou uma carta de ${targetPlayer.name}.`;
                    }
                    break;
                }
                case 'play': {
                     const { card } = payload;
                     const cardIndex = playerToUpdate.hand.findIndex((c: CardData) => c.id === card.id);
                     if (cardIndex === -1 || card.isTrap) return prev;

                     if (card.type === CardType.Animal || card.type === CardType.Fauna) {
                         const [playedCard] = playerToUpdate.hand.splice(cardIndex, 1);
                         playerToUpdate.biomeZone.push(playedCard);
                         newState.log = `${playerToUpdate.name} jogou ${playedCard.name}.`;
                         if (playerToUpdate.effects.devolveAzarPending) {
                            playerToUpdate.effects.devolveAzarPending = false;
                            const cardToReturn = playerToUpdate.biomeZone.pop();
                            if (cardToReturn) {
                                newState.deck.unshift(cardToReturn);
                                newState.log += `\n...mas a maldição devolveu ${cardToReturn.name} para o baralho!`;
                            }
                         }
                     } else if (card.type === CardType.Sorte) {
                        // Sorte card logic is complex and often doesn't end the turn immediately
                        turnShouldEnd = false;
                        handleSorteCard(card.id);
                     }
                    break;
                }
            }

            if (turnShouldEnd) {
                setTimeout(handleEndTurn, 1000);
            }
            return newState;
        });
         if (type !== 'play') setActionState({ type: 'IDLE' }); // Reset action state unless it's a sorte card
    };

    const handleSorteCard = (cardId: number, targetId?: string) => {
        setGameState(prev => {
            if (!prev || !currentPlayer) return prev;
            const newState = JSON.parse(JSON.stringify(prev));
            const playerToUpdate = newState.players.find((p: Player) => p.id === currentPlayer.id)!;
            
            const cardIndex = playerToUpdate.hand.findIndex((c: CardData) => c.id === cardId);
            if (cardIndex === -1) return prev;
            const [playedCard] = playerToUpdate.hand.splice(cardIndex, 1);
            
            newState.log = `${playerToUpdate.name} usou a carta de Sorte: ${playedCard.name}!`;
            triggerEffectVisual('sorte');
            
            let turnShouldEnd = true;

            switch (playedCard.effect) {
                case SpecialEffect.SortePiedade:
                    let collectedCards: CardData[] = [];
                    newState.players.forEach((p: Player) => {
                        if (p.id !== playerToUpdate.id) {
                            const cardToGiveIndex = p.hand.findIndex((c: CardData) => c.biome === playerToUpdate.biome || c.type === CardType.Fauna);
                            if (cardToGiveIndex > -1) {
                                const [cardToGive] = p.hand.splice(cardToGiveIndex, 1);
                                collectedCards.push(cardToGive);
                                newState.log += `\n${p.name} entregou ${cardToGive.name}.`;
                            }
                        }
                    });
                    if (collectedCards.length > 0) {
                        collectedCards.forEach((c: CardData) => {
                            if (playerToUpdate.biomeZone.length < 8) playerToUpdate.biomeZone.push(c);
                            else playerToUpdate.hand.push(c);
                        });
                    } else {
                        newState.log += `\nNinguém tinha cartas do bioma ${playerToUpdate.biome}.`;
                    }
                    break;
                case SpecialEffect.SorteDevolve:
                    let returnedCards: CardData[] = [];
                    newState.players.forEach((p: Player) => {
                        if (p.id !== playerToUpdate.id && p.biomeZone.length > 0) {
                             const returnedCard = p.biomeZone.shift(); // remove oldest
                             returnedCards.push(returnedCard);
                             newState.log += `\n${p.name} devolveu ${returnedCard.name}.`;
                        }
                    });
                    if(returnedCards.length > 0) {
                        newState.deck.push(...returnedCards);
                        newState.deck = shuffle(newState.deck);
                        newState.log += `\n${returnedCards.length} cartas retornaram ao baralho.`;
                    }
                    break;
                 case SpecialEffect.SortePuloMaisUm:
                    // This action requires a target, so we don't end the turn
                    turnShouldEnd = false;
                    setActionState({ type: 'SELECTING_PULOMAISUM_TARGET' });
                    // Put card back in hand until target is selected
                    playerToUpdate.hand.splice(cardIndex, 0, playedCard);
                    break;
                case SpecialEffect.SorteMaisDois:
                    turnShouldEnd = false;
                    setActionState({ type: 'PLUS_TWO_SELECT', actions: [] });
                     // Put card back in hand until actions are selected
                    playerToUpdate.hand.splice(cardIndex, 0, playedCard);
                    break;
            }

            newState.discardPile.push(playedCard);
            
            if (playerToUpdate.biomeZone.length >= 8) {
                newState.winner = playerToUpdate;
                newState.log += `\n${playerToUpdate.name} completou seu bioma e venceu o jogo!`;
            } else if (turnShouldEnd) {
                 setTimeout(handleEndTurn, 1500);
            }
            return newState;
        });
    };
    
    const executePuloMaisUm = (targetId: string) => {
        setGameState(prev => {
             if (!prev || !currentPlayer) return prev;
             const newState = JSON.parse(JSON.stringify(prev));
             const playerToUpdate = newState.players.find((p: Player) => p.id === currentPlayer.id)!;
             const targetPlayer = newState.players.find((p: Player) => p.id === targetId)!;
             
             const cardIndex = playerToUpdate.hand.findIndex((c: CardData) => c.effect === SpecialEffect.SortePuloMaisUm);
             const [playedCard] = playerToUpdate.hand.splice(cardIndex, 1);
             newState.discardPile.push(playedCard);

             targetPlayer.effects.skipTurn = true;
             newState.log = `${playerToUpdate.name} usou Pulo+1 em ${targetPlayer.name}! ${targetPlayer.name} vai pular o turno.`;
             
             const cardToGiveIndex = targetPlayer.hand.findIndex((c: CardData) => c.biome === playerToUpdate.biome || c.type === CardType.Fauna);
             if (cardToGiveIndex > -1) {
                const [cardToGive] = targetPlayer.hand.splice(cardToGiveIndex, 1);
                if (playerToUpdate.biomeZone.length < 8) playerToUpdate.biomeZone.push(cardToGive);
                else playerToUpdate.hand.push(cardToGive);
                newState.log += `\n${targetPlayer.name} entregou ${cardToGive.name}.`;
             } else {
                targetPlayer.effects.puloMaisUmOwedTo = playerToUpdate.id;
                newState.log += `\n${targetPlayer.name} não tem a carta, mas o efeito está pendente.`;
             }
             
             setTimeout(handleEndTurn, 1500);
             return newState;
        });
        setActionState({ type: 'IDLE' });
    }
    
    const executePlusTwo = (actions: ActionType[]) => {
        setGameState(prev => {
             if (!prev || !currentPlayer) return prev;
             const newState = JSON.parse(JSON.stringify(prev));
             const playerToUpdate = newState.players.find((p: Player) => p.id === currentPlayer.id)!;
             const cardIndex = playerToUpdate.hand.findIndex((c: CardData) => c.effect === SpecialEffect.SorteMaisDois);
             if (cardIndex > -1) {
                 const [playedCard] = playerToUpdate.hand.splice(cardIndex, 1);
                 newState.discardPile.push(playedCard);
             }
             return newState;
        });
        
        const runActionsSequentially = (actionsToRun: ActionType[]) => {
            if (actionsToRun.length === 0) {
                handleEndTurn();
                return;
            }
            const [currentAction, ...remainingActions] = actionsToRun;
            // This is a simplified async handler. A full implementation would need more robust state management for each step.
            switch(currentAction) {
                case 'draw': 
                    handleAction('draw');
                    setTimeout(() => runActionsSequentially(remainingActions), 1200);
                    break;
                case 'steal':
                    setActionState({ type: 'SELECTING_STEAL_TARGET' });
                    // This is tricky because it's user-driven. The flow would need to resume after steal is complete.
                    // For now, we'll just stop here and let the user steal, then end the turn.
                    break;
                // Other actions would be handled here
            }
        };
        runActionsSequentially(actions);
    };


    const handleCardClick = (card: CardData) => {
        if (!currentPlayer?.isHuman || card.isTrap || actionState.type !== 'IDLE' && actionState.type !== 'CARD_SELECTED') return;
        
        if (actionState.type === 'CARD_SELECTED' && actionState.cardId === card.id) {
             handleAction('play', { card });
             setActionState({ type: 'IDLE' });
        } else {
            setActionState({ type: 'CARD_SELECTED', cardId: card.id });
        }
    };

    const handleShuffleHand = () => {
        setGameState(prev => {
            if (!prev) return prev;
            const newState = JSON.parse(JSON.stringify(prev));
            const humanPlayer = newState.players.find((p: Player) => p.isHuman);
            if (humanPlayer) {
                humanPlayer.hand = shuffle(humanPlayer.hand);
            }
            return newState;
        })
    }

    // AI LOGIC
    useEffect(() => {
        if (gameState && !gameState.winner && gameState.gameStarted && currentPlayer && !currentPlayer.isHuman) {
            const aiTurn = () => {
                const playableCard = currentPlayer.hand.find(c => !c.isTrap && ((c.type === CardType.Animal && c.biome === currentPlayer.biome) || c.type === CardType.Fauna));
                if (playableCard) { 
                    setTimeout(() => handleAction('play', { card: playableCard }), 1000); 
                    return; 
                }
                 const sorteCard = currentPlayer.hand.find(c => c.type === CardType.Sorte && !c.isTrap);
                if (sorteCard) {
                     setTimeout(() => handleSorteCard(sorteCard.id), 1000);
                     return;
                }
                setTimeout(() => handleAction('draw'), 1000);
            };
            setTimeout(aiTurn, 1500);
        }
    }, [gameState?.turn, gameState?.winner, currentPlayer]);

    if (!gameState || !currentPlayer) {
        return <div className="flex items-center justify-center min-h-screen bg-green-100 text-green-800">Carregando Jogo...</div>;
    }

    const { players, deck, winner, log } = gameState;
    const humanPlayer = players.find(p => p.isHuman)!;
    const opponents = players.filter(p => !p.isHuman);
    
    const isTargeting = actionState.type === 'SELECTING_STEAL_TARGET' || actionState.type === 'SELECTING_PULOMAISUM_TARGET';

    return (
        <div className={`min-h-screen text-gray-800 font-sans p-2 sm:p-4 md:p-6 flex flex-col transition-colors duration-500 ${activeEffect === 'sorte' ? 'bg-amber-50' : activeEffect === 'azar' ? 'bg-red-100' : 'bg-slate-50'}`}>
             {winner && (
                <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-8 text-center shadow-2xl">
                        <h2 className="text-4xl font-bold text-green-600 mb-4">Fim de Jogo!</h2>
                        <p className="text-2xl mb-6">{winner.name} venceu!</p>
                        <div className="flex gap-4 justify-center">
                            <button onClick={setupGame} className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors">Jogar Novamente</button>
                            <button onClick={onExit} className="px-6 py-2 bg-gray-500 text-white font-bold rounded-lg hover:bg-gray-600 transition-colors">Menu Principal</button>
                        </div>
                    </div>
                </div>
            )}
            
            {actionState.type === 'PLUS_TWO_SELECT' && (
                <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-40">
                    <div className="bg-white rounded-lg p-8 text-center shadow-2xl">
                         <h2 className="text-2xl font-bold text-green-700 mb-4">Ação Dupla (+2)</h2>
                         <p className="mb-6">Escolha sua {actionState.actions.length === 0 ? 'primeira' : 'segunda'} ação. ({actionState.actions.join(', ')})</p>
                         <div className="grid grid-cols-2 gap-4">
                            <button onClick={() => setActionState(prev => ({ ...prev, actions: [...(prev as any).actions, 'draw']}))} className="px-6 py-3 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600 disabled:bg-gray-400" disabled={actionState.actions.length >= 2}>Comprar</button>
                             <button onClick={() => setActionState(prev => ({ ...prev, actions: [...(prev as any).actions, 'steal']}))} className="px-6 py-3 bg-red-500 text-white font-bold rounded-lg hover:bg-red-600 disabled:bg-gray-400" disabled={actionState.actions.length >= 2}>Roubar</button>
                         </div>
                        {actionState.actions.length >= 2 && <button onClick={() => executePlusTwo(actionState.actions)} className="mt-6 px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700">Confirmar</button>}
                    </div>
                </div>
            )}
            
            {actionState.type === 'STEALING_FROM_PLAYER' && (
                 <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-40" onClick={() => setActionState({ type: 'IDLE' })}>
                    <div className="bg-white/90 rounded-lg p-8 text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
                         <h2 className="text-2xl font-bold text-gray-800 mb-4">Roubando de {players.find(p=>p.id === actionState.targetId)?.name}</h2>
                         <p className="mb-6">Escolha uma carta para roubar.</p>
                         <div className="flex gap-2 justify-center">
                             {players.find(p=>p.id === actionState.targetId)?.hand.map((_, index) => (
                                 <Card key={index} card="back" onClick={() => { handleAction('steal', { targetId: actionState.targetId, cardIndex: index }); setActionState({ type: 'IDLE' }); }} />
                             ))}
                         </div>
                    </div>
                </div>
            )}
            
            <header className="flex justify-between items-center mb-4">
                <h1 className="text-3xl md:text-4xl font-bold text-green-800 tracking-wider">BIOMA</h1>
                <div className="text-center">
                    <p className="text-sm text-gray-500">Vez de:</p>
                    <p className={`text-lg font-bold ${currentPlayer.isHuman ? 'text-blue-600' : 'text-red-600'}`}>{currentPlayer.name}</p>
                    <div className="w-full bg-gray-200 rounded-full h-2.5 mt-1">
                        <div className="bg-green-600 h-2.5 rounded-full" style={{ width: `${(turnTimer / 30) * 100}%` }}></div>
                    </div>
                </div>
                 <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-green-700 text-white rounded-full flex items-center justify-center text-xl font-bold cursor-pointer shadow-md" title="Regras">?</div>
                    <button onClick={onExit} className="w-10 h-10 bg-red-600 text-white rounded-full flex items-center justify-center text-xl font-bold cursor-pointer shadow-md" title="Sair do Jogo">🚪</button>
                 </div>
            </header>

            <main className="flex-grow flex flex-col gap-4">
                <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 md:gap-4`}>
                    {opponents.map(opp => {
                        const hasPendingCurse = opp.effects.devolveAzarPending || opp.effects.piedadeAzarPending;
                        return (
                        <div key={opp.id} 
                             onClick={() => {
                                 if (currentPlayer.isHuman && actionState.type === 'SELECTING_STEAL_TARGET' && opp.hand.length >=2) setActionState({type: 'STEALING_FROM_PLAYER', targetId: opp.id})
                                 if (currentPlayer.isHuman && actionState.type === 'SELECTING_PULOMAISUM_TARGET') executePuloMaisUm(opp.id);
                             }}
                             className={`p-3 rounded-lg border-2 transition-all ${currentPlayer.id === opp.id ? 'border-red-500 bg-red-50 shadow-lg' : 'border-green-600 bg-green-50'} ${isTargeting && opp.hand.length >= 2 ? 'cursor-pointer ring-4 ring-yellow-400 hover:bg-yellow-100' : ''}`}>
                            <div className="flex justify-between items-center">
                                <h3 className={`font-bold text-green-900 ${opp.effects.skipTurn ? 'text-gray-400 line-through' : ''}`}>{opp.name}</h3>
                                 <div className="flex items-center gap-2">
                                    {hasPendingCurse && <span className="text-xl" title="Maldição pendente">☠️</span>}
                                    {opp.effects.skipTurn && <span className="text-xl" title="Pulará o próximo turno">🕒</span>}
                                </div>
                            </div>
                            <p className="text-sm text-green-700">{opp.biome}</p>
                            <div className="flex justify-start items-center gap-4 mt-2 text-sm">
                                <div className="flex items-center gap-1 text-purple-700"><CardsIcon className="w-5 h-5" /> <span className="font-semibold">{opp.hand.length}</span></div>
                                <div className="flex items-center gap-1 text-green-700"><LeafIcon className="w-4 h-4 stroke-2"/> <span className="font-semibold">{opp.biomeZone.length} / 8</span></div>
                            </div>
                        </div>
                    )})}
                </div>

                <div className="flex justify-center items-center gap-4 md:gap-8 my-4">
                     <div className="relative text-center">
                        <Card card='back' onClick={currentPlayer.isHuman ? () => handleAction('draw') : undefined} />
                        <span className="absolute -bottom-2 -right-2 bg-gray-800 text-white w-7 h-7 rounded-full flex items-center justify-center font-bold border-2 border-white">{deck.length}</span>
                     </div>
                      <div className="text-center">
                          <div className="w-24 h-36 rounded-lg border-2 border-dashed border-gray-400 bg-gray-100 flex flex-col items-center justify-center p-2"><p className="text-xs text-gray-500">Descarte de Especiais</p></div>
                      </div>
                </div>

                <div className="bg-green-100/70 border-2 border-green-300 rounded-2xl p-4 shadow-inner mt-auto flex-shrink-0">
                    <div className="p-4 bg-white/50 rounded-lg shadow-sm">
                        <div className="flex justify-between items-center mb-3"><h2 className="text-xl font-bold text-green-800">{humanPlayer.biome}</h2><span className="text-lg font-bold text-green-800">{humanPlayer.biomeZone.length} / 8</span></div>
                        <div className="grid grid-cols-4 md:grid-cols-8 gap-2 min-h-[9.5rem]">
                            {humanPlayer.biomeZone.map(card => <Card key={card.id} card={card} />)}
                            {Array.from({ length: 8 - humanPlayer.biomeZone.length }).map((_, i) => <Card key={i} card="placeholder" />)}
                        </div>
                    </div>
                    
                    <div className="mt-4 p-4 bg-white/50 rounded-lg shadow-sm">
                        <div className="flex justify-between items-center mb-3"><h2 className="text-xl font-bold text-gray-700">Sua Mão</h2><ReloadIcon onClick={handleShuffleHand} className="w-6 h-6 text-blue-500 cursor-pointer hover:animate-spin" /></div>
                        <div className="flex gap-2 min-h-[9.5rem] overflow-x-auto pb-2">
                            {humanPlayer.hand.length > 0 ? humanPlayer.hand.map(card => {
                                const isPlayable = !card.isTrap && ((card.type === CardType.Animal && card.biome === humanPlayer.biome) || card.type === CardType.Fauna || card.type === CardType.Sorte);
                                return (
                                <Card key={card.id} card={card} isPlayable={isPlayable} isSelected={actionState.type === 'CARD_SELECTED' && actionState.cardId === card.id} onClick={currentPlayer.isHuman ? () => handleCardClick(card) : undefined} isTrap={card.isTrap} />
                            )}) : <p className="text-gray-500 self-center mx-auto">Sua mão está vazia.</p>}
                        </div>
                    </div>
                </div>
            </main>
            
            <footer className="flex justify-center gap-4 py-4 sticky bottom-0 bg-slate-50/80 backdrop-blur-sm">
                <button onClick={() => handleAction('draw')} disabled={!currentPlayer.isHuman || actionState.type !== 'IDLE'} className="px-8 py-3 bg-white border-2 border-green-600 text-green-800 font-bold rounded-lg shadow-md hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Comprar</button>
                <button onClick={() => setActionState({type: 'SELECTING_STEAL_TARGET'})} disabled={!currentPlayer.isHuman || actionState.type !== 'IDLE'} className="px-8 py-3 bg-white border-2 border-red-600 text-red-800 font-bold rounded-lg shadow-md hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Roubar</button>
            </footer>
             <div className="text-center text-sm text-gray-500 py-2">{log}</div>
        </div>
    );
};

// Top-level App Component (Router)
const App: React.FC = () => {
    const [screen, setScreen] = useState<Screen>('mode-select');
    const [gameConfig, setGameConfig] = useState<GameConfig | null>(null);

    const handleStartGame = (config: GameConfig) => {
        setGameConfig(config);
        setScreen('game');
    };
    
    const handleExitGame = () => {
        setGameConfig(null);
        setScreen('mode-select');
    };

    switch (screen) {
        case 'local-setup':
            return <LocalSetupScreen onStartGame={handleStartGame} onBack={() => setScreen('mode-select')} />;
        case 'game':
            return gameConfig ? <GameScreen gameConfig={gameConfig} onExit={handleExitGame} /> : <ModeSelectScreen onLocalGame={() => setScreen('local-setup')} onMultiplayerGame={() => alert('Multiplayer Online (em breve)')} />;
        case 'mode-select':
        default:
            return <ModeSelectScreen onLocalGame={() => setScreen('local-setup')} onMultiplayerGame={() => alert('Multiplayer Online (em breve)')} />;
    }
}

export default App;
