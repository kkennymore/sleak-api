// jobs/call.inviteTimeout.js
module.exports = function startInviteTimeoutChecker() {
    const CallGroupInvitesModel = require("../src/models/CallGroupInvitesModel");
    const CallGateway = require("../core/services/CallGateway");
    const RabbitMQService = require("../core/services/RabbitMQService");
    const config = require("../config/config");
    const Logger = require("../core/app/Logger");

    const invitesModel = new CallGroupInvitesModel();
    const interval = (config.calls?.inviteTimeoutSeconds || 30) * 1000;

    setInterval(async () => {
        try {
            const now = new Date();
            const timeoutAgo = new Date(now.getTime() - interval);
            // Fetch invites that are still pending and older than timeout
            const expiredInvites = await invitesModel.fetchData({
                customCondition: "inviteStatus = ? AND createdAt <= ?",
                customParams: ["pending", timeoutAgo.toString()],
                isAll: true
            });
            // 
            if (expiredInvites.length > 0) {
                for (const invite of expiredInvites) {
                    // Mark as auto-rejected
                    await invitesModel.updateData({
                        payload: { inviteStatus: "rejected", autoRejected: 1 },
                        condition: "id = ?",
                        params: [invite.id]
                    });

                    // Notify the user via WebSocket
                    await CallGateway.dispatchCallEvent([invite.userId], "invite:timeout", {
                        callId: invite.callId,
                        userId: invite.userId
                    });

                    // Publish to RabbitMQ
                    await RabbitMQService.sendMessage("calls", {
                        model: "CallGroupInvitesModel",
                        action: "updateData",
                        payload: {
                            callId: invite.callId,
                            userId: invite.userId
                        }
                    });

                    Logger.log(`[InviteTimeoutChecker] Auto-rejected invite for call ${invite.callId}, user ${invite.userId}`);
                }
            }
        } catch (err) {
            Logger.error("[InviteTimeoutChecker] Error during interval check:", err);
        }
    }, interval);

    Logger.log(`[InviteTimeoutChecker] Started. Interval: ${interval / 1000}s`);
};
