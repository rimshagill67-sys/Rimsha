
const CREDITS_KEY = 'ai_world_user_credits';
const INITIAL_CREDITS = 1000;

/**
 * Retrieves the current credit balance from local storage.
 * Initializes credits to 1000 if not already set.
 * @returns The current number of credits.
 */
export const getCredits = (): number => {
    const storedCredits = localStorage.getItem(CREDITS_KEY);
    if (storedCredits === null) {
        localStorage.setItem(CREDITS_KEY, String(INITIAL_CREDITS));
        return INITIAL_CREDITS;
    }
    return parseInt(storedCredits, 10);
};

/**
 * Deducts a specified amount of credits from the user's balance.
 * @param amount The number of credits to use.
 * @returns `true` if the credits were successfully used, `false` otherwise (e.g., insufficient funds).
 */
export const useCredits = (amount: number): boolean => {
    const currentCredits = getCredits();
    if (currentCredits < amount) {
        return false; // Not enough credits
    }
    const newCredits = currentCredits - amount;
    localStorage.setItem(CREDITS_KEY, String(newCredits));
    window.dispatchEvent(new Event('creditsChanged'));
    return true;
};

/**
 * Adds a specified amount of credits to the user's balance. Used for refunds.
 * @param amount The number of credits to add.
 */
export const addCredits = (amount: number): void => {
    const currentCredits = getCredits();
    const newCredits = currentCredits + amount;
    localStorage.setItem(CREDITS_KEY, String(newCredits));
    window.dispatchEvent(new Event('creditsChanged'));
};
