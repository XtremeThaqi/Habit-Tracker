import {
    View,
    Text,
    StyleSheet,
} from "react-native";

import Svg, {
    Circle,
} from "react-native-svg";

import { colors } from "../theme";


export default function ProgressRing({
    progress = 0,
    size = 140,
}) {


    const strokeWidth = 12;

    const radius =
        (size - strokeWidth) / 2;


    const circumference =
        radius * 2 * Math.PI;


    const offset =
        circumference -
        (progress / 100) * circumference;



    return (

        <View
            style={[
                styles.container,
                {
                    width: size,
                    height: size,
                }
            ]}
        >

            <Svg
                width={size}
                height={size}
            >

                <Circle

                    stroke={colors.card2}

                    fill="none"

                    cx={size / 2}

                    cy={size / 2}

                    r={radius}

                    strokeWidth={strokeWidth}

                />


                <Circle

                    stroke={colors.accent}

                    fill="none"

                    cx={size / 2}

                    cy={size / 2}

                    r={radius}

                    strokeWidth={strokeWidth}

                    strokeDasharray={
                        circumference
                    }

                    strokeDashoffset={
                        offset
                    }

                    strokeLinecap="round"

                    rotation="-90"

                    origin={`${size / 2}, ${size / 2}`}

                />

            </Svg>



            <View style={styles.center}>

                <Text style={styles.number}>

                    {Math.round(progress)}%

                </Text>


                <Text style={styles.text}>

                    Score

                </Text>

            </View>


        </View>

    );

}



const styles = StyleSheet.create({

    container: {

        justifyContent: "center",

        alignItems: "center",

    },


    center: {

        position: "absolute",

        alignItems: "center",

    },


    number: {

        color: colors.text,

        fontSize: 28,

        fontWeight: "800",

    },


    text: {

        color: colors.muted,

        fontSize: 12,

    },

});