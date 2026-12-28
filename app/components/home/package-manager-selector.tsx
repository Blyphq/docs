"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { commands, type Manager } from "@/lib/package-managers";
import { track } from "@/lib/analytics";
import { CopyCommand } from "./copy-toast";

const key = "blyp.packageManager";
const Context = createContext<{ manager: Manager; choose: (value: Manager) => void }>({
  manager: "npm", choose: () => {},
});

export function CommandProvider({ children }: { children: ReactNode }) {
  const [manager, setManager] = useState<Manager>("npm");
  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved && Object.hasOwn(commands, saved)) setManager(saved as Manager);
    } catch { /* Private browsing may disable storage. */ }
  }, []);
  function choose(value: Manager) {
    setManager(value);
    try { localStorage.setItem(key, value); } catch { /* Keep the in-memory selection. */ }
    track("package_manager_selected", { manager: value, location: "hero" });
  }
  return <Context.Provider value={{ manager, choose }}>{children}</Context.Provider>;
}

export function useCommands() {
  const { manager } = useContext(Context);
  return { ...commands[manager], manager };
}

export function PackageManagerSelector() {
  const { manager, choose } = useContext(Context);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select aria-label="Package manager" value={manager} onChange={e => choose(e.currentTarget.value as Manager)}
        className="h-11 rounded-md border border-border-strong bg-card px-2 text-sm focus-visible:outline-primary">
        {Object.keys(commands).map(name => <option key={name} value={name}>{name}</option>)}
      </select>
      <CopyCommand command={commands[manager].install} event="install_command_copied" manager={manager} area="hero" />
    </div>
  );
}
