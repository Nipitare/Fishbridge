import { system, CommandPermissionLevel, CustomCommandParamType, CustomCommandStatus } from "@minecraft/server"
import { HttpRequest, HttpHeader, http } from "@minecraft/server-net"
import { botToken, serverId } from "./config";
system.beforeEvents.startup.subscribe((init) => {
    const RegisterCommand =
        {
            name: "chatbridge:register",
            description: "Links your discord and minecraft account",
            permissionLevel: CommandPermissionLevel.Any,
            mandatoryParameters: [{ type: CustomCommandParamType.String, name: "discordUsername" }],
        };
        init.customCommandRegistry.registerCommand(RegisterCommand, RegisterCommandCallback)
})

function RegisterCommandCallback(CustomCommandOrigin, discordUsername) {
    let req = new HttpRequest("https://discord.com/api/v10/guilds/" + serverId  + "/members/search?query=" + discordUsername)
    req.headers = [new HttpHeader("Content-Type", "application/json"), new HttpHeader("Authorization", "Bot " + botToken)]
    http.request(req).then(e => {
        const userData = JSON.parse(e.body)[0]
        CustomCommandOrigin.sourceEntity.setDynamicProperty("discordUserId", userData.user.id)
    })

    return { status: CustomCommandStatus.Success, message: `§aLinked ${CustomCommandOrigin.sourceEntity.name} and ${discordUsername}` } 
}