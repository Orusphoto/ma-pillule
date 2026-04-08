// sw.js - Le gardien de ton application

// 1. Écouter l'événement clic sur la notification
self.addEventListener('notificationclick', function(event) {
    event.notification.close(); // Ferme la petite bannière de notif

    // 2. Ouvrir le site ou ramener la fenêtre au premier plan
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(clientList) {
            if (clientList.length > 0) {
                let client = clientList[0];
                if (client.focused === false) return client.focus();
            }
            return clients.openWindow('/'); // Ouvre ton site
        })
    );
});