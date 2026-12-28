import { router } from "expo-router";

const WAIT = 600; // ms, a new page needs about this long to slide in

let openedAt = 0;
let closedAt = 0;

// use these and not router.push and router.back, because a fast double tap calls them twice.
// they don't block each other, so after going back the next page opens at once
export function openPage(path) {
    const now = performance.now(); // Date.now() can jump when the phone sets its clock
    if (now - openedAt < WAIT) return;
    openedAt = now;
    closedAt = 0;
    router.push(path);
}

export function goBack() {
    const now = performance.now();
    if (now - closedAt < WAIT) return;
    closedAt = now;
    openedAt = 0;
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)");
}
