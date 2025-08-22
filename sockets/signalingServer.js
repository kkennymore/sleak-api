/**
 * @file Starts WebSocket signaling server
 * @folder sockets/
 */
const { WebSocketServer } = require('ws');
const jwt = require('jsonwebtoken');
const SignalingController = require('../src/controllers/SignalingController');

function initSignalingServer(server) {
    const wss = new WebSocketServer({ server });

    wss.on('connection', (socket, req) => {
        try {
            const token = new URL(req.url, `http://${req.headers.host}`).searchParams.get('token');
            const user = jwt.verify(token, process.env.JWT_SECRET);
            req.user = user;
            SignalingController.handleConnection(socket, req);
        } catch (err) {
            socket.close();
        }
    });

    return wss;
}

module.exports = initSignalingServer;
