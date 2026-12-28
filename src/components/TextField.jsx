import { TextInput } from "react-native";
import { useLook } from "../context/LookContext";

// what the user types is never changed, only the placeholder follows the look
export default function TextField({ placeholder, ...props }) {
    const { look } = useLook();

    return (
        <TextInput
            {...props}
            placeholder={look.lowercase ? placeholder?.toLowerCase() : placeholder}
            placeholderTextColor={look.colors.muted}
            keyboardAppearance={look.dark ? "dark" : "light"}
        />
    );
}
