import {
    View,
    Text,
    StyleSheet,
} from "react-native";

import { colors } from "../theme";


export default function StatCard({
    icon,
    value,
    label,
}) {

    return (

        <View style={styles.card}>

            <Text style={styles.icon}>
                {icon}
            </Text>


            <Text style={styles.value}>
                {value}
            </Text>


            <Text style={styles.label}>
                {label}
            </Text>

        </View>

    );

}


const styles = StyleSheet.create({

    card: {

        backgroundColor: colors.card,

        borderRadius: 20,

        padding: 16,

        flex: 1,

        minHeight: 110,

        justifyContent: "center",

    },


    icon: {

        fontSize: 22,

        marginBottom: 8,

    },


    value: {

        color: colors.text,

        fontSize: 26,

        fontWeight: "800",

    },


    label: {

        color: colors.muted,

        fontSize: 12,

        marginTop: 4,

        fontWeight: "600",

    },

});