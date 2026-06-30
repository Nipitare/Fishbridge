import { HttpRequest, HttpHeader, HttpRequestMethod, http } from "@minecraft/server-net"
import { world, system } from "@minecraft/server"
import { webHookUrl, serverId, botToken } from "./config"
import { SimulatedPlayer } from "@minecraft/server-gametest" // This is needed to get fp-s name
import { updatePfps } from "./updatePfps"
import "./registerCommand"
import "./getMessages"

const serverAvatar =  "" // Put an url for the pfp you want the sever messages to use

let webHookRequest
let emojiList = {}

system.run(async () => {
    webHookRequest = new HttpRequest(webHookUrl)
    webHookRequest.headers = [new HttpHeader("Content-Type", "application/json")]

    const emojisRequest = new HttpRequest("https://discord.com/api/v10/guilds/" + serverId + "/emojis")
    emojisRequest.headers = [new HttpHeader("Content-Type", "application/json"), new HttpHeader("Authorization", "Bot " + botToken)]
    const emojiArray = JSON.parse((await http.request(emojisRequest)).body)

    const getEmojiList = emojiArray.forEach(emoji => {
        emojiList[emoji.name.toLowerCase()] = `<:${emoji.name}:${emoji.id}>`
    });
})

world.afterEvents.worldLoad.subscribe(async () => {
    webHookRequest.method = HttpRequestMethod.Post
    webHookRequest.body = JSON.stringify({
            "content": "Server has started",
            "username": "Chatbridge",
            "avatar_url": serverAvatar
        })
    await http.request(webHookRequest)
})

world.afterEvents.playerSpawn.subscribe(async (event) => {
    if (event.initialSpawn == true) {
        updatePfps()
        
        webHookRequest.method = HttpRequestMethod.Post
        webHookRequest.body = JSON.stringify({
            "username": "Server",
            "avatar_url": serverAvatar,
            "embeds": [
                {
                    "title": "Player join",
                    "description": `${event.player.name} joined the server.`,
                    "color": 65280,
                    "author": {
                        "name": event.player.name
                    },
                    "footer": {
                        "text": `[${world.getAllPlayers().length} online]`
                    }
                }
            ]
        })
        await http.request(webHookRequest)
    }
    else return
})

world.afterEvents.playerLeave.subscribe(async (event) => {
    webHookRequest.method = HttpRequestMethod.Post
    webHookRequest.body = JSON.stringify({
        "username": "Server",
        "avatar_url": serverAvatar,
        "embeds": [
            {
                "title": "Player leave",
                "description": `${event.playerName} left the server.`,
                "color": 16711680,
                "author": {
                    "name": event.playerName
                },
                "footer": {
                    "text": `[${world.getAllPlayers().length} online]`
                }
            }
        ]
    })
    await http.request(webHookRequest)
})

world.beforeEvents.chatSend.subscribe(async (event) => {
    let message = event.message

    try {
        const emojisInMessage = [ ...message.matchAll(/:([^:]+):/g)]
        emojisInMessage.forEach(emoji => {
            if (emojiList[emoji[1].toLowerCase()] != undefined) {
                message = message.replace(emoji[0], emojiList[emoji[1].toLowerCase()])
            } else return
        });
    } catch {}

    webHookRequest.method = HttpRequestMethod.Post
    webHookRequest.body = JSON.stringify({
        "content": message,
        "username": event.sender.name,
        "avatar_url": event.sender.getDynamicProperty("discordPfp") ?? "https://cdn.discordapp.com/embed/avatars/0.png"
    })
    await http.request(webHookRequest)
});
