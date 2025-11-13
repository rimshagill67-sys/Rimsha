import { Creation } from '../types';

const CREATIONS_KEY = 'ai_world_creations';

/**
 * Retrieves all saved creations from local storage.
 * @returns An array of Creation objects, sorted by most recent first.
 */
export const getCreations = (): Creation[] => {
    const storedCreations = localStorage.getItem(CREATIONS_KEY);
    if (storedCreations) {
        try {
            const creations: Creation[] = JSON.parse(storedCreations);
            // Sort by date, newest first
            return creations.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        } catch (error) {
            console.error("Failed to parse creations from localStorage", error);
            return [];
        }
    }
    return [];
};

/**
 * Saves a new creation to local storage.
 * @param creationData The data for the new creation (type, url, prompt).
 * @returns The newly saved Creation object with id and createdAt timestamp.
 */
export const saveCreation = (creationData: Omit<Creation, 'id' | 'createdAt'>): Creation => {
    const creations = getCreations();
    const newCreation: Creation = {
        ...creationData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
    };
    
    // For videos, the blob URL is only valid for the session. Images with data URLs are fine.
    // This is a limitation without a proper backend.
    
    creations.unshift(newCreation); // Add to the beginning of the array
    localStorage.setItem(CREATIONS_KEY, JSON.stringify(creations));
    return newCreation;
};

/**
 * Deletes a creation from local storage by its ID.
 * @param id The ID of the creation to delete.
 */
export const deleteCreation = (id: string): void => {
    let creations = getCreations();
    creations = creations.filter(c => c.id !== id);
    localStorage.setItem(CREATIONS_KEY, JSON.stringify(creations));
};
