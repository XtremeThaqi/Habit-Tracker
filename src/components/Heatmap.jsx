import {
    View,
    StyleSheet,
} from "react-native";

import { colors } from "../theme";


const dates = (n) =>
    Array.from(
        { length: n },
        (_, i) => {
            const d = new Date();

            d.setDate(
                d.getDate() - (n - 1 - i)
            );

            return d.toISOString().slice(0, 10);
        }
    );



export default function Heatmap({
    history = {},
    days = 30,
}) {

    return (
        <View style={s.wrap}>

            {dates(days).map((d) => (

                <View
                    key={d}
                    style={[
                        s.dot,
                        history[d] && s.done,
                    ]}
                />

            ))}

        </View>
    );

}

const s = StyleSheet.create({

    wrap: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 6,
    },


    dot: {
        width: 16,
        height: 16,
        borderRadius: 5,
        backgroundColor: colors.card2,
    },


    done: {
        backgroundColor: colors.green,
    },

});