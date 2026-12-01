import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";

// Shows the installed native version and build number (e.g. "1.0 (5)") so testers can confirm their build.
export const AppVersion = () => {
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      setLabel("Web version");
      return;
    }
    App.getInfo()
      .then((info) => setLabel(`Version ${info.version} (build ${info.build})`))
      .catch(() => setLabel(null));
  }, []);

  if (!label) return null;
  return <p className="mt-4 text-center text-xs text-muted-foreground">AlkePlay · {label}</p>;
};
