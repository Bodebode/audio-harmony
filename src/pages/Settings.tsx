import { ArrowLeft, Moon, Sun, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useAppTheme } from "@/contexts/ThemeContext";
import { resolveTheme } from "@/lib/theme";

const choices = [
  { id: "night", label: "Default", icon: Moon },
  { id: "heritage", label: "Heritage Gold", icon: Sparkles },
  { id: "ivory", label: "Gallery Ivory", icon: Sun },
] as const;

export default function Settings() {
  const navigate = useNavigate();
  const { theme, setTheme } = useAppTheme();

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-2xl px-5 py-6 sm:px-8 sm:py-10">
        <Button variant="ghost" onClick={() => navigate("/")} className="mb-8 gap-2">
          <ArrowLeft className="h-4 w-4" />Back to AlkePlay
        </Button>
        <h1 className="text-3xl font-semibold">Settings</h1>
        <section className="mt-10 border-t border-border pt-6" aria-labelledby="appearance-heading">
          <h2 id="appearance-heading" className="text-lg font-semibold">Appearance</h2>
          <ToggleGroup
            type="single"
            value={theme}
            onValueChange={value => { if (value) setTheme(resolveTheme(value)); }}
            aria-label="Theme"
            data-theme-choice={theme}
            className="theme-switch relative isolate mt-5 grid w-full grid-cols-3 gap-0 rounded-lg border border-border bg-secondary p-1"
          >
            <span aria-hidden="true" className="theme-switch-indicator pointer-events-none absolute inset-y-1 left-1 -z-10 rounded-md bg-primary" />
            {choices.map(({ id, label, icon: Icon }) => (
              <ToggleGroupItem key={id} value={id} aria-label={label}
                className="h-20 min-w-0 flex-col gap-2 rounded-md px-1 text-xs font-medium text-muted-foreground hover:bg-transparent hover:text-foreground data-[state=on]:bg-transparent data-[state=on]:text-primary-foreground sm:text-sm">
                <Icon className="h-5 w-5 shrink-0" />
                <span className="whitespace-normal text-center leading-4">{label}</span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </section>
      </div>
    </main>
  );
}