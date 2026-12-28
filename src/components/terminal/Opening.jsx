import { memo, useEffect, useMemo, useState } from "react";
import { View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { addTimes, getFirstLines, getHabitLines, getServices } from "./bootLog";
import { useFirstName } from "./Prompt";
import Text from "../Text";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import { useHabits } from "../../context/HabitContext";
import { createStyles } from "../../utils/createStyles";
import { getLastCheckOff, getShortDay, getTime, isCompletedOnDate, isPlanned, today } from "../../utils/dates";
import { DEFAULT_TIME, getDailyReminder } from "../../utils/notifications";

const BLACK = 220; // all times are in ms
const MAX_WAIT = 1500; // for the habits
const SERVICES = 620;
const LINE = 15; // height
const LETTER = 6.9; // width

// the time since the start, changes with every frame
function useTime() {
    const [time, setTime] = useState(0);

    useEffect(() => {
        const start = Date.now();
        let frame;
        const next = () => {
            setTime(Date.now() - start);
            frame = requestAnimationFrame(next);
        };
        next();
        return () => cancelAnimationFrame(frame);
    }, []);

    return time;
}

const LogLine = memo(function LogLine({ line, columns }) {
    const s = useStyles();
    const start = line.ok ? 9 : 11; // letters before the text
    const text = line.text.slice(0, columns - start).replace(/ /g, "\u00A0"); // all spaces stay

    return (
        <Text style={[s.line, line.ok && s.service]} numberOfLines={1} ellipsizeMode="clip" allowFontScaling={false}>
            {line.ok
                ? <>[{"\u00A0\u00A0"}<Text style={s.ok}>OK</Text>{"\u00A0\u00A0"}] </>
                : <Text style={s.time}>[{line.time}] </Text>}
            <Text style={line.red && s.red}>{text}</Text>
        </Text>
    );
});

function Login({ time }) {
    const s = useStyles();
    const name = useFirstName();
    const { habits, loading, loadError } = useHabits();
    const last = getLastCheckOff(habits);
    const planned = habits.filter((habit) => isPlanned(habit));
    const open = planned.filter((habit) => !isCompletedOnDate(habit, today())).length;

    let waiting = `${open} ${open === 1 ? "habit is" : "habits are"} waiting for you.`;
    if (open === 0) waiting = "All habits are done.";
    if (planned.length === 0) waiting = "Nothing planned today.";
    if (habits.length === 0) waiting = "No habits yet.";

    return (
        <View style={s.login}>
            <Text style={s.loginText}>habit login: {name.slice(0, Math.ceil((time / 260) * name.length))}</Text>
            {time > 300 && (
                <>
                    <Text style={[s.loginText, s.password]}>password: ********</Text>
                    {last && <Text style={s.loginText}>last login: {getShortDay(last)} {getTime(last)}</Text>}
                    {!loading && !loadError && <Text style={s.loginText}>{waiting}</Text>}
                </>
            )}
        </View>
    );
}

// boots like Linux: the log rushes past, the services start, and then the login.
// Not for the first time today it is only the login
export default function Opening({ isFull, onEnd }) {
    const s = useStyles();
    const name = useFirstName();
    const { user } = useAuth();
    const { habits, loading, loadError } = useHabits();
    const { top, bottom } = useSafeAreaInsets();
    const { width, height } = useWindowDimensions();
    const time = useTime();
    const [reminder, setReminder] = useState({ on: false, time: DEFAULT_TIME });
    const [awards, setAwards] = useState(null);
    const [boot, setBoot] = useState(null); // when the habits are there, or it waited long enough

    const columns = Math.floor((width - 22) / LETTER);
    const rows = Math.floor((height - top - 9 - bottom - 30) / LINE);

    useEffect(() => {
        if (!isFull) return;
        getDailyReminder().then(setReminder);
        api.get("/achievements").then((response) => setAwards(response.data.data)).catch(() => {});
    }, []);

    if (isFull && !boot && time > BLACK && (!loading || time > MAX_WAIT)) {
        const loaded = !loading && !loadError;
        setBoot({ at: time, loaded, lines: loaded ? getHabitLines(habits, columns) : [] });
    }

    const firstLines = getFirstLines(name, reminder);
    const { log, services } = useMemo(() => {
        const lines = [...firstLines, ...(boot?.lines || [])];
        if (awards) lines.push({ text: `awards: ${awards.filter((award) => award.unlocked_at).length} of ${awards.length} unlocked` });
        if (loadError) lines.push({ text: "network: offline", red: true });
        lines.push({ text: "init: starting services" });
        return { log: addTimes(lines), services: getServices({ user: user && name, reminder, online: boot?.loaded, habits: boot?.loaded ? habits : [] }) };
    }, [boot, awards, reminder, loadError, name, user]);

    const logTime = habits.length && boot?.loaded ? 1250 : 400;
    const servicesAt = boot ? boot.at + logTime : Infinity;
    const loginAt = isFull ? servicesAt + SERVICES + 160 : 0;
    const isOver = time > loginAt + (isFull ? 990 : 800);

    useEffect(() => {
        if (isOver) onEnd();
    }, [isOver]);

    if (time >= loginAt) return <View style={s.screen}><View style={{ height: top + 13 }} /><Login time={time - loginAt} /></View>;

    // faster and faster
    const waitingLines = Math.min(firstLines.length, Math.floor((time - BLACK) / 60));
    const logLines = boot ? Math.floor(log.length * Math.min(1, (time - boot.at) / logTime) ** 1.25) : 0;
    const serviceLines = Math.floor(services.length * Math.max(0, (time - servicesAt) / SERVICES));
    const count = Math.max(0, waitingLines, logLines);
    const lines = [...log.slice(0, count), ...services.slice(0, serviceLines)];
    const hidden = Math.max(0, lines.length - rows);

    return (
        <View style={s.screen}>
            <View style={[s.log, { marginTop: top + 9 }]}>
                {lines.slice(hidden).map((line, i) => <LogLine key={hidden + i} line={line} columns={columns} />)}
            </View>
            <Text style={[s.skip, { bottom: Math.max(16, bottom) }]}>Tap to skip</Text>
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    screen: {
        flex: 1,
        backgroundColor: colors.boot,
    },

    log: {
        marginLeft: 14,
        marginRight: 8,
    },

    line: {
        color: colors.soft,
        fontFamily: fonts.regular,
        fontSize: 11.5,
        lineHeight: LINE,
    },

    time: {
        color: colors.bootTime,
    },

    ok: {
        color: colors.accent,
        fontFamily: fonts.bold,
    },

    service: {
        textTransform: "none",
    },

    red: {
        color: colors.danger,
    },

    login: {
        paddingHorizontal: 20,
    },

    loginText: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 26,
    },

    password: {
        marginBottom: 26,
    },

    skip: {
        position: "absolute",
        right: 16,
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 13,
    },
}));
