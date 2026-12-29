import { useRef } from "react";
import { KeyboardAvoidingView } from "react-native";
import { router, useNavigation } from "expo-router";
import BackPage from "../src/components/BackPage";
import Fields from "../src/components/Fields";
import Text from "../src/components/Text";
import { useAuth } from "../src/context/AuthContext";
import { showAlert } from "../src/utils/alert";
import { createStyles } from "../src/utils/createStyles";
import { checkPassword } from "../src/utils/errors";

const fields = [
    {
        key: "oldPassword",
        label: "Old password",
        placeholder: "Your password now",
        password: true,
        autoCapitalize: "none",
        autoComplete: "current-password",
        textContentType: "password",
    },
    {
        key: "password",
        label: "New password",
        placeholder: "At least 8 characters",
        password: true,
        autoCapitalize: "none",
        autoComplete: "new-password",
        textContentType: "newPassword",
    },
];

export default function ChangePassword() {
    const { changePassword } = useAuth();
    const s = useStyles();
    const navigation = useNavigation();
    const page = useRef(null);

    const save = async ({ oldPassword, password }) => {
        await changePassword(oldPassword, password);
        // the user can go back while the server wakes up
        if (navigation.isFocused()) router.dismissTo("/account");
        showAlert("Password changed", "All your other devices are logged out.");
    };

    return (
        <KeyboardAvoidingView behavior="padding" style={s.page}>
            <BackPage ref={page} title="Change password">
                <Text style={s.text}>You stay logged in here. All your other devices are logged out.</Text>
                <Fields page={page} fields={fields} check={checkPassword} button="Change password" onSubmit={save} />
            </BackPage>
        </KeyboardAvoidingView>
    );
}

const useStyles = createStyles(({ colors, fonts, sizes }) => ({
    page: {
        flex: 1,
        backgroundColor: colors.sheet,
    },

    text: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: sizes.text,
        lineHeight: sizes.text + 6,
    },
}));
