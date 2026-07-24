import {
    View,
    Text,
    Pressable,
    StyleSheet,
} from "react-native";

import { useState } from "react";
import { colors } from "../theme";


export default function Heatmap({ history = {} }) {
    const today = new Date();
    const [date, setDate] = useState(today);
    const year = date.getFullYear();
    const month = date.getMonth();


    const monthName = date.toLocaleString(
        "default",
        {
            month: "short",
        }
    );

    const daysInMonth = new Date(
        year,
        month + 1,
        0
    ).getDate();

    const firstDay = new Date(
        year,
        month,
        1
    ).getDay();

    const changeMonth = (amount) => {

        setDate(
            new Date(
                year,
                month + amount,
                1
            )
        );

    };

    const formatDate = (day) => {
        const m = String(month + 1)
            .padStart(2, "0");

        const d = String(day)
            .padStart(2, "0");


        return `${year}-${m}-${d}`;

    };

    const hasActivityInMonth = (y, m) => {
        return Object.keys(history).some(date => {
            const d = new Date(date);

            return (
                d.getFullYear() === y &&
                d.getMonth() === m &&
                history[date]
            );
        });
    };

    const canGoBack = () => {
        const previous = new Date(year, month - 1, 1);

        return hasActivityInMonth(
            previous.getFullYear(),
            previous.getMonth()
        );
    };

    const canGoForward = () => {
        const next = new Date(year, month + 1, 1);

        return (
            next <= today
        );
    };

    const isToday = (day) => {
        const current = new Date();
        return (
            current.getDate() === day &&
            current.getMonth() === month &&
            current.getFullYear() === year
        );
    };

    return (
        <View>
            <View style={s.header}>
                <Pressable
                    disabled={!canGoBack()}
                    onPress={() => changeMonth(-1)}
                >
                    <Text
                        style={[
                            s.arrow,
                            !canGoBack() && s.disabled
                        ]}
                    >
                        ‹
                    </Text>
                </Pressable>

                <Text style={s.month}>
                    {monthName} {year}
                </Text>

                <Pressable
                    disabled={!canGoForward()}
                    onPress={() => changeMonth(1)}
                >
                    <Text
                        style={[
                            s.arrow,
                            !canGoForward() && s.disabled
                        ]}
                    >
                        ›
                    </Text>
                </Pressable>
            </View>

            <View style={s.week}>

                {
                    [
                        "S",
                        "M",
                        "T",
                        "W",
                        "T",
                        "F",
                        "S",
                    ].map((x, i) => (

                        <Text
                            key={i}
                            style={s.weekText}
                        >
                            {x}
                        </Text>

                    ))
                }

            </View>



            <View style={s.calendar}>


                {
                    Array.from({
                        length: firstDay
                    }).map((_, i) => (

                        <View
                            key={`empty-${i}`}
                            style={s.empty}
                        />

                    ))
                }



                {
                    Array.from({
                        length: daysInMonth
                    }).map((_, i) => {
                        const day = i + 1;
                        const key = formatDate(day);
                        return (
                            <View
                                key={key}
                                style={[
                                    s.dot,
                                    history[key] && s.completed,
                                    isToday(day) && s.today,
                                ]}
                            />
                        );
                    })
                }
            </View>
        </View>
    );

}



const s = StyleSheet.create({

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12,
    },


    month: {
        color: colors.text,
        fontSize: 15,
        fontWeight: "700",
    },


    arrow: {
        color: colors.accent,
        fontSize: 28,
        fontWeight: "600",
        paddingHorizontal: 10,
    },


    week: {
        flexDirection: "row",
        marginBottom: 8,
    },

    weekText: {
        width: 22,
        textAlign: "center",
        color: colors.muted,
        fontSize: 10,
        fontWeight: "600",
    },

    calendar: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 5,
    },

    empty: {
        width: 22,
        height: 22,
    },

    dot: {
        width: 22,
        height: 22,
        borderRadius: 7,
        backgroundColor: colors.card2,
    },

    completed: {
        backgroundColor: colors.green,
    },

    disabled: {
        opacity: 0.25,
    },

});