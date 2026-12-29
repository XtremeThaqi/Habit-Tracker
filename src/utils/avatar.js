import { Platform } from "react-native";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { showAlert } from "./alert";

const SIZE = 256;

// returns nothing when the user takes no picture
export async function pickAvatar() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
        showAlert("Allow photos in your phone settings.");
        return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
    });
    return result.canceled ? null : result.assets[0];
}

// makes a small square JPEG out of the middle of a picture and puts it in a form for the server
export async function getAvatarForm({ uri, width, height }) {
    const side = Math.min(width, height);
    const small = await ImageManipulator.manipulate(uri)
        .crop({ originX: Math.floor((width - side) / 2), originY: Math.floor((height - side) / 2), width: side, height: side })
        .resize({ width: SIZE, height: SIZE })
        .renderAsync();
    const isWeb = Platform.OS === "web";
    const file = await small.saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: isWeb });

    const form = new FormData();
    if (isWeb) {
        // not with fetch, the Content-Security-Policy in vercel.json allows it only for the website and the API
        const bytes = Uint8Array.from(atob(file.base64), (char) => char.charCodeAt(0));
        form.append("avatar", new Blob([bytes], { type: "image/jpeg" }), "avatar.jpg");
    } else {
        form.append("avatar", { uri: file.uri, name: "avatar.jpg", type: "image/jpeg" });
    }
    return form;
}
