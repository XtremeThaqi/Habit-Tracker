import { Text as NativeText } from "react-native";
import { useLook } from "../context/LookContext";

// the text of the app. Terminal shows it in small letters
export default function Text({ style, ...props }) {
    const { lowercase } = useLook().look;
    return <NativeText {...props} style={[lowercase && { textTransform: "lowercase" }, style]} />;
}
