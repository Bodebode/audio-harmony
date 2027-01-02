import { useState } from "react";
import { Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  ArcadeHapticsSettings,
  ArcadeHapticStrength,
  getArcadeHapticsSettings,
  isArcadeVibrationSupported,
  playArcadeHaptic,
  saveArcadeHapticsSettings,
} from "@/lib/games/haptics";

export const ArcadeVibrationSettings = () => {
  const [settings, setSettings] = useState<ArcadeHapticsSettings>(getArcadeHapticsSettings);
  const supported = isArcadeVibrationSupported();

  const update = (next: Partial<ArcadeHapticsSettings>) => {
    const updated = { ...settings, ...next };
    setSettings(updated);
    saveArcadeHapticsSettings(updated);
  };

  const setStrength = (strength: string) => {
    if (strength === "gentle" || strength === "strong") update({ strength: strength as ArcadeHapticStrength });
  };

  return (
    <Card className="border-border/70 bg-card/60">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="font-medium text-foreground">Vibrations</p>
              <p className="text-sm text-muted-foreground">Optional taps for game actions, wins, and losses. No game sounds; your music keeps playing.</p>
            </div>
          </div>
          <Switch
            aria-label="Arcade vibrations"
            checked={settings.enabled}
            onCheckedChange={enabled => update({ enabled })}
          />
        </div>
        {settings.enabled && (
          <div className="flex flex-wrap items-center justify-between gap-3 pl-8">
            <ToggleGroup type="single" value={settings.strength} onValueChange={setStrength} variant="outline" aria-label="Vibration strength">
              <ToggleGroupItem value="gentle" aria-label="Gentle vibration">Gentle</ToggleGroupItem>
              <ToggleGroupItem value="strong" aria-label="Strong vibration">Strong</ToggleGroupItem>
            </ToggleGroup>
            <Button variant="outline" size="sm" onClick={() => playArcadeHaptic("success", true)}>Test vibration</Button>
          </div>
        )}
        {!supported && <p className="pl-8 text-xs text-muted-foreground">This browser cannot vibrate. The installed phone app can.</p>}
      </CardContent>
    </Card>
  );
};
