import {
    View,
    Text,
    Pressable,
    StyleSheet,
} from "react-native";

import { router } from "expo-router";

import { useHabits } from "../src/context/HabitContext";
import { colors } from "../src/theme";


export default function Welcome() {

    const { setOnboarded } = useHabits();


    const go = async () => {
        await setOnboarded();
        router.replace("/create");
    };


    return (
        <View style={s.page}>

            <View style={s.mark}>
                <Text style={s.icon}>
                    ✓
                </Text>
            </View>


            <Text style={s.title}>
                Make every day{"\n"}
                count.
            </Text>


            <Text style={s.copy}>
                A quiet space for the routines that make you feel your best.
            </Text>


            <Pressable
                style={s.button}
                onPress={go}
            >
                <Text style={s.buttonText}>
                    Get Started
                </Text>
            </Pressable>

        </View>
    );
}



const s = StyleSheet.create({

    page: {
        flex: 1,
        backgroundColor: colors.bg,
        alignItems: "center",
        justifyContent: "center",
        padding: 28,
    },


    mark: {
        width: 88,
        height: 88,
        borderRadius: 28,
        backgroundColor: colors.accent,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 32,
    },


    icon: {
        fontSize: 46,
        color: "#fff",
        fontWeight: "700",
    },


    title: {
        color: colors.text,
        fontSize: 36,
        fontWeight: "700",
        letterSpacing: -1.2,
        textAlign: "center",
    },


    copy: {
        color: colors.muted,
        fontSize: 17,
        lineHeight: 24,
        textAlign: "center",
        marginTop: 18,
        maxWidth: 290,
    },


    button: {
        position: "absolute",
        bottom: 56,
        left: 28,
        right: 28,
        height: 56,
        borderRadius: 18,
        backgroundColor: colors.accent,
        justifyContent: "center",
        alignItems: "center",
    },


    buttonText: {
        color: "#fff",
        fontSize: 17,
        fontWeight: "700",
    },

});