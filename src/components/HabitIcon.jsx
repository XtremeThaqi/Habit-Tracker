import { MaterialCommunityIcons } from "@expo/vector-icons";

// some old habits have an emoji that isn't in the icon font, they get a star.
// VoiceOver skips the icon, because the name is read anyway
export default function HabitIcon({ habit, size, color }) {
    const name = habit.emoji in MaterialCommunityIcons.glyphMap ? habit.emoji : "star-outline";
    return <MaterialCommunityIcons name={name} size={size} color={color} aria-hidden />;
}
