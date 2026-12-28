import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Button from "./Button";

// put it under the ScrollView, so the page never goes behind it. With children they are there and not the button
export default function BottomButton({ children, ...props }) {
    const { bottom } = useSafeAreaInsets();

    return (
        <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: Math.max(bottom, 26) }}>
            {children || <Button {...props} />}
        </View>
    );
}
