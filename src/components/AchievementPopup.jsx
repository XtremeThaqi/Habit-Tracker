import {
    View,
    Text,
    StyleSheet
} from "react-native";

import { useEffect } from "react";

import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withSpring,
    runOnJS
} from "react-native-reanimated";

import {
    Gesture,
    GestureDetector
} from "react-native-gesture-handler";

import { colors } from "../theme";


export default function AchievementPopup({
    achievement,
    onClose
}) {

    const y = useSharedValue(-150);
    const x = useSharedValue(0);
    const timer = useSharedValue(100);


    const close = () => {

        y.value = withTiming(-150, {
            duration: 300
        });

        setTimeout(() => {
            onClose?.();
        }, 300);

    };


    useEffect(() => {

        if (!achievement)
            return;


        y.value = withSpring(0);

        timer.value = 100;

        timer.value = withTiming(0, {
            duration: 4000
        });


        const t = setTimeout(() => {
            close();
        }, 4000);


        return () => clearTimeout(t);

    }, [achievement]);



    const pan = Gesture.Pan()

        .onUpdate(e => {

            x.value = e.translationX;

            if (e.translationY < 0)
                y.value = e.translationY;

        })

        .onEnd(() => {

            if (
                Math.abs(x.value) > 80 ||
                y.value < -50
            ) {
                runOnJS(close)();
            }
            else {
                x.value = withSpring(0);
                y.value = withSpring(0);
            }

        });



    const style = useAnimatedStyle(() => ({
        transform: [
            { translateX: x.value },
            { translateY: y.value }
        ]
    }));


    const progress = useAnimatedStyle(() => ({
        width: `${timer.value}%`
    }));


    if (!achievement)
        return null;


    return (

        <GestureDetector gesture={pan}>

            <Animated.View style={[s.box, style]}>

                <Text style={s.icon}>
                    {achievement[0]}
                </Text>


                <View style={s.text}>

                    <Text style={s.title}>
                        {achievement[1]}
                    </Text>

                    <Text style={s.sub}>
                        {achievement[2]}
                    </Text>


                    <View style={s.timer}>
                        <Animated.View
                            style={[
                                s.fill,
                                progress
                            ]}
                        />
                    </View>

                </View>

            </Animated.View>

        </GestureDetector>

    );
}


const s = StyleSheet.create({

    box: {
        position: "absolute",
        top: 55,
        left: 20,
        right: 20,
        backgroundColor: colors.card,
        borderRadius: 22,
        padding: 16,
        flexDirection: "row",
        alignItems: "center",
        zIndex: 999,
        elevation: 15
    },

    icon: {
        fontSize: 34,
        marginRight: 14
    },

    text: {
        flex: 1
    },

    title: {
        color: colors.text,
        fontSize: 17,
        fontWeight: "800"
    },

    sub: {
        color: colors.muted,
        marginTop: 3,
        fontSize: 13
    },

    timer: {
        height: 4,
        backgroundColor: colors.card2,
        marginTop: 12,
        overflow: "hidden"
    },

    fill: {
        height: 4,
        backgroundColor: colors.accent
    }

});