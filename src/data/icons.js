export const ICON_CATEGORIES = {
    Productivity: [
        { name: "calendar-blank-outline" },
        { name: "checkbox-marked-circle-outline" },
        { name: "clipboard-list-outline" },
        { name: "note-edit-outline" },
        { name: "folder-open-outline" },
        { name: "briefcase-outline" },
        { name: "chart-bar" },
        { name: "laptop" },
        { name: "cellphone" },
        { name: "clock-outline" },
        { name: "bullseye" },
        { name: "book-open-page-variant-outline" },
        { name: "cash" },
        { name: "cellphone-off" },
    ],
    Creativity: [
        { name: "palette" },
        { name: "camera-outline" },
        { name: "music-note" },
        { name: "gamepad-variant-outline" },
        { name: "star-four-points-outline" },
        { name: "lightbulb-on-outline" },
        { name: "microphone-outline" },
        { name: "headphones" },
        { name: "brush" },
        { name: "pencil" },
        { name: "theater" },
        { name: "filmstrip" },
    ],
    Health: [
        { name: "water-outline" },
        { name: "apple" },
        { name: "bed-outline" },
        { name: "brain" },
        { name: "run" },
        { name: "swim" },
        { name: "heart" },
        { name: "pill" },
        { name: "stethoscope" },
        { name: "coffee-outline" },
        { name: "leaf" },
        { name: "weather-night" },
        { name: "food-variant" },
        { name: "shower" },
        { name: "toothbrush" },
    ],
    Fitness: [
        { name: "weight-lifter" },
        { name: "basketball" },
        { name: "soccer" },
        { name: "bike" },
        { name: "medal" },
        { name: "hiking" },
        { name: "ski" },
        { name: "trophy" },
        { name: "skateboard" },
        { name: "bow-arrow" },
        { name: "brain" },
        { name: "run" },
        { name: "dumbbell" },
        { name: "arm-flex" },
    ],
    Learning: [
        { name: "school" },
        { name: "brain" },
        { name: "book-open-page-variant-outline" },
        { name: "microscope" },
        { name: "abacus" },
        { name: "information-outline" },
        { name: "help-circle-outline" },
        { name: "thought-bubble" },
        { name: "message-text-outline" },
        { name: "account-voice" },
    ],
    Lifestyle: [
        { name: "sprout" },
        { name: "home-outline" },
        { name: "weather-sunny" },
        { name: "heart" },
        { name: "star" },
        { name: "hands-pray" },
        { name: "fire" },
        { name: "flower-tulip" },
        { name: "pine-tree" },
        { name: "compass-outline" },
        { name: "bed-outline" },
        { name: "leaf" },
        { name: "account-group" },
        { name: "dog-side" },
    ],
};

const KEYWORD_ICONS = [
    { words: ["bed", "make bed", "make the bed"], icon: "bed-outline" },
    { words: ["sleep", "nap", "rest", "bedtime"], icon: "weather-night" },
    { words: ["water", "drink", "hydrate", "hydration"], icon: "water-outline" },
    { words: ["run", "running", "jog", "jogging"], icon: "run" },
    {
        words: ["gym", "workout", "lift", "weights", "strength"],
        icon: "dumbbell",
    },
    { words: ["walk", "walking", "steps"], icon: "run" },
    { words: ["bike", "cycling", "cycle"], icon: "bike" },
    { words: ["swim", "swimming"], icon: "swim" },
    { words: ["yoga", "meditate", "meditation", "mindful"], icon: "brain" },
    {
        words: ["read", "reading", "book", "books"],
        icon: "book-open-page-variant-outline",
    },
    {
        words: ["write", "writing", "journal", "diary"],
        icon: "note-edit-outline",
    },
    { words: ["study", "learn", "learning", "school"], icon: "school" },
    { words: ["code", "coding", "program", "dev"], icon: "laptop" },
    {
        words: ["music", "practice", "guitar", "piano", "instrument"],
        icon: "music-note",
    },
    { words: ["draw", "drawing", "paint", "art", "sketch"], icon: "palette" },
    { words: ["photo", "photography", "camera"], icon: "camera-outline" },
    { words: ["cook", "cooking", "meal", "recipe"], icon: "food-variant" },
    { words: ["eat", "healthy", "diet", "nutrition"], icon: "apple" },
    { words: ["coffee", "tea", "caffeine"], icon: "coffee-outline" },
    {
        words: ["clean", "cleaning", "tidy", "organize", "declutter"],
        icon: "folder-open",
    },
    { words: ["shower", "bath", "hygiene"], icon: "shower" },
    { words: ["brush", "teeth", "dental"], icon: "toothbrush" },
    { words: ["medicine", "pill", "vitamin", "supplement"], icon: "pill" },
    { words: ["money", "save", "budget", "finance", "invest"], icon: "cash" },
    { words: ["call", "phone", "message", "text"], icon: "cellphone" },
    { words: ["family", "friend", "social", "meet"], icon: "account-group" },
    { words: ["pray", "prayer", "gratitude", "thankful"], icon: "hands-pray" },
    { words: ["plant", "garden", "water plants"], icon: "sprout" },
    { words: ["pet", "dog", "cat", "walk dog"], icon: "dog-side" },
    { words: ["pushup", "push-up", "plank", "core"], icon: "arm-flex" },
    { words: ["focus", "deep work", "pomodoro"], icon: "bullseye" },
    { words: ["plan", "schedule", "calendar"], icon: "calendar" },
    { words: ["review", "reflect"], icon: "note-edit-outline" },
    { words: ["no phone", "digital detox", "screen"], icon: "cellphone-off" },
    { words: ["sunrise", "morning", "wake"], icon: "weather-sunny" },
    { words: ["night", "evening", "wind down"], icon: "weather-night" },
];

export function suggestIcon(text) {
    const lower = text.toLowerCase().trim();
    if (!lower) return null;
    let best = null;
    let bestLen = 0;
    for (const entry of KEYWORD_ICONS) {
        for (const word of entry.words) {
            if (lower.includes(word) && word.length > bestLen) {
                best = entry.icon;
                bestLen = word.length;
            }
        }
    }
    return best;
}
