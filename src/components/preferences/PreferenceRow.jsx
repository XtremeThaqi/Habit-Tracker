import { View, Text, Pressable, Switch, StyleSheet, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme";

export default function PreferenceRow({ icon, title, subtitle, value, onPress, toggle = false, onToggle }) {
    return (
        <Pressable
            style={s.row}
            onPress={!toggle ? onPress : undefined}
        >
            <View style={s.iconBox}>
                <Ionicons
                    name={icon}
                    size={24}
                    color={colors.muted}
                />
            </View>

            <View style={s.info}>
                <Text style={s.title}>
                    {title}
                </Text>
                {
                    subtitle &&
                    <Text style={s.subtitle}>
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
                            false: colors.card2 || "#333",
                            true: colors.greenGlow,
                        }}
                        thumbColor="#fff"
                        style={s.switch}
                    />
                    :
                    <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={colors.muted}
                    />
            }
        </Pressable>
    );
}

const s = StyleSheet.create({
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
        backgroundColor: colors.card2 || "#222",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },

    info: {
        flex: 1,
    },

    // iOS puts a Switch at the top without this
    switch: {
        alignSelf: "center",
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
// hi.