import { useEffect } from 'react';
import { ref, set, get } from 'firebase/database';
import { db } from '../firebase/config';

/**
 * useDailyVisit
 *
 * Records one visit entry per calendar day in Firebase at:
 *   users/{uid}/activity/{YYYY-MM-DD}
 *
 * Structure:
 *   {
 *     timestamp: "2026-02-22T08:27:00.000Z",
 *     action: "site_visit",
 *     date: "2026-02-22"
 *   }
 *
 * Uses a date-keyed path so multiple page loads don't create
 * duplicate entries — the same key is simply overwritten.
 */
export function useDailyVisit(currentUser) {
    useEffect(() => {
        if (!currentUser?.uid) return;

        const today = new Date();
        const dateKey = today.toISOString().split('T')[0]; // "2026-02-22"

        const visitRef = ref(db, `users/${currentUser.uid}/activity/${dateKey}`);

        // Only write if the entry doesn't exist yet today
        get(visitRef).then((snapshot) => {
            if (!snapshot.exists()) {
                set(visitRef, {
                    timestamp: today.toISOString(),
                    action: 'site_visit',
                    date: dateKey,
                });
            }
        }).catch((err) => {
            console.warn('useDailyVisit: could not record visit', err);
        });
    }, [currentUser?.uid]); // Re-runs if user changes (login/logout)
}
