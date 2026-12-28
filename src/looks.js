// one object per look. A look only changes values, what is drawn differently is in components/<look>
export const looks = {
    ink: {
        name: "ink",
        title: "Ink",
        dark: false,
        lowercase: false,
        dashed: false, // the lines between rows
        textSwitch: false, // [on] and [off]
        radius: 22,
        sheetRadius: 0,
        buttonRadius: 29,
        dotRadius: 5,
        circle: 999, // icons of awards and the profile picture
        contentTop: 0,
        formTop: 14,
        tabSpace: 110, // space under a page for the tab bar
        fonts: {
            regular: "SchibstedGrotesk_400Regular",
            medium: "SchibstedGrotesk_500Medium",
            semibold: "SchibstedGrotesk_600SemiBold",
            bold: "SchibstedGrotesk_700Bold",
            heavy: "SchibstedGrotesk_700Bold",
            heading: "SchibstedGrotesk_700Bold",
            chip: "SchibstedGrotesk_600SemiBold",
        },
        sizes: {
            auth: 38,
            number: 34,
            progress: 34,
            input: 20,
            award: 20,
            heading: 17,
            row: 17,
            name: 15,
            small: 14,
            button: 58,
            chipSpace: 16,
            tileSpace: 6,
            selectedLine: 0,
        },
        card: { borderRadius: 22, backgroundColor: "#FFFFFF" },
        field: { borderWidth: 2, borderColor: "#0C0C0E" },
        round: { backgroundColor: "#FFFFFF" },
        colors: {
            bg: "#F1F2F4",
            sheet: "#F1F2F4",
            card: "#FFFFFF",
            line: "#D9DBE0",
            text: "#0C0C0E",
            heading: "#0C0C0E",
            muted: "#5B5F69",
            faint: "#D3D5DA",
            accent: "#FF4D14",
            done: "#0C0C0E",
            onDone: "#FFFFFF",
            danger: "#C42B0C",
            ring: "#8B8F99", // empty check
            noStreak: "#A9ACB4",
            missed: "#C2C5CC", // dots of the year
            weak: "#DEE0E4", // days that don't count
            selected: "#0C0C0E", // chosen icon, earned award
            selectedText: "#FFFFFF",
            outline: "#0C0C0E",
            outlineFill: "#FFFFFF",
            buttonIcon: "#FF4D14",
            thumbOff: "#FFFFFF",
            overlay: "rgba(12, 12, 14, 0.4)",
            shadow: "#0C0C0E",
        },
        // the tab bar follows the light or dark mode of the phone
        tabBar: {
            light: {
                active: "#0C0C0E",
                other: "#3E424B",
                pill: "rgba(12, 12, 14, 0.09)",
                fill: "#FFFFFF",
                line: "#D9DBE0",
            },
            dark: {
                active: "#FFFFFF",
                other: "rgba(255, 255, 255, 0.82)",
                pill: "rgba(255, 255, 255, 0.18)",
                fill: "#1C1E22",
                line: "#3A3D45",
            },
        },
    },

};
