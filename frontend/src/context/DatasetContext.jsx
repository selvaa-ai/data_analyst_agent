import { createContext, useContext, useState } from "react";

const DatasetContext = createContext(null);

export function DatasetProvider({ children }) {
  // { sessionId, fileName, fileSize, issues, decided, cleaned }
  const [dataset, setDataset] = useState(null);
  const [messages, setMessages] = useState([]); // chat history

  const saveDataset = (data) => {
    setDataset({ decided: false, cleaned: false, ...data });
    setMessages([]);
  };
  const markDecided = (cleaned) =>
    setDataset((d) => (d ? { ...d, decided: true, cleaned } : d));
  const reset = () => {
    setDataset(null);
    setMessages([]);
  };

  return (
    <DatasetContext.Provider
      value={{ dataset, saveDataset, markDecided, reset, messages, setMessages }}
    >
      {children}
    </DatasetContext.Provider>
  );
}

export function useDataset() {
  return useContext(DatasetContext);
}