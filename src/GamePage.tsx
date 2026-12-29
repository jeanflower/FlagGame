'use client'

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { GameApp, gameModes } from '@/App';
import ClientOnly from '@/ClientOnly';
import './bootstrap/dist/css/bootstrap.css';

interface GamePageProps {
  gameType: string;
  defaultMode: string;
}

function Game({ gameType, defaultMode }: GamePageProps) {
  const searchParams = useSearchParams();
  const mode = searchParams.get('mode');
  const level = searchParams.get('level');

  const chosenMode = gameModes.find((m) => m.name === mode);
  const chosenLevel = [0, 1, 2].find((l) => `${l}` === level);

  return (
    <ClientOnly>
      <GameApp
        defaultGameMode={chosenMode ? chosenMode.name : defaultMode}
        defaultGameType={gameType}
        defaultGameLevel={chosenLevel ?? 0}
      />
    </ClientOnly>
  );
}

// Next.js requires a Suspense boundary around useSearchParams
export default function GamePage(props: GamePageProps) {
  return (
    <Suspense>
      <Game {...props} />
    </Suspense>
  );
}
