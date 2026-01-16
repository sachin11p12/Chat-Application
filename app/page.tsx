"use client";

import { useEffect, useState } from "react";
import Chat from "@/components/Chat";
import UserList from "@/components/UserList";
import ConnectionRequest from "@/components/ConnectionRequest";
import { socketService } from "@/lib/socket";
import { useChatStore } from "@/lib/store";
import { User } from "@/lib/types";

export default function HomePage() {
  const {
    currentUser,
    users,
    messages,
    activeChat,
    pendingRequest,
    setCurrentUser,
    setUsers,
    setMessages,
    addMessage,
    setActiveChat,
    setPendingRequest,
    clearChat,
  } = useChatStore();

  useEffect(() => {
    const socket = socketService.connect();

    // Listen for users update
    socket.on("users-update", (updatedUsers: User[]) => {
      setUsers(updatedUsers);
    });

    // Listen for connection requests
    socket.on(
      "connection-request",
      (request: {
        requestId: string;
        fromUser: string;
        fromUserId: string;
      }) => {
        setPendingRequest(request);
      }
    );

    // Listen for established connection
    socket.on(
      "connection-established",
      ({
        partnerId,
        partnerName,
      }: {
        partnerId: string;
        partnerName: string;
      }) => {
        setActiveChat(partnerId);
        setMessages([]);
        setPendingRequest(null);
      }
    );

    // Listen for ended connection
    socket.on("connection-ended", () => {
      clearChat();
    });

    // Listen for incoming messages
    socket.on("receive-message", (messageData: any) => {
      addMessage({
        id: Date.now().toString(),
        senderId: messageData.senderId,
        receiverId: messageData.receiverId,
        content: messageData.content,
        timestamp: new Date(messageData.timestamp),
      });
    });

    // Handle connection errors
    socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error);
    });

    return () => {
      socket.off("users-update");
      socket.off("connection-request");
      socket.off("connection-established");
      socket.off("connection-ended");
      socket.off("receive-message");
      socket.off("connect_error");
    };
  }, [
    setUsers,
    setMessages,
    addMessage,
    setActiveChat,
    setPendingRequest,
    clearChat,
  ]);

  const handleLogin = (userId: string) => {
    const socket = socketService.getSocket();
    if (socket) {
      setCurrentUser(userId);
      socket.emit("user-login", userId);
      clearChat();
    }
  };

  const handleRequestConnection = (toUserId: string) => {
    const socket = socketService.getSocket();
    if (socket && currentUser) {
      socket.emit("request-connection", {
        fromUserId: currentUser,
        toUserId,
      });
    }
  };

  const handleAcceptRequest = () => {
    if (pendingRequest) {
      const socket = socketService.getSocket();
      if (socket) {
        socket.emit("accept-request", {
          requestId: pendingRequest.requestId,
          acceptorId: currentUser,
        });
      }
    }
  };

  const handleRejectRequest = () => {
    setPendingRequest(null);
  };

  const sendMessage = (content: string) => {
    if (activeChat && currentUser) {
      const socket = socketService.getSocket();
      if (socket) {
        socket.emit("send-message", {
          to: activeChat,
          message: content,
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8 text-blue-600">
          Astro Chat
        </h1>

        {/* Connection Status */}
        <div className="mb-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm">
            <div
              className={`w-2 h-2 rounded-full ${
                socketService.isConnected() ? "bg-green-500" : "bg-red-500"
              }`}
            ></div>
            <span className="text-sm text-gray-600">
              {socketService.isConnected()
                ? "Connected to server"
                : "Disconnected"}
            </span>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          {/* User Selection & List */}
          <div className="md:w-1/3">
            <div className="bg-white rounded-lg shadow-md p-4 mb-4">
              <h2 className="text-xl font-semibold mb-4 text-blue-600">
                Select Your Identity
              </h2>
              <div className="flex gap-2 mb-6 text-gray-700">
                {["user1", "user2", "user3"].map((userId) => (
                  <button
                    key={userId}
                    onClick={() => handleLogin(userId)}
                    className={`px-4 py-2 rounded-md transition-colors ${
                      currentUser === userId
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200 hover:bg-gray-300"
                    }`}
                  >
                    {userId === "user1"
                      ? "User A"
                      : userId === "user2"
                      ? "User B"
                      : "User C"}
                  </button>
                ))}
              </div>

              {currentUser && (
                <p className="text-lg font-medium text-gray-800">
                  You are:{" "}
                  <span className="text-blue-600">
                    {currentUser === "user1"
                      ? "User A"
                      : currentUser === "user2"
                      ? "User B"
                      : "User C"}
                  </span>
                </p>
              )}
            </div>

            <UserList
              users={users}
              currentUser={currentUser}
              onRequestConnection={handleRequestConnection}
              activeChat={activeChat}
            />
          </div>

          {/* Chat Area */}
          <div className="md:w-2/3">
            {activeChat ? (
              <Chat
                messages={messages}
                onSendMessage={sendMessage}
                partnerName={
                  users.find((u) => u.id === activeChat)?.name || "Unknown"
                }
                currentUserId={currentUser}
              />
            ) : (
              <div className="bg-white rounded-lg shadow-md p-8 text-center h-150 flex flex-col justify-center">
                <h3 className="text-xl font-semibold mb-4 text-gray-800">
                  No Active Chat
                </h3>
                <p className="text-gray-600 mb-6">
                  {currentUser
                    ? "Select a user from the list to start a conversation."
                    : "Please select your identity first."}
                  <br />
                  Only one-on-one connections are allowed.
                </p>
                <div className="mt-6 p-4 bg-blue-50 rounded-lg max-w-md mx-auto">
                  <p className="font-medium text-blue-800 mb-2">
                    Connection Rules:
                  </p>
                  <ul className="text-sm text-blue-700 space-y-1 text-left">
                    <li>• Only two users can chat at a time</li>
                    <li>• New connection request disconnects existing ones</li>
                    <li>
                      • Accepting a request connects you with the requester
                    </li>
                    <li>• Previous chat automatically ends</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div> 
        {/* Connection Request Modal */}
        {pendingRequest && (
          <ConnectionRequest
            fromUser={pendingRequest.fromUser}
            onAccept={handleAcceptRequest}
            onReject={handleRejectRequest}
          />
        )}
      </div>
    </div>
  );
}
