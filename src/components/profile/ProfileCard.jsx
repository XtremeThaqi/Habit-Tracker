import { useEffect, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    Pressable,
    Image,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../theme";
import { useAuth } from "../../context/AuthContext";

export default function ProfileCard() {

    const { user } = useAuth();
    console.log(user);

    const [image, setImage] = useState(null);

    useEffect(() => {
        loadImage();
    }, []);

    const loadImage = async () => {
        try {
            const saved = await AsyncStorage.getItem("profileImage");

            if (saved) {
                setImage(saved);
            }
        } catch (e) {
            console.log(e);
        }
    };

    const pickImage = async () => {

        const permission =
            await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permission.granted) return;

        const result =
            await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images"],
                allowsEditing: true,
                aspect: [1, 1],
                quality: 1,
            });

        if (!result.canceled) {

            const uri = result.assets[0].uri;

            setImage(uri);

            await AsyncStorage.setItem(
                "profileImage",
                uri
            );
        }
    };

    return (

        <View style={styles.card}>
            <Pressable
                onPress={pickImage}
                style={styles.avatarContainer}
            >

                {
                    image ?

                        <Image
                            source={{ uri: image }}
                            style={styles.avatar}
                        />

                        :

                        <View style={styles.avatarPlaceholder}>
                            <Ionicons
                                name="person"
                                size={48}
                                color="#999"
                            />
                        </View>

                }

                <View style={styles.editButton}>
                    <Ionicons
                        name="camera"
                        size={16}
                        color="#fff"
                    />
                </View>

            </Pressable>

            <Text style={styles.name}>
                {user?.data?.name || user?.name || "User"}
            </Text>

        </View>

    );

}

const styles = StyleSheet.create({

    card: {
        alignItems: "center",
        paddingVertical: 15,
    },

    avatarContainer: {
        position: "relative",
    },

    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
    },

    avatarPlaceholder: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: "#262626",
        justifyContent: "center",
        alignItems: "center",
    },

    editButton: {
        position: "absolute",
        bottom: 2,
        right: 2,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: colors.accent,
        justifyContent: "center",
        alignItems: "center",
    },

    name: {
        color: colors.text,
        fontSize: 24,
        fontWeight: "700",
        marginTop: 18,
    },
});