import { world } from "@minecraft/server";
import { HttpRequest, HttpHeader, http } from "@minecraft/server-net"
import { botToken } from "./config";

export function updatePfps() {
    world.getAllPlayers().forEach(async (player) => {
        const discordUserId = player.getDynamicProperty("discordUserId")

        const getPfpRequest = new HttpRequest("https://discord.com/api/v10/users/"+ discordUserId)
        getPfpRequest.headers = [new HttpHeader("Content-Type", "application/json"), new HttpHeader("Authorization", "Bot " + botToken)]

        const pfpId = JSON.parse((await http.request(getPfpRequest)).body).avatar
        
        player.setDynamicProperty("discordPfp", "https://cdn.discordapp.com/avatars/" + discordUserId + "/" + pfpId)
    })
}