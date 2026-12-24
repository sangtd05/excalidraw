import React, { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Excalidraw } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import "./styles.css";

declare global {
  interface Window {
    EXCALIDRAW_ASSET_PATH?: string;
  }
}

window.EXCALIDRAW_ASSET_PATH = new URL("./", window.location.href).toString();

const STORAGE_KEY = "ocp:excalidraw:scene";

function loadScene() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const data = JSON.parse(raw);
    if (!Array.isArray(data.elements)) {
      return null;
    }
    return { elements: data.elements, appState: data.appState, files: data.files, scrollToContent: true };
  } catch {
    return null;
  }
}

function App() {
  const [initialData] = useState(loadScene);
  const timer = useRef<number | undefined>(undefined);
  const onChange = useCallback((elements: readonly any[], appState: any, files: any) => {
    if (timer.current) {
      clearTimeout(timer.current);
    }
    timer.current = window.setTimeout(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            elements,
            appState: {
              viewBackgroundColor: appState.viewBackgroundColor,
              gridSize: appState.gridSize,
              zoom: appState.zoom,
            },
            files,
          }),
        );
      } catch {
        return;
      }
    }, 400);
  }, []);
  useEffect(() => () => {
    if (timer.current) {
      clearTimeout(timer.current);
    }
  }, []);
  return (
    <div className="ocp-excalidraw">
      <Excalidraw initialData={initialData} onChange={onChange} />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
