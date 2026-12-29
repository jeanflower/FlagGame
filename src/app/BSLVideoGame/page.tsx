'use client'

import { gameTypes, flashCard } from '@/App';
import GamePage from '@/GamePage';

export default function BSLVideoGame() {
  return <GamePage gameType={gameTypes.bslVideos} defaultMode={flashCard} />;
}
