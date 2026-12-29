import { Alert, Platform } from "react-native";

let openQuestion = null; // set by components/Question

export function setOpenQuestion(open) {
    openQuestion = open;
}

// use this and not Alert.alert, because that does nothing in the browser. There components/Question shows it.
// buttons are the same as for Alert.alert, without them it is a message with OK
export function showAlert(title, text, buttons) {
    if (Platform.OS === "web") openQuestion?.({ title, text, buttons: buttons || [{ text: "OK" }] });
    else Alert.alert(title, text, buttons);
}
