import { View, Text, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Screen from "../../src/components/Screen";
import { colors } from "../../src/theme";
import TodayView from "../../src/views/TodayView";
import { getTodayLabel } from "../../src/utils/dates";

export default function Home() {
  return (
    <Screen>
      <View style={s.headerRow}>
        <View style={s.leftGroup}>
          <Text style={s.title}>Habits</Text>
          <Text style={s.date}>{getTodayLabel()}</Text>
        </View>

        <View style={s.rightGroup}>
          <Pressable style={s.rightButton} onPress={() => router.push("/create")}>
            <Ionicons name="add" size={26} color={colors.text} />
          </Pressable>
        </View>
      </View>

      <View style={s.listContainer}>
        <TodayView />
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 10,
  },

  leftGroup: {
    flex: 1,
  },

  title: {
    color: colors.text,
    fontSize: 34,
    fontWeight: "800",
    lineHeight: 46, // same height as the button
    letterSpacing: -1,
  },

  date: {
    color: colors.muted,
    fontSize: 15,
    marginTop: 2,
  },

  rightGroup: {
    flexDirection: "row",
    alignItems: "center",
  },

  rightButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },

  listContainer: {
    flex: 1,
  },
});