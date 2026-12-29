'use client'

import { gameTypes, selectFromFour } from '@/App';
import GamePage from '@/GamePage';

export default function BSLAlphabetGame() {
  return <GamePage gameType={gameTypes.bslAlphabet} defaultMode={selectFromFour} />;
}
