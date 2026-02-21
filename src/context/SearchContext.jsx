import React, { createContext, useContext, useState } from 'react';

const SearchContext = createContext();

export function SearchProvider({ children }) {
      const [globalSearchQuery, setGlobalSearchQuery] = useState('');

      return (
            <SearchContext.Provider value={{ globalSearchQuery, setGlobalSearchQuery }}>
                  {children}
            </SearchContext.Provider>
      );
}

export function useSearch() {
      return useContext(SearchContext);
}
