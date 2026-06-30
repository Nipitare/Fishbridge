import { Client, Events, GatewayIntentBits } from "discord.js";
import { WebSocketServer } from 'ws';
import "dotenv/config";

const webSocketServer = new WebSocketServer({
    host: "chatbridge.localhost",
    port: 8081
});

let chatBridgeChannelsList = []

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

webSocketServer.on('connection', async (socket, req) => {
    console.log('BDS connected')

    chatBridgeChannelsList.push([socket, req.headers.channelid])

    socket.on('close', () => {
        console.log('BDS disconnected');
    });
});

client.on(Events.MessageCreate, async (message) => {
    chatBridgeChannelsList.forEach(async (chatBridge) => {
        if (message.author.bot) return;
        if (message.channel.id !== chatBridge[1]) return;

        switch (true) {
            case message.reference != null && message.attachments.size > 0: {
                chatBridge[0].send(`§w<${message.author.displayName}> §rreplying to §w${(await message.fetchReference()).author.displayName}: §r<attachment> ${message.content}`)
                break
            }
            case message.attachments.size > 0: {
                chatBridge[0].send(`§w<${message.author.displayName}> §r<attachment> ${message.content}`)
                break
            }
            case message.reference != null: {
                chatBridge[0].send(`§w<${message.author.displayName}> §rreplying to §w${(await message.fetchReference()).author.displayName}: §r${message.content}`)
                break
            }
            default: {
                chatBridge[0].send(`§w<${message.author.displayName}> §r${message.content}`)
                break
            }
        }
    })
})

client.login(process.env.BOT_TOKEN);
console.log('WebSocket server is running');