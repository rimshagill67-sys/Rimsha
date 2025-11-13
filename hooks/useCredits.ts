
import { useState, useEffect, useCallback } from 'react';
import { getCredits, useCredits as useCreditsService, addCredits as addCreditsService } from '../services/creditService';

export const useCredits = () => {
    const [credits, setCredits] = useState(getCredits());

    const refreshCredits = useCallback(() => {
        setCredits(getCredits());
    }, []);

    useEffect(() => {
        window.addEventListener('creditsChanged', refreshCredits);
        // Initial check in case another tab changed it
        refreshCredits(); 
        
        return () => {
            window.removeEventListener('creditsChanged', refreshCredits);
        };
    }, [refreshCredits]);

    return { 
        credits, 
        useCredits: useCreditsService, 
        addCredits: addCreditsService 
    };
};
