const WebSocket = require('ws');
const port = process.env.PORT || 8080;
const wss = new WebSocket.Server({ port });

// Храним подключенных юзеров: { ник: сокет }
const clients = new Map();

wss.on('connection', (ws) => {
    let currentUser = null;

    ws.on('message', (message) => {
        const data = message.toString();

        // Обработка авторизации: "AUTH:PlayerName"
        if (data.startsWith("AUTH:")) {
            currentUser = data.split(":")[1];
            clients.set(currentUser, ws);
            console.log(`[+] ${currentUser} connected`);
            broadcastUserList();
            broadcast(`CHAT:§d[System] §fЮзер §d${currentUser} §fтеперь в сети!`);
        } 
        // Обработка чата: "MSG:Текст сообщения"
        else if (data.startsWith("MSG:")) {
            const content = data.replace("MSG:", "");
            if (currentUser) {
                broadcast(`CHAT:§d${currentUser}: §f${content}`);
            }
        }
    });

    ws.on('close', () => {
        if (currentUser) {
            clients.delete(currentUser);
            console.log(`[-] ${currentUser} disconnected`);
            broadcastUserList();
        }
    });
});

// Рассылка всем
function broadcast(msg) {
    clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(msg);
        }
    });
}

// Отправка списка онлайн-юзеров для таба
function broadcastUserList() {
    const list = Array.from(clients.keys()).join(",");
    broadcast(`USER_LIST:${list}`);
}

console.log(`Spectra Server started on port ${port}`);
