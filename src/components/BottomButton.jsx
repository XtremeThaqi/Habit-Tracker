import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Button from "./Button";

// put it under the ScrollView, so the page never goes behind it
export default function BottomButton(props) {
    const { bottom } = useSafeAreaInsets();

    return (
        <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: Math.max(bottom, 26) }}>
            <Button {...props} />
        </View>
    );
}
