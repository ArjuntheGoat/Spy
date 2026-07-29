import { GameApp } from "@/components/game/GameApp";
import { GameProvider } from "@/features/game/GameProvider";

export default function Home() {
  return (
    <GameProvider>
      <GameApp />
    </GameProvider>
  );
}
