"use client";

import { EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useGame } from "@/features/game/GameProvider";

export function PrivacyCover() {
  const { dispatch } = useGame();

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/95 p-4">
      <Card className="max-w-md text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-3xl bg-white/10 text-teal-200">
          <EyeOff aria-hidden className="size-8" />
        </div>
        <h2 className="mt-5 text-3xl font-black text-white">Privacy Cover</h2>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Private information was hidden because the screen changed context. Continue only when the right player has
          the device.
        </p>
        <Button className="mt-5 w-full" onClick={() => dispatch({ type: "HIDE_PRIVACY_COVER" })}>
          Continue
        </Button>
      </Card>
    </div>
  );
}
