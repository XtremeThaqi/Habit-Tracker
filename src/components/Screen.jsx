import {
    SafeAreaView,
} from "react-native-safe-area-context";

import {
    StyleSheet,
} from "react-native";

import { colors } from "../theme";



export default function Screen({
    children,
    style,
}) {

    return (
        <SafeAreaView
            style={[
                s.screen,
                style,
            ]}
        >
            {children}
        </SafeAreaView>
    );

}



const s = StyleSheet.create({

    screen: {
        flex: 1,
        backgroundColor: colors.bg,
    },

});