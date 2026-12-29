'use client'

import { gameTypes, selectFromFour } from '@/App';
import GamePage from '@/GamePage';

export default function FlagGame() {
  return <GamePage gameType={gameTypes.flagGame} defaultMode={selectFromFour} />;
}
