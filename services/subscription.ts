const STORAGE_KEY_START_DATE = 'domino_start_date';
const STORAGE_KEY_IS_SUBSCRIBED = 'domino_is_subscribed';
const TRIAL_DAYS = 30;

export interface SubscriptionState {
    isExpired: boolean;
    isSubscribed: boolean;
    daysLeft: number;
}

export const getSubscriptionStatus = (): SubscriptionState => {
    // Check if running in browser
    if (typeof window === 'undefined') {
        return { isExpired: false, isSubscribed: false, daysLeft: 30 };
    }

    const subscribed = localStorage.getItem(STORAGE_KEY_IS_SUBSCRIBED) === 'true';
    if (subscribed) {
        return { isExpired: false, isSubscribed: true, daysLeft: 0 };
    }

    let startDateStr = localStorage.getItem(STORAGE_KEY_START_DATE);
    let startDate: number;

    if (!startDateStr) {
        startDate = Date.now();
        localStorage.setItem(STORAGE_KEY_START_DATE, startDate.toString());
    } else {
        startDate = parseInt(startDateStr, 10);
    }

    const now = Date.now();
    const msPerDay = 1000 * 60 * 60 * 24;
    const elapsedDays = (now - startDate) / msPerDay;
    
    // Ensure daysLeft is not negative
    const daysLeft = Math.max(0, Math.ceil(TRIAL_DAYS - elapsedDays));
    
    return {
        isExpired: elapsedDays >= TRIAL_DAYS,
        isSubscribed: false,
        daysLeft
    };
};

export const activateSubscription = () => {
    localStorage.setItem(STORAGE_KEY_IS_SUBSCRIBED, 'true');
};