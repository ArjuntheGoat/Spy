import { GameApp } from "@/components/game/GameApp";
import { ToastProvider } from "@/components/ui/Toast";
import { GameProvider } from "@/features/game/GameProvider";

export default function Home() {
  return (
    <ToastProvider>
      <GameProvider>
        <GameApp />
      </GameProvider>
    </ToastProvider>
  );
}
