import Button from "./Button";
import CountBar from "./CountBar";
import { useHabits } from "../context/HabitContext";
import { useLook } from "../context/LookContext";
import { useMinutesLeft } from "../context/TimerContext";
import { isCompletedOnDate, isPlanned, today } from "../utils/dates";
import { getProgress, getType, inMinutes } from "../utils/goals";

// the button at the bottom of Details. A count has - and +
export default function TodayButton({ habit, style }) {
    const { textSwitch } = useLook().look;
    const { completeHabit, changeCount, openCount } = useHabits();
    const minutesLeft = useMinutesLeft(habit);
    const type = getType(habit);
    const done = isCompletedOnDate(habit, today());
    const isOff = !isPlanned(habit) && !done;

    // on a day off the first glass comes from the button
    if (type === "metric" && (!isOff || getProgress(habit) > 0)) {
        return (
            <CountBar
                habit={habit}
                style={style}
                onStep={(step, event) => changeCount(habit.id, step, event)}
                onType={() => openCount(habit.id)}
            />
        );
    }

    let title = "Mark today as done";
    if (type === "timer") title = minutesLeft ? `Go on, ${inMinutes(minutesLeft)} left` : `Start ${inMinutes(habit.target)}`;
    if (isOff && !minutesLeft) title = "Rest day. Do it anyway";
    if (done) title = textSwitch ? "[x] done today, undo" : "Done today";

    return (
        <Button
            style={style}
            title={title}
            icon={done && !textSwitch ? "check" : null}
            outline={textSwitch ? done || isOff : !done}
            onPress={(event) => completeHabit(habit.id, event)}
        />
    );
}
