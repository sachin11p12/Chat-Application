const http = require("http");
const next = require("next");
const { Server } = require("socket.io");
const { parse } = require("url");

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

// Socket.io server logic
const setupSocketServer = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  });

  // In-memory storage
  const users = new Map();
  const connections = new Map();
  const pendingRequests = new Map();

  // Initialize dummy users
  const initializeDummyUsers = () => {
    const dummyUsers = [
      { id: "user1", name: "User A", isOnline: false, currentConnection: null },
      { id: "user2", name: "User B", isOnline: false, currentConnection: null },
      { id: "user3", name: "User C", isOnline: false, currentConnection: null },
    ];

    dummyUsers.forEach((user) => users.set(user.id, user));
  };

  initializeDummyUsers();

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // User login
    socket.on("user-login", (userId) => {
      const user = users.get(userId);
      if (user) {
        user.isOnline = true;
        socket.join(userId);
        socket.data.userId = userId;

        io.emit("users-update", Array.from(users.values()));
        console.log(`${user.name} logged in`);
      }
    });

    socket.on("request-connection", ({ fromUserId, toUserId }) => {
      const fromUser = users.get(fromUserId);
      const toUser = users.get(toUserId);

      if (!fromUser || !toUser) return;

      // Check if either user is already connected
      let existingConnection = null;
      for (const conn of connections.values()) {
        if (
          conn.user1 === fromUserId ||
          conn.user2 === fromUserId ||
          conn.user1 === toUserId ||
          conn.user2 === toUserId
        ) {
          existingConnection = conn;
          break;
        }
      }

      if (existingConnection) {
        // Disconnect existing connection
        connections.delete(
          `${existingConnection.user1}-${existingConnection.user2}`
        );
        connections.delete(
          `${existingConnection.user2}-${existingConnection.user1}`
        );

        // Notify users about disconnection
        io.to(existingConnection.user1).emit("connection-ended");
        io.to(existingConnection.user2).emit("connection-ended");

        // Update user states
        const user1 = users.get(existingConnection.user1);
        const user2 = users.get(existingConnection.user2);
        if (user1) user1.currentConnection = null;
        if (user2) user2.currentConnection = null;
      }

      // Create pending request
      const requestId = `${fromUserId}-${toUserId}`;
      const request = {
        id: requestId,
        fromUserId,
        toUserId,
        status: "pending",
      };
      pendingRequests.set(requestId, request);

      // Send request to target user
      io.to(toUserId).emit("connection-request", {
        requestId,
        fromUser: fromUser.name,
        fromUserId,
      });

      console.log(`Connection request from ${fromUser.name} to ${toUser.name}`);
    });

    // Accept connection request
    socket.on("accept-request", ({ requestId, acceptorId }) => {
      const request = pendingRequests.get(requestId);
      if (!request) return;

      const [fromUserId, toUserId] = requestId.split("-");
      const otherUserId = fromUserId === acceptorId ? toUserId : fromUserId;

      // Remove any existing connections for both users
      for (const key of connections.keys()) {
        if (key.includes(acceptorId) || key.includes(otherUserId)) {
          connections.delete(key);
        }
      }

      // Create new connection
      const connectionId = `${acceptorId}-${otherUserId}`;
      connections.set(connectionId, { user1: acceptorId, user2: otherUserId });
      connections.set(`${otherUserId}-${acceptorId}`, {
        user1: otherUserId,
        user2: acceptorId,
      });

      // Update user states
      const acceptor = users.get(acceptorId);
      const otherUser = users.get(otherUserId);
      if (acceptor) acceptor.currentConnection = otherUserId;
      if (otherUser) otherUser.currentConnection = acceptorId;

      // Notify both users
      io.to(acceptorId).emit("connection-established", {
        partnerId: otherUserId,
        partnerName: otherUser?.name,
      });

      io.to(otherUserId).emit("connection-established", {
        partnerId: acceptorId,
        partnerName: acceptor?.name,
      });

      // Update all users list
      io.emit("users-update", Array.from(users.values()));
      pendingRequests.delete(requestId);

      console.log(
        `Connection established between ${acceptor?.name} and ${otherUser?.name}`
      );
    });

    // Send message
    socket.on("send-message", ({ to, message }) => {
      const senderId = socket.data.userId;
      if (!senderId) return;

      const messageData = {
        senderId,
        receiverId: to,
        content: message,
        timestamp: new Date().toISOString(),
      };

      // Send to receiver
      io.to(to).emit("receive-message", messageData);

      // Also send back to sender (for UI update)
      socket.emit("receive-message", messageData);
    });

    // User logout
    socket.on("disconnect", () => {
      const userId = socket.data.userId;
      if (userId) {
        const user = users.get(userId);
        if (user) {
          user.isOnline = false;
          user.currentConnection = null;

          // Remove any connections involving this user
          for (const key of connections.keys()) {
            if (key.includes(userId)) {
              const conn = connections.get(key);
              if (conn) {
                const otherUserId =
                  conn.user1 === userId ? conn.user2 : conn.user1;
                io.to(otherUserId).emit("connection-ended");
                connections.delete(key);
              }
            }
          }

          io.emit("users-update", Array.from(users.values()));
          console.log(`${user.name} disconnected`);
        }
      }
    });
  });

  return io;
};

app.prepare().then(() => {
  const server = http.createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  // Setup Socket.io
  setupSocketServer(server);

  server.listen(3000, (err) => {
    if (err) throw err;
    console.log("> Ready on http://localhost:3000");
  });
});
