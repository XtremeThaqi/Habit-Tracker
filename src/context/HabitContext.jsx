import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import * as Haptics from "expo-haptics";
import api from "../api/api";
import { useAuth } from "./AuthContext";
import { showAlert } from "../utils/alert";
import {
    formatDate, getCompletion, getCurrentStreak, getDays, getDoneDays, getLastDays, isCompletedOnDate, isPlanned,
    milestones, today,
} from "../utils/dates";
import { getProgress, getType, isTyped } from "../utils/goals";
import { awards } from "../data/awards";
import { syncReminders } from "../utils/notifications";
import { openPage } from "../utils/pages";

const HabitContext = createContext();

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const showSaveError = () => showAlert("Couldn't save. Check your connection.");

// two versions of one day. Undefined means that nothing is done
function isSame(habit, a, b) {
    const sameNumber = getType(habit) !== "metric" || (a?.progress || 0) === (b?.progress || 0);
    return !a?.completed === !b?.completed && sameNumber;
}

// what the server needs: the new number of a count, the time of a timer, or if a check is done
function getBody(habit, day) {
    const type = getType(habit);
    if (type === "metric") return { progress: day?.progress || 0 };
    if (type === "check") return { completed: !!day?.completed };
    return day ? { elapsed_seconds: day.elapsed_seconds, done_at: day.created_at } : {};
}

// one message for all new awards, with two or three names. Null when there is nothing new
function getAwardPopup(newAwards) {
    if (newAwards.length === 0) return null;
    if (newAwards.length === 1) return { title: newAwards[0].title, ...awards[newAwards[0].id] };
    const names = newAwards.map((award) => award.title);
    const last = names.length > 3 ? `${names.length - 2} more` : names.pop();
    return {
        icon: "trophy",
        title: `${newAwards.length} new awards`,
        text: `${names.slice(0, 2).join(", ")} and ${last}`,
    };
}

export const HabitProvider = ({ children }) => {
    const { user, token, loading: authLoading, loadProfile } = useAuth();
    const [habits, setHabits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [achievementPopup, setAchievementPopup] = useState(null);
    const [lastCheck, setLastCheck] = useState(null); // the last tap on a check, { id, done, added }
    const [dayDone, setDayDone] = useState(null); // see finishDay
    const [countId, openCount] = useState(null); // the count in the sheet where the user types how much is done
    const saving = useRef({}); // the days that the server hasn't answered yet, see saveDay
    const sending = useRef(0); // how many habits are being added, changed or deleted on the server
    const lastTap = useRef(0); // the newest tap that finished the day
    const latestHabits = useRef(habits);
    latestHabits.current = habits;
    const latestToken = useRef(token);
    latestToken.current = token;
    // the sheet closes when the habit is deleted or changed on another phone
    const openedCount = habits.find((habit) => habit.id === countId && getType(habit) === "metric");
    const isSheetOpen = useRef(false);
    isSheetOpen.current = !!openedCount;

    const calculateLocalStats = (habit) => {
        const doneDays = getDoneDays(habit);
        // only the planned days since the habit was created
        const created = formatDate(habit.created_at);
        const days = getLastDays(30).filter(day => day >= created && isPlanned(habit, day));
        const doneInPeriod = days.filter(day => doneDays.has(day)).length;

        return {
            total: doneDays.size,
            streak: getCurrentStreak(habit),
            completion_percentage: Math.round((doneInPeriod / Math.max(1, days.length)) * 100),
        };
    };

    const withStats = (habit) => ({ ...habit, ...calculateLocalStats(habit) });

    const fetchHabits = async () => {
        const isOld = () => latestToken.current !== token; // the user logged out before the answer came
        try {
            const response = await api.get("/habits");
            if (isOld()) return;
            setHabits((response.data.data || []).map(withStats));
            setLoadError(false);
        } catch (error) {
            console.log("Fetch habits error:", error.response?.data || error.message);
            if (!isOld()) setLoadError(true);
        } finally {
            if (!isOld()) setLoading(false);
        }
    };

    const isBusy = () => sending.current > 0 || Object.keys(saving.current).length > 0;

    // loads again without a loading page. When it fails the old habits stay
    const reloadHabits = async () => {
        while (isBusy()) await wait(100);
        const before = latestHabits.current;
        try {
            const response = await api.get("/habits");
            if (latestToken.current !== token) return;
            // this answer is too old when there was a tap or a new day meanwhile
            if (isBusy() || latestHabits.current !== before) return reloadHabits();
            setHabits((response.data.data || []).map(withStats));
            setLoadError(false);
        } catch (error) {
            console.log("Reload habits error:", error.response?.data || error.message);
        }
    };

    const retryLoading = () => {
        // the profile is missing if the app was opened offline
        if (!user) loadProfile();
        setLoading(true);
        fetchHabits();
    };

    useEffect(() => {
        if (authLoading) return;
        if (!token) {
            setHabits([]);
            setLastCheck(null);
            setDayDone(null);
            openCount(null);
            setLoadError(false);
            setLoading(false);
            return;
        }
        setLoading(true);
        fetchHabits();
    }, [authLoading, token]);

    // another phone can have changed the habits while the app was in the background.
    // "inactive" alone doesn't count, the iPhone sends it also for the notification center
    useEffect(() => {
        if (!token) return;
        let wasAway = false;
        const listener = AppState.addEventListener("change", (state) => {
            if (state === "background") wasAway = true;
            if (state !== "active" || !wasAway) return;
            wasAway = false;
            reloadHabits();
        });
        return () => listener.remove();
    }, [token]);

    // the app can stay open over midnight, then everything is drawn again for the new day
    useEffect(() => {
        let day = today();
        const interval = setInterval(() => {
            if (day === today()) return;
            day = today();
            setHabits(prev => prev.map(withStats));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    // runs after loading and when a habit is added, deleted, renamed or gets a new time or new days,
    // but not on a check-off
    const remindersReady = token && !loading && !loadError;
    const reminderKey = habits.map(h => `${h.id} ${h.name} ${h.reminder_time} ${getDays(h)}`).join("\n");

    useEffect(() => {
        if (remindersReady) syncReminders(habits);
    }, [remindersReady, reminderKey]);

    const waitForSaving = async () => {
        while (Object.keys(saving.current).length > 0) await wait(100);
    };

    // a reload waits for these requests, or it could bring back a deleted habit
    const send = async (request) => {
        sending.current++;
        try {
            return await request;
        } finally {
            sending.current--;
        }
    };

    const addHabit = async (values) => {
        try {
            const response = await send(api.post("/habits", values));
            const newHabit = withStats(response.data.data);
            setHabits(prev => [newHabit, ...prev]);
            return newHabit;
        } catch (error) {
            console.log("Add habit error:", error.response?.data || error.message);
            return null;
        }
    };

    const updateHabit = async (id, updates) => {
        await waitForSaving(); // the answer has all days, so it must know the last taps
        try {
            const response = await send(api.patch(`/habits/${id}`, updates));
            const updatedHabit = response.data.data;
            setHabits(prev => prev.map(habit => (habit.id === id ? withStats({ ...habit, ...updatedHabit }) : habit)));
            return updatedHabit;
        } catch (error) {
            console.log("Update habit error:", error.response?.data || error.message);
            return null;
        }
    };

    // changes one day on the screen
    const showDay = (id, date, day) => {
        setHabits(prev =>
            prev.map(habit => {
                if (habit.id !== id) return habit;
                const others = (habit.completions || []).filter(c => !c.date.startsWith(date));
                return withStats({ ...habit, completions: day ? [...others, day] : others });
            })
        );
    };

    const getMilestone = (habit, date) => {
        if (!isPlanned(habit, date)) return null;
        const streak = getCurrentStreak({
            ...habit,
            completions: [...(habit.completions || []), { date, completed: true }],
        });
        if (!milestones.includes(streak)) return null;
        return {
            icon: "medal",
            title: `${streak}-Day Streak!`,
            text: `You've completed ${habit.name} ${streak} days in a row!`,
        };
    };

    // the planned habits of a day are all done
    const isDayDone = (date, isDone) => {
        const planned = latestHabits.current.filter((habit) => isPlanned(habit, date));
        return planned.length > 0 && planned.every(isDone);
    };

    // shows the finished day every time the last habit gets done, a second after the tap and when everything
    // is saved. It is over when the user closes it
    const finishDay = async ({ date, point, tappedAt }) => {
        await wait(tappedAt + 1000 - Date.now());
        while (isSheetOpen.current) await wait(100);
        await waitForSaving();
        if (lastTap.current !== tappedAt || !isDayDone(date, (habit) => isCompletedOnDate(habit, date))) return;
        await new Promise((resolve) => setDayDone({ date, point, onClose: resolve }));
    };

    // from now on the popups wait if this is the last habit of today, see app/_layout
    const startLastTap = (habit, date, event) => {
        const isLast = date === today() && isPlanned(habit, date)
            && isDayDone(date, (other) => other.id === habit.id || isCompletedOnDate(other, date));
        if (!isLast) return null;
        const { pageX: x = 195, pageY: y = 600 } = event?.nativeEvent || {}; // VoiceOver and the timer have no finger
        lastTap.current = Date.now();
        setDayDone({});
        return { date, point: { x, y }, tappedAt: lastTap.current };
    };

    // sends only the newest version of the day, one request after another
    const sendDay = async (habit, date, job) => {
        while (!isSame(habit, job.saved, job.newest)) {
            const day = job.newest;
            const response = await api.post(`/habits/${habit.id}/complete`, { date, ...getBody(habit, day) });
            job.saved = day;
            job.awards.push(...(response.data?.unlocked_achievements || []));
        }
    };

    // shows the day at once. While a request is running it only remembers the newest version.
    // returns false when saving failed. added = one more of a count
    const saveDay = async (habit, date, day, { event, added } = {}) => {
        const key = `${habit.id} ${date}`;
        const running = saving.current[key];
        const old = getCompletion(habit, date);
        const job = running || { before: old, saved: old, awards: [] };
        const isDone = !!day?.completed;

        job.newest = day;
        saving.current[key] = job;
        showDay(habit.id, date, day);
        if (date === today()) setLastCheck({ id: habit.id, done: isDone, added });
        if (isDone) job.lastTap = startLastTap(habit, date, event) || job.lastTap;
        if (running) return running.result;

        const save = async () => {
            let milestone = null;
            let saved = true;
            try {
                await sendDay(habit, date, job);
                if (job.saved?.completed && !job.before?.completed) milestone = getMilestone(habit, date);
            } catch (error) {
                console.log("Complete error:", error.response?.data || error.message);
                saved = false;
                showDay(habit.id, date, job.saved); // put it back
                setLastCheck(null);
                showSaveError();
            }
            delete saving.current[key];

            const { lastTap: tap } = job;
            if (tap && saved) await finishDay(tap);
            if (tap && lastTap.current === tap.tappedAt) setDayDone(null);
            const popup = getAwardPopup(job.awards) || milestone;
            if (popup) setAchievementPopup(popup);
            return saved;
        };
        job.result = save();
        return job.result;
    };

    // the newest version of a habit, also when the screen didn't draw the last tap yet
    const getNewest = (id, date) => {
        const habit = latestHabits.current.find((habit) => habit.id === id);
        const job = saving.current[`${id} ${date}`];
        if (!habit || !job) return habit;
        const others = habit.completions.filter((c) => !c.date.startsWith(date));
        return { ...habit, completions: job.newest ? [...others, job.newest] : others };
    };

    // number = how much is done today. More than the goal counts as the goal
    const saveCount = (id, number, event) => {
        const date = today();
        const habit = getNewest(id, date);
        if (!habit) return;
        const old = getProgress(habit, date);
        const progress = Math.min(number, habit.target);
        if (progress < 0 || progress === old) return;

        const added = progress > old;
        const time = new Date().toISOString();
        const day = { date, progress, completed: progress === habit.target, created_at: time };
        if (added) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return saveDay(habit, date, progress > 0 ? day : undefined, { event, added });
    };

    // step is 1 or -1
    const changeCount = (id, step, event) => {
        const habit = getNewest(id, today());
        if (habit) return saveCount(id, getProgress(habit) + step, event);
    };

    // a tap on the check: a check is done or undone, a count goes one up or opens its sheet, and a timer opens.
    // event = the tap, the finished day grows from there
    const completeHabit = (id, event) => {
        const date = today();
        const habit = getNewest(id, date);
        if (!habit) return;
        const type = getType(habit);
        const isDone = isCompletedOnDate(habit, date);

        if (isTyped(habit)) return openCount(id);
        if (type === "metric") return changeCount(id, isDone ? -1 : 1, event);
        if (isDone) return saveDay(habit, date, undefined);
        if (type === "timer") return openPage(`/timer/${id}`);

        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        const time = new Date().toISOString();
        return saveDay(habit, date, { ...getCompletion(habit, date), date, completed: true, created_at: time }, { event });
    };

    // seconds = how long the timer was running, time = when it was over
    const completeTimer = (id, date, seconds, time) => {
        const habit = getNewest(id, date);
        if (!habit) return false;
        const day = { date, completed: true, elapsed_seconds: seconds, created_at: new Date(time).toISOString() };
        return saveDay(habit, date, day);
    };

    const deleteHabit = async (id) => {
        const index = habits.findIndex((habit) => habit.id === id);
        const habit = habits[index];
        setHabits((prev) => prev.filter((habit) => habit.id !== id));
        await waitForSaving();
        try {
            await send(api.delete(`/habits/${id}`));
        } catch (error) {
            console.log("Delete error:", error.response?.data || error.message);
            if (error.response?.status === 404) return; // it was already deleted on another phone
            setHabits((prev) => [...prev.slice(0, index), habit, ...prev.slice(index)]); // put it back
            showSaveError();
        }
    };

    const resetHabit = async (id) => {
        const replaceHabit = (newHabit) =>
            setHabits((prev) => prev.map((habit) => (habit.id === id ? newHabit : habit)));
        const oldHabit = habits.find((habit) => habit.id === id);

        replaceHabit(withStats({ ...oldHabit, completions: [] }));
        await waitForSaving(); // or the last tap comes to the server after the reset
        try {
            await send(api.delete(`/habits/${id}/reset`));
        } catch (error) {
            console.log("Reset habit error:", error.response?.data || error.message);
            replaceHabit(oldHabit);
            showSaveError();
        }
    };

    const clearHabits = async () => {
        try {
            await send(api.delete("/habits/delete-all"));
            setHabits([]);
        } catch (error) {
            console.log("Clear habits error:", error.response?.data || error.message);
            showAlert("Couldn't delete your habits. Try again.");
        }
    };

    return (
        <HabitContext.Provider value={{
            habits,
            loading,
            loadError,
            retryLoading,
            addHabit,
            updateHabit,
            completeHabit,
            changeCount,
            saveCount,
            openedCount,
            openCount,
            completeTimer,
            lastCheck,
            deleteHabit,
            resetHabit,
            clearHabits,
            achievementPopup,
            setAchievementPopup,
            dayDone,
        }}>
            {children}
        </HabitContext.Provider>
    );
};

export const useHabits = () => useContext(HabitContext);

// runs after a tap on a check, but not when a page opens or loads again
export function useOnCheck(play) {
    const { lastCheck } = useHabits();
    const seen = useRef(lastCheck);

    useLayoutEffect(() => {
        if (seen.current === lastCheck) return;
        seen.current = lastCheck;
        if (lastCheck) play(lastCheck);
    }, [lastCheck]);
}
