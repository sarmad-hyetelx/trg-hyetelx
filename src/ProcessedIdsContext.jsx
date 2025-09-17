import { createContext, useContext, useRef } from "react";

const ProcessedIdsContext = createContext(null);

export const ProcessedIdsProvider = ({ children }) => {
  const processedMap = useRef({});

  const markProcessed = (componentKey, id) => {
    if (!processedMap.current[componentKey]) {
      processedMap.current[componentKey] = new Set();
    }
    processedMap.current[componentKey].add(id);
  };

  const isProcessed = (componentKey, id) => {
    return processedMap.current[componentKey]?.has(id);
  };

  return (
    <ProcessedIdsContext.Provider value={{ markProcessed, isProcessed }}>
      {children}
    </ProcessedIdsContext.Provider>
  );
};

export const useProcessedIds = () => useContext(ProcessedIdsContext);
