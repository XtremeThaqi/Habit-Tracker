import {
    View,
    Text,
    Pressable,
    Switch,
    StyleSheet,
    Alert,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme";


export default function PreferenceRow({
    icon,
    title,
    subtitle,
    value,
    onPress,
    toggle = false,
    onToggle,
}) {

    return (

        <Pressable
            style={styles.row}
            onPress={!toggle ? onPress : undefined}
        >

            <View style={styles.iconBox}>

                <Ionicons
                    name={icon}
                    size={22}
                    color={colors.accent}
                />

            </View>


            <View style={styles.info}>

                <Text style={styles.title}>
                    {title}
                </Text>


                {
                    subtitle &&
                    <Text style={styles.subtitle}>
                        {subtitle}
                    </Text>
                }

            </View>


            {
                toggle ?

                    <Switch
                        value={value}
                        onValueChange={(v) => {
                            if (typeof onToggle === 'function') {
                                onToggle(v);
                            } else {
                                Alert.alert('Not implemented', 'This preference is not yet implemented.');
                            }
                        }}
                        trackColor={{
                            false: "#333",
                            true: colors.accent,
                        }}
                        thumbColor="#fff"
                    />

                    :

                    <Ionicons
                        name="chevron-forward"
                        size={20}
                        color="#777"
                    />

            }


        </Pressable>

    );

}



const styles = StyleSheet.create({

    row: {
        backgroundColor: colors.card,
        borderRadius: 18,
        padding: 16,
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },


    iconBox: {
        width: 38,
        height: 38,
        borderRadius: 12,
        backgroundColor: "#222",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },


    info: {
        flex: 1,
    },


    title: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "700",
    },


    subtitle: {
        color: colors.muted,
        fontSize: 12,
        marginTop: 3,
    },

});