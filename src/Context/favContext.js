// src/context/FavoritesContext.js
import React, { createContext, useReducer, useEffect } from "react";

export const FavoritesContext = createContext();

const STORAGE_KEY = "movie_explorer_favorites_v1";

function reducer(state, action) {
    switch (action.type) {
        case "INIT":
            return action.payload || [];
        case "ADD_FAVORITE":
            if (state.find(m => m.id === action.payload.id)) return state;
            return [action.payload, ...state];
        case "REMOVE_FAVORITE":
            return state.filter(m => m.id !== action.payload);
        default:
            return state;
    }
}

export function FavoritesProvider({ children }) {
    const [state, dispatch] = useReducer(reducer, []);

    // Load from localStorage
    useEffect(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) dispatch({ type: "INIT", payload: JSON.parse(raw) });
        } catch (e) { /* ignore */ }
    }, []);

    // Save to localStorage
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) { /* ignore */ }
    }, [state]);

    return (
        <FavoritesContext.Provider value={{ favorites: state, dispatch }}>
            {children}
        </FavoritesContext.Provider>
    );
}
