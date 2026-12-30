"use client";

import React, { createContext, useContext, useState } from "react";

// Zen Mode is gone. This only carries the colour a piece gives the particle ring, and keeps its
// old name so the ring itself stays untouched.
interface ZenContextType {
  ambientColor: string | null;
  setAmbientColor: (val: string | null) => void;
}

const ZenContext = createContext<ZenContextType>({
  ambientColor: null,
  setAmbientColor: () => {},
});

export const ZenProvider = ({ children }: { children: React.ReactNode }) => {
  const [ambientColor, setAmbientColor] = useState<string | null>(null);
  
  return (
    <ZenContext.Provider value={{ ambientColor, setAmbientColor }}>
      {children}
    </ZenContext.Provider>
  );
};

export const useZenMode = () => useContext(ZenContext);
