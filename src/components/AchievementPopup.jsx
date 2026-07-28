import {
    View,
    Text,
    StyleSheet,
} from "react-native";

import {
    useEffect,
} from "react";

import {
    colors,
} from "../theme";

import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withSpring,
    runOnJS,
} from "react-native-reanimated";

import {
    Gesture,
    GestureDetector,
} from "react-native-gesture-handler";

export default function AchievementPopup({
    achievement,
    onClose,
}) {
    const y =
        useSharedValue(-150);

    const x =
        useSharedValue(0);

    const progress =
        useSharedValue(100);

    const close = () => {
        y.value =
            withTiming(
                -150,
                {
                    duration: 300,
                }
            );

        setTimeout(
            () => {
                onClose?.();
            },
            300
        );
    };

    useEffect(() => {
        if (!achievement) {
            return;
        }

        x.value = 0;

        y.value =
            withSpring(
                0
            );

        progress.value = 100;

        progress.value =
            withTiming(
                0,
                {
                    duration: 4000,
                }
            );

        const timeout =
            setTimeout(
                close,
                4000
            );

        return () =>
            clearTimeout(
                timeout
            );
    }, [
        achievement,
    ]);

    const pan =
        Gesture.Pan()
            .onUpdate(
                event => {
                    x.value =
                        event.translationX;

                    if (
                        event.translationY < 0
                    ) {
                        y.value =
                            event.translationY;
                    }
                }
            )
            .onEnd(
                () => {
                    if (
                        Math.abs(
                            x.value
                        ) > 80 ||
                        y.value < -50
                    ) {
                        runOnJS(
                            close
                        )();
                    } else {
                        x.value =
                            withSpring(0);

                        y.value =
                            withSpring(0);
                    }
                }
            );

    const popupStyle =
        useAnimatedStyle(
            () => ({
                transform: [
                    {
                        translateX:
                            x.value,
                    },
                    {
                        translateY:
                            y.value,
                    },
                ],
            })
        );

    const progressStyle =
        useAnimatedStyle(
            () => ({
                width:
                    `${progress.value}%`,
            })
        );

    if (!achievement) {
        return null;
    }

    // Supports both arrays and backend objects.
    const icon =
        Array.isArray(
            achievement
        )
            ? achievement[0]
            : (
                achievement.icon ||
                achievement.emoji ||
                "🏆"
            );

    const title =
        Array.isArray(
            achievement
        )
            ? achievement[1]
            : (
                achievement.title ||
                achievement.name ||
                "Achievement Unlocked"
            );

    const description =
        Array.isArray(
            achievement
        )
            ? achievement[2]
            : (
                achievement.description ||
                achievement.message ||
                "Great work!"
            );

    return (
        <GestureDetector
            gesture={pan}
        >
            <Animated.View
                style={[
                    s.box,
                    popupStyle,
                ]}
            >
                <Text
                    style={s.icon}
                >
                    {icon}
                </Text>

                <View
                    style={s.text}
                >
                    <Text
                        style={s.title}
                        numberOfLines={1}
                    >
                        {title}
                    </Text>

                    <Text
                        style={s.sub}
                        numberOfLines={2}
                    >
                        {description}
                    </Text>

                    <View
                        style={s.timer}
                    >
                        <Animated.View
                            style={[
                                s.fill,
                                progressStyle,
                            ]}
                        />
                    </View>
                </View>
            </Animated.View>
        </GestureDetector>
    );
}

const s =
    StyleSheet.create({
        box: {
            position:
                "absolute",

            top:
                55,

            left:
                20,

            right:
                20,

            minHeight:
                92,

            backgroundColor:
                colors.cardSecondary,

            borderRadius:
                22,

            borderWidth:
                1,

            borderColor:
                colors.borderSoft,

            padding:
                16,

            flexDirection:
                "row",

            alignItems:
                "center",

            zIndex:
                999,

            elevation:
                15,

            shadowColor:
                "#000",

            shadowOpacity:
                0.45,

            shadowRadius:
                18,

            shadowOffset: {
                width: 0,
                height: 8,
            },
        },

        icon: {
            fontSize:
                34,

            marginRight:
                14,
        },

        text: {
            flex:
                1,

            minWidth:
                0,
        },

        title: {
            color:
                colors.text,

            fontSize:
                17,

            fontWeight:
                "800",
        },

        sub: {
            color:
                colors.muted,

            marginTop:
                3,

            fontSize:
                13,

            lineHeight:
                18,
        },

        timer: {
            height:
                4,

            backgroundColor:
                colors.borderSoft,

            borderRadius:
                2,

            marginTop:
                12,

            overflow:
                "hidden",
        },

        fill: {
            height:
                "100%",

            backgroundColor:
                colors.accent,

            borderRadius:
                2,
        },
    });