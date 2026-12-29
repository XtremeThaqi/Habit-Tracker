import { Platform } from "react-native";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

const SIZE = 256;

// makes a small square JPEG out of the middle of a picture and puts it in a form for the server
export async function getAvatarForm({ uri, width, height }) {
    const side = Math.min(width, height);
    const small = await ImageManipulator.manipulate(uri)
        .crop({ originX: Math.floor((width - side) / 2), originY: Math.floor((height - side) / 2), width: side, height: side })
        .resize({ width: SIZE, height: SIZE })
        .renderAsync();
    const file = await small.saveAsync({ format: SaveFormat.JPEG, compress: 0.8 });

    const form = new FormData();
    if (Platform.OS === "web") {
        const blob = await (await fetch(file.uri)).blob();
        form.append("avatar", blob, "avatar.jpg");
    } else {
        form.append("avatar", { uri: file.uri, name: "avatar.jpg", type: "image/jpeg" });
    }
    return form;
}
