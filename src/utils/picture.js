import { PixelRatio, Platform } from "react-native";
import { shareAsync } from "expo-sharing";
import { captureRef } from "react-native-view-shot";

// makes a picture of a view, 1080 wide on every phone, and opens the share menu
export async function sharePicture(view, { width, height }) {
    const newWidth = Platform.OS === "ios" ? 1080 / PixelRatio.get() : 1080; // the iPhone counts in points
    const file = await captureRef(view, { width: newWidth, height: (newWidth * height) / width });
    await shareAsync(file, { mimeType: "image/png", UTI: "public.png" });
}
