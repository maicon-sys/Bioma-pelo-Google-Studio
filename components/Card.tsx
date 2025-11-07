import React from 'react';
import { Card as CardType, CardType as EnumCardType } from '../types';
import { LeafIcon, PawIcon } from './Icons';

interface CardProps {
  card: CardType | 'placeholder' | 'back';
  onClick?: () => void;
  isPlayable?: boolean;
  isSelected?: boolean;
  isTrap?: boolean;
}

const CardContent: React.FC<{ card: CardType }> = ({ card }) => {
  let bgColor = 'bg-white';
  let iconColor = 'text-gray-800';
  let borderColor = 'border-green-700';

  if (card.type === EnumCardType.Fauna) {
    bgColor = 'bg-indigo-100';
    iconColor = 'text-indigo-600';
    borderColor = 'border-indigo-400';
  } else if (card.type === EnumCardType.Sorte) {
    bgColor = 'bg-amber-100';
    iconColor = 'text-amber-600';
    borderColor = 'border-amber-400';
  } else if (card.type === EnumCardType.Azar) {
    bgColor = 'bg-red-200';
    iconColor = 'text-red-700';
    borderColor = 'border-red-500';
  }

  return (
    <div className={`w-full h-full p-2 flex flex-col items-center justify-center text-center rounded-lg border-2 ${borderColor} ${bgColor}`}>
      {card.type === EnumCardType.Animal && <PawIcon className={`w-8 h-8 ${iconColor}`} />}
      {card.type === EnumCardType.Fauna && <span className={`text-3xl font-bold ${iconColor}`}>🌀</span>}
      {card.type === EnumCardType.Sorte && <span className={`text-3xl font-bold ${iconColor}`}>⭐</span>}
      {card.type === EnumCardType.Azar && <span className={`text-3xl font-bold ${iconColor}`}>☠️</span>}
      
      <p className={`font-bold text-sm mt-1 ${iconColor}`}>{card.name}</p>
      {card.biome && <p className="text-xs text-gray-500">{card.biome}</p>}
    </div>
  );
};

export const Card: React.FC<CardProps> = ({ card, onClick, isPlayable = false, isSelected = false, isTrap = false }) => {
  const baseClasses = "w-24 h-36 rounded-lg shadow-md transition-all duration-200 ease-in-out flex-shrink-0";
  
  let dynamicClasses = isPlayable ? "cursor-pointer hover:scale-105 hover:-translate-y-2" : "cursor-default";

  if (isSelected) {
    dynamicClasses += " ring-4 ring-yellow-400 scale-105 -translate-y-2 shadow-yellow-300/50";
  } else if (isTrap) {
    dynamicClasses += " ring-4 ring-red-600 ring-offset-2 ring-offset-red-100/80 animate-pulse shadow-lg shadow-red-500/50";
  }


  if (card === 'placeholder') {
    return <div className={`${baseClasses} border-2 border-dashed border-green-400 bg-green-50/50`}></div>;
  }

  if (card === 'back') {
    return (
      <div onClick={onClick} className={`${baseClasses} ${onClick ? 'cursor-pointer hover:shadow-lg hover:scale-105' : ''} bg-green-700 border-2 border-green-900 flex flex-col items-center justify-center text-white p-2`}>
        <LeafIcon className="w-12 h-12 text-green-300" />
        <p className="font-bold text-lg mt-1">BIOMA</p>
      </div>
    );
  }

  return (
    <div onClick={onClick} className={`${baseClasses} ${dynamicClasses}`}>
      <CardContent card={card} />
    </div>
  );
};
