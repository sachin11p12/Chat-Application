import { Server } from 'socket.io';
import { User, ConnectionRequest } from './types';


const users: Map<string, User> = new Map();
const connections: Map<string, { user1: string; user2: string }> = new Map();
const pendingRequests: Map<string, ConnectionRequest> = new Map();


const initializeDummyUsers = () => {
  const dummyUsers: User[] = [
    { id: 'user1', name: 'User A', isOnline: false, currentConnection: null },
    { id: 'user2', name: 'User B', isOnline: false, currentConnection: null },
    { id: 'user3', name: 'User C', isOnline: false, currentConnection: null },
  ];
  
  dummyUsers.forEach(user => users.set(user.id, user));
};

initializeDummyUsers();

export function setupSocketServer() {
  const io = new Server({
    cors: {
      origin: "http://localhost:3000",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // User login
    socket.on('user-login', (userId: string) => {
      const user = users.get(userId);
      if (user) {
        user.isOnline = true;
        socket.join(userId);
        socket.data.userId = userId;
        
        io.emit('users-update', Array.from(users.values()));
        console.log(`${user.name} logged in`);
      }
    });

    // Request connection
    socket.on('request-connection', ({ fromUserId, toUserId }: { 
      fromUserId: string; 
      toUserId: string 
    }) => {
      const fromUser = users.get(fromUserId);
      const toUser = users.get(toUserId);
      
      if (!fromUser || !toUser) return;

      // Check if either user is already connected
      const existingConnection = Array.from(connections.values()).find(
        conn => conn.user1 === fromUserId || conn.user2 === fromUserId || 
               conn.user1 === toUserId || conn.user2 === toUserId
      );

      if (existingConnection) {
        // Disconnect existing connection
        connections.delete(`${existingConnection.user1}-${existingConnection.user2}`);
        connections.delete(`${existingConnection.user2}-${existingConnection.user1}`);
        
        // Notify users about disconnection
        io.to(existingConnection.user1).emit('connection-ended');
        io.to(existingConnection.user2).emit('connection-ended');
        
        // Update user states
        const user1 = users.get(existingConnection.user1);
        const user2 = users.get(existingConnection.user2);
        if (user1) user1.currentConnection = null;
        if (user2) user2.currentConnection = null;
      }

      // Create pending request
      const requestId = `${fromUserId}-${toUserId}`;
      const request: ConnectionRequest = {
        id: requestId,
        fromUserId,
        toUserId,
        status: 'pending'
      };
      pendingRequests.set(requestId, request);

      // Send request to target user
      io.to(toUserId).emit('connection-request', {
        requestId,
        fromUser: fromUser.name,
        fromUserId
      });
      
      console.log(`Connection request from ${fromUser.name} to ${toUser.name}`);
    });

    // Accept connection request
    socket.on('accept-request', ({ 
      requestId, 
      acceptorId 
    }: { 
      requestId: string; 
      acceptorId: string 
    }) => {
      const request = pendingRequests.get(requestId);
      if (!request) return;

      const [fromUserId, toUserId] = requestId.split('-');
      const otherUserId = fromUserId === acceptorId ? toUserId : fromUserId;
      
      // Remove any existing connections for both users
      Array.from(connections.keys()).forEach(key => {
        if (key.includes(acceptorId) || key.includes(otherUserId)) {
          connections.delete(key);
        }
      });

      // Create new connection
      const connectionId = `${acceptorId}-${otherUserId}`;
      connections.set(connectionId, { user1: acceptorId, user2: otherUserId });
      connections.set(`${otherUserId}-${acceptorId}`, { user1: otherUserId, user2: acceptorId });

      // Update user states
      const acceptor = users.get(acceptorId);
      const otherUser = users.get(otherUserId);
      if (acceptor) acceptor.currentConnection = otherUserId;
      if (otherUser) otherUser.currentConnection = acceptorId;

      // Notify both users
      io.to(acceptorId).emit('connection-established', {
        partnerId: otherUserId,
        partnerName: otherUser?.name
      });
      
      io.to(otherUserId).emit('connection-established', {
        partnerId: acceptorId,
        partnerName: acceptor?.name
      });

      // Update all users list
      io.emit('users-update', Array.from(users.values()));
      pendingRequests.delete(requestId);
      
      console.log(`Connection established between ${acceptor?.name} and ${otherUser?.name}`);
    });

    // Send message
    socket.on('send-message', ({ 
      to, 
      message 
    }: { 
      to: string; 
      message: string 
    }) => {
      const senderId = socket.data.userId;
      if (!senderId) return;

      const messageData = {
        senderId,
        receiverId: to,
        content: message,
        timestamp: new Date().toISOString()
      };

      // Send to receiver
      io.to(to).emit('receive-message', messageData);
      
      // Also send back to sender (for UI update)
      socket.emit('receive-message', messageData);
    });

    // User logout
    socket.on('disconnect', () => {
      const userId = socket.data.userId;
      if (userId) {
        const user = users.get(userId);
        if (user) {
          user.isOnline = false;
          user.currentConnection = null;
          
          // Remove any connections involving this user
          Array.from(connections.keys()).forEach(key => {
            if (key.includes(userId)) {
              const conn = connections.get(key);
              if (conn) {
                const otherUserId = conn.user1 === userId ? conn.user2 : conn.user1;
                io.to(otherUserId).emit('connection-ended');
                connections.delete(key);
              }
            }
          });
          
          io.emit('users-update', Array.from(users.values()));
          console.log(`${user.name} disconnected`);
        }
      }
    });
  });

  return io;
}