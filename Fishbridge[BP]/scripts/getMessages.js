import { websocket, HttpHeader } from "@minecraft/server-net"
import { world, system } from "@minecraft/server"
import { channelId } from "./config"

system.run(async () => {
    const ws = await websocket.connect("ws://chatbridge.localhost:8081", [new HttpHeader("channelId", channelId)])

    ws.afterEvents.message.subscribe((event) => {
        world.sendMessage(event.message)
    })
})