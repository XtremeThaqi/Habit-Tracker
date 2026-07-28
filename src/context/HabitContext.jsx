import {
    useState,
} from "react";

import {
    View,
    Text,
    Pressable,
    StyleSheet,
    Modal,
    TouchableWithoutFeedback,
    ScrollView,
} from "react-native";

import {
    router,
} from "expo-router";

import {
    Ionicons,
} from "@expo/vector-icons";

import Screen
    from "../../src/components/Screen";

import {
    colors,
} from "../../src/theme";

import TodayView
    from "../../src/views/TodayView";

const MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];

const WEEKDAYS = [
    "MON",
    "TUE",
    "WED",
    "THU",
    "FRI",
    "SAT",
    "SUN",
];

export default function Home() {
    const [
        dateRange,
        setDateRange,
    ] = useState(
        "today"
    );

    const [
        showType,
        setShowType,
    ] = useState(
        "all"
    );

    const [
        filterStatus,
        setFilterStatus,
    ] = useState(
        "all"
    );

    const [
        sortBy,
        setSortBy,
    ] = useState(
        "time"
    );

    const [
        sortDirection,
        setSortDirection,
    ] = useState(
        "asc"
    );

    const [
        menuVisible,
        setMenuVisible,
    ] = useState(
        false
    );

    const [
        customDate,
        setCustomDate,
    ] = useState(
        new Date()
    );

    const [
        calendarVisible,
        setCalendarVisible,
    ] = useState(
        false
    );

    const [
        calMonth,
        setCalMonth,
    ] = useState(
        new Date().getMonth()
    );

    const [
        calYear,
        setCalYear,
    ] = useState(
        new Date()
            .getFullYear()
    );

    const generateCalendarDays =
        (
            year,
            month
        ) => {
            const first =
                new Date(
                    year,
                    month,
                    1
                );

            const last =
                new Date(
                    year,
                    month + 1,
                    0
                );

            let offset =
                first.getDay();

            offset =
                offset === 0
                    ? 6
                    : offset - 1;

            const days = [];

            for (
                let i = 0;
                i < offset;
                i++
            ) {
                days.push(
                    null
                );
            }

            for (
                let i = 1;
                i <=
                last.getDate();
                i++
            ) {
                days.push(i);
            }

            return days;
        };

    const handleDateSelect =
        day => {
            if (!day) {
                return;
            }

            const newDate =
                new Date(
                    calYear,
                    calMonth,
                    day
                );

            setCustomDate(
                newDate
            );

            setDateRange(
                "custom"
            );

            setCalendarVisible(
                false
            );
        };

    const changeCalendarMonth =
        delta => {
            let newMonth =
                calMonth +
                delta;

            let newYear =
                calYear;

            if (
                newMonth > 11
            ) {
                newMonth = 0;

                newYear++;
            }

            if (
                newMonth < 0
            ) {
                newMonth = 11;

                newYear--;
            }

            setCalMonth(
                newMonth
            );

            setCalYear(
                newYear
            );
        };

    const openDatePicker =
        () => {
            setMenuVisible(
                false
            );

            setTimeout(
                () => {
                    setCalendarVisible(
                        true
                    );
                },
                150
            );
        };

    const toggleNameSort =
        () => {
            if (
                sortBy ===
                "name"
            ) {
                setSortDirection(
                    previous =>
                        previous ===
                            "asc"
                            ? "desc"
                            : "asc"
                );
            } else {
                setSortBy(
                    "name"
                );

                setSortDirection(
                    "asc"
                );
            }

            setMenuVisible(
                false
            );
        };

    return (
        <Screen>
            <View
                style={
                    s.headerRow
                }
            >
                <View
                    style={
                        s.leftGroup
                    }
                >
                    <Text
                        style={
                            s.kicker
                        }
                    >
                        YOUR ROUTINES
                    </Text>

                    <Text
                        style={
                            s.title
                        }
                    >
                        Habits
                    </Text>
                </View>

                <View
                    style={
                        s.rightGroup
                    }
                >
                    <Pressable
                        style={
                            s.rightButtons
                        }
                        onPress={() =>
                            setMenuVisible(
                                previous =>
                                    !previous
                            )
                        }
                    >
                        <Ionicons
                            name={
                                "ellipsis-horizontal"
                            }
                            size={
                                28
                            }
                            color={
                                colors.text
                            }
                        />
                    </Pressable>

                    <Pressable
                        style={
                            s.rightButtons
                        }
                        onPress={() =>
                            router.push(
                                "/create"
                            )
                        }
                    >
                        <Ionicons
                            name={
                                "add"
                            }
                            size={
                                28
                            }
                            color={
                                colors.text
                            }
                        />
                    </Pressable>
                </View>
            </View>

            <Modal
                transparent
                visible={
                    menuVisible
                }
                animationType={
                    "fade"
                }
                onRequestClose={() =>
                    setMenuVisible(
                        false
                    )
                }
            >
                <TouchableWithoutFeedback
                    onPress={() =>
                        setMenuVisible(
                            false
                        )
                    }
                >
                    <View
                        style={
                            s.menuOverlay
                        }
                    >
                        <TouchableWithoutFeedback>
                            <View
                                style={
                                    s.menuContainer
                                }
                            >
                                <ScrollView
                                    showsVerticalScrollIndicator={
                                        false
                                    }
                                    contentContainerStyle={
                                        s.menuScrollContent
                                    }
                                >
                                    <Text
                                        style={
                                            s.menuSectionTitle
                                        }
                                    >
                                        Date
                                    </Text>

                                    <Pressable
                                        style={
                                            s.menuItem
                                        }
                                        onPress={() => {
                                            setDateRange(
                                                "today"
                                            );

                                            setMenuVisible(
                                                false
                                            );
                                        }}
                                    >
                                        {
                                            dateRange ===
                                                "today"
                                                ? (
                                                    <Ionicons
                                                        name={
                                                            "checkmark"
                                                        }
                                                        size={
                                                            20
                                                        }
                                                        color={
                                                            colors.text
                                                        }
                                                        style={
                                                            s.checkMark
                                                        }
                                                    />
                                                )
                                                : (
                                                    <View
                                                        style={
                                                            s.checkMarkEmpty
                                                        }
                                                    />
                                                )
                                        }

                                        <Text
                                            style={
                                                s.menuItemText
                                            }
                                        >
                                            Today
                                        </Text>
                                    </Pressable>

                                    <Pressable
                                        style={
                                            s.menuItem
                                        }
                                        onPress={
                                            openDatePicker
                                        }
                                    >
                                        {
                                            dateRange ===
                                                "custom"
                                                ? (
                                                    <Ionicons
                                                        name={
                                                            "checkmark"
                                                        }
                                                        size={
                                                            20
                                                        }
                                                        color={
                                                            colors.text
                                                        }
                                                        style={
                                                            s.checkMark
                                                        }
                                                    />
                                                )
                                                : (
                                                    <View
                                                        style={
                                                            s.checkMarkEmpty
                                                        }
                                                    />
                                                )
                                        }

                                        <Text
                                            style={
                                                s.menuItemText
                                            }
                                        >
                                            Select Date
                                        </Text>
                                    </Pressable>

                                    <View
                                        style={
                                            s.divider
                                        }
                                    />

                                    <Text
                                        style={
                                            s.menuSectionTitle
                                        }
                                    >
                                        Filter
                                    </Text>

                                    {
                                        [
                                            [
                                                "uncompleted",
                                                "Uncompleted",
                                            ],
                                            [
                                                "completed",
                                                "Completed",
                                            ],
                                            [
                                                "all",
                                                "All",
                                            ],
                                        ].map(
                                            (
                                                [
                                                    value,
                                                    label,
                                                ]
                                            ) => (
                                                <Pressable
                                                    key={
                                                        value
                                                    }
                                                    style={
                                                        s.menuItem
                                                    }
                                                    onPress={() => {
                                                        setFilterStatus(
                                                            value
                                                        );

                                                        setMenuVisible(
                                                            false
                                                        );
                                                    }}
                                                >
                                                    {
                                                        filterStatus ===
                                                            value
                                                            ? (
                                                                <Ionicons
                                                                    name={
                                                                        "checkmark"
                                                                    }
                                                                    size={
                                                                        20
                                                                    }
                                                                    color={
                                                                        colors.text
                                                                    }
                                                                    style={
                                                                        s.checkMark
                                                                    }
                                                                />
                                                            )
                                                            : (
                                                                <View
                                                                    style={
                                                                        s.checkMarkEmpty
                                                                    }
                                                                />
                                                            )
                                                    }

                                                    <Text
                                                        style={
                                                            s.menuItemText
                                                        }
                                                    >
                                                        {
                                                            label
                                                        }
                                                    </Text>
                                                </Pressable>
                                            )
                                        )
                                    }

                                    <View
                                        style={
                                            s.divider
                                        }
                                    />

                                    <Text
                                        style={
                                            s.menuSectionTitle
                                        }
                                    >
                                        Sort
                                    </Text>

                                    <Pressable
                                        style={
                                            s.menuItem
                                        }
                                        onPress={() => {
                                            setSortBy(
                                                "time"
                                            );

                                            setMenuVisible(
                                                false
                                            );
                                        }}
                                    >
                                        {
                                            sortBy ===
                                                "time"
                                                ? (
                                                    <Ionicons
                                                        name={
                                                            "checkmark"
                                                        }
                                                        size={
                                                            20
                                                        }
                                                        color={
                                                            colors.text
                                                        }
                                                        style={
                                                            s.checkMark
                                                        }
                                                    />
                                                )
                                                : (
                                                    <View
                                                        style={
                                                            s.checkMarkEmpty
                                                        }
                                                    />
                                                )
                                        }

                                        <View>
                                            <Text
                                                style={
                                                    s.menuItemText
                                                }
                                            >
                                                Time of completion
                                            </Text>

                                            <Text
                                                style={
                                                    s.menuSubText
                                                }
                                            >
                                                Most recent first
                                            </Text>
                                        </View>
                                    </Pressable>

                                    <Pressable
                                        style={
                                            s.menuItem
                                        }
                                        onPress={
                                            toggleNameSort
                                        }
                                    >
                                        {
                                            sortBy ===
                                                "name"
                                                ? (
                                                    <Ionicons
                                                        name={
                                                            "checkmark"
                                                        }
                                                        size={
                                                            20
                                                        }
                                                        color={
                                                            colors.text
                                                        }
                                                        style={
                                                            s.checkMark
                                                        }
                                                    />
                                                )
                                                : (
                                                    <View
                                                        style={
                                                            s.checkMarkEmpty
                                                        }
                                                    />
                                                )
                                        }

                                        <View>
                                            <Text
                                                style={
                                                    s.menuItemText
                                                }
                                            >
                                                Name
                                            </Text>

                                            <Text
                                                style={
                                                    s.menuSubText
                                                }
                                            >
                                                {
                                                    sortBy ===
                                                        "name"
                                                        ? (
                                                            sortDirection ===
                                                                "asc"
                                                                ? "A–Z · Tap again for Z–A"
                                                                : "Z–A · Tap again for A–Z"
                                                        )
                                                        : "A–Z"
                                                }
                                            </Text>
                                        </View>
                                    </Pressable>
                                </ScrollView>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            <Modal
                transparent
                visible={
                    calendarVisible
                }
                animationType={
                    "slide"
                }
                onRequestClose={() =>
                    setCalendarVisible(
                        false
                    )
                }
            >
                <TouchableWithoutFeedback
                    onPress={() =>
                        setCalendarVisible(
                            false
                        )
                    }
                >
                    <View
                        style={
                            s.calOverlay
                        }
                    >
                        <TouchableWithoutFeedback>
                            <View
                                style={
                                    s.calContainer
                                }
                            >
                                <View
                                    style={
                                        s.calHeader
                                    }
                                >
                                    <Pressable
                                        onPress={() =>
                                            setCalendarVisible(
                                                false
                                            )
                                        }
                                    >
                                        <Ionicons
                                            name={
                                                "close"
                                            }
                                            size={
                                                28
                                            }
                                            color={
                                                colors.text
                                            }
                                        />
                                    </Pressable>

                                    <Text
                                        style={
                                            s.calTitle
                                        }
                                    >
                                        Select Date
                                    </Text>

                                    <View
                                        style={{
                                            width: 28,
                                        }}
                                    />
                                </View>

                                <View
                                    style={
                                        s.calMonthNav
                                    }
                                >
                                    <Text
                                        style={
                                            s.calMonthText
                                        }
                                    >
                                        {
                                            MONTHS[
                                            calMonth
                                            ]
                                        }{" "}
                                        {
                                            calYear
                                        }
                                    </Text>

                                    <View
                                        style={
                                            s.calendarArrows
                                        }
                                    >
                                        <Pressable
                                            onPress={() =>
                                                changeCalendarMonth(
                                                    -1
                                                )
                                            }
                                        >
                                            <Ionicons
                                                name={
                                                    "chevron-back"
                                                }
                                                size={
                                                    24
                                                }
                                                color={
                                                    colors.text
                                                }
                                            />
                                        </Pressable>

                                        <Pressable
                                            onPress={() =>
                                                changeCalendarMonth(
                                                    1
                                                )
                                            }
                                        >
                                            <Ionicons
                                                name={
                                                    "chevron-forward"
                                                }
                                                size={
                                                    24
                                                }
                                                color={
                                                    colors.text
                                                }
                                            />
                                        </Pressable>
                                    </View>
                                </View>

                                <View
                                    style={
                                        s.calGrid
                                    }
                                >
                                    {
                                        WEEKDAYS.map(
                                            day => (
                                                <Text
                                                    key={
                                                        day
                                                    }
                                                    style={
                                                        s.calWeekday
                                                    }
                                                >
                                                    {
                                                        day
                                                    }
                                                </Text>
                                            )
                                        )
                                    }

                                    {
                                        generateCalendarDays(
                                            calYear,
                                            calMonth
                                        ).map(
                                            (
                                                day,
                                                index
                                            ) => {
                                                const selected =
                                                    day &&
                                                    day ===
                                                    customDate.getDate() &&
                                                    calMonth ===
                                                    customDate.getMonth() &&
                                                    calYear ===
                                                    customDate.getFullYear();

                                                return (
                                                    <Pressable
                                                        key={
                                                            index
                                                        }
                                                        disabled={
                                                            !day
                                                        }
                                                        style={[
                                                            s.calDay,

                                                            selected &&
                                                            s.calDaySelected,
                                                        ]}
                                                        onPress={() =>
                                                            handleDateSelect(
                                                                day
                                                            )
                                                        }
                                                    >
                                                        <Text
                                                            style={[
                                                                s.calDayText,

                                                                selected &&
                                                                s.calDayTextSelected,
                                                            ]}
                                                        >
                                                            {
                                                                day ||
                                                                ""
                                                            }
                                                        </Text>
                                                    </Pressable>
                                                );
                                            }
                                        )
                                    }
                                </View>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            <View
                style={
                    s.listContainer
                }
            >
                <TodayView
                    dateRange={
                        dateRange
                    }
                    showType={
                        showType
                    }
                    filterStatus={
                        filterStatus
                    }
                    sortBy={
                        sortBy
                    }
                    sortDirection={
                        sortDirection
                    }
                    customDate={
                        customDate
                    }
                />
            </View>
        </Screen>
    );

}

const s =
    StyleSheet.create({
        headerRow: {
            flexDirection:
                "row",

            alignItems:
                "center",

            justifyContent:
                "space-between",

            paddingHorizontal:
                20,

            paddingVertical:
                16,

            zIndex:
                10,
        },

        leftGroup: {
            flex: 1,
        },

        kicker: {
            color:
                colors.accent,

            fontWeight:
                "800",

            fontSize:
                11,

            letterSpacing:
                1,
        },

        title: {
            color:
                colors.text,

            fontSize:
                34,

            fontWeight:
                "800",

            letterSpacing:
                -1,
        },

        rightGroup: {
            flexDirection:
                "row",

            alignItems:
                "center",

            gap:
                12,
        },

        rightButtons: {
            width:
                44,

            height:
                44,

            borderRadius:
                22,

            backgroundColor:
                colors.card,

            borderWidth:
                1,

            borderColor:
                colors.border,

            alignItems:
                "center",

            justifyContent:
                "center",
        },

        listContainer: {
            flex: 1,
        },

        menuOverlay: {
            flex: 1,

            backgroundColor:
                "rgba(0,0,0,0.6)",

            alignItems:
                "center",

            paddingTop:
                120,
        },

        menuContainer: {
            width:
                "65%",

            maxHeight:
                "65%",

            backgroundColor:
                colors.card,

            borderRadius:
                26,

            paddingHorizontal:
                20,

            paddingVertical:
                10,

            shadowColor:
                "#000",

            shadowOpacity:
                0.5,

            shadowRadius:
                30,

            elevation:
                20,
        },

        menuScrollContent: {
            paddingBottom:
                10,
        },

        menuSectionTitle: {
            color:
                colors.muted,

            fontSize:
                13,

            fontWeight:
                "600",

            marginTop:
                10,

            marginBottom:
                6,
        },

        menuItem: {
            flexDirection:
                "row",

            alignItems:
                "center",

            paddingVertical:
                10,
        },

        checkMark: {
            marginRight:
                16,
        },

        checkMarkEmpty: {
            width:
                20,

            marginRight:
                16,
        },

        menuItemText: {
            color:
                colors.text,

            fontSize:
                17,

            fontWeight:
                "400",
        },

        menuSubText: {
            color:
                colors.muted,

            fontSize:
                12,

            marginTop:
                2,
        },

        divider: {
            height:
                1,

            backgroundColor:
                colors.borderSoft,

            marginVertical:
                6,
        },

        calOverlay: {
            flex: 1,

            backgroundColor:
                "rgba(0,0,0,0.6)",

            justifyContent:
                "flex-end",
        },

        calContainer: {
            backgroundColor:
                colors.cardSecondary,

            borderTopLeftRadius:
                24,

            borderTopRightRadius:
                24,

            padding:
                20,

            paddingBottom:
                35,
        },

        calHeader: {
            flexDirection:
                "row",

            justifyContent:
                "space-between",

            alignItems:
                "center",

            marginBottom:
                20,
        },

        calTitle: {
            color:
                colors.text,

            fontSize:
                17,

            fontWeight:
                "700",
        },

        calMonthNav: {
            flexDirection:
                "row",

            justifyContent:
                "space-between",

            alignItems:
                "center",

            marginBottom:
                20,
        },

        calMonthText: {
            color:
                colors.text,

            fontSize:
                20,

            fontWeight:
                "600",
        },

        calendarArrows: {
            flexDirection:
                "row",

            gap:
                16,
        },

        calGrid: {
            flexDirection:
                "row",

            flexWrap:
                "wrap",
        },

        calWeekday: {
            width:
                "14.28%",

            textAlign:
                "center",

            color:
                colors.muted,

            fontSize:
                13,

            fontWeight:
                "600",

            marginBottom:
                16,
        },

        calDay: {
            width:
                "14.28%",

            height:
                46,

            alignItems:
                "center",

            justifyContent:
                "center",

            marginBottom:
                4,
        },

        calDaySelected: {
            backgroundColor:
                colors.text,

            borderRadius:
                23,
        },

        calDayText: {
            color:
                colors.text,

            fontSize:
                17,
        },

        calDayTextSelected: {
            color:
                colors.bg,

            fontWeight:
                "bold",
        },
    });

