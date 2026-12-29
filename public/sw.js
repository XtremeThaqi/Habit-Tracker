// shows the reminders of the website, see src/utils/notifications.web.js
self.addEventListener("push", (event) => {
    const { title, body } = event.data ? event.data.json() : { title: "Habit" };
    event.waitUntil(self.registration.showNotification(title, { body, icon: "/icon-192.png" }));
});

self.addEventListener("notificationclick", (event) => {
    event.notification.close();
    event.waitUntil(openHabit());
});

async function openHabit() {
    const pages = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const page = pages.find(({ frameType }) => frameType !== "nested"); // on a PC the app is also in a frame
    return page ? page.focus() : self.clients.openWindow("/");
}
