This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

# Real Time Chat

Real Time Chat is a real-time, one-on-one chat application built with **Next.js** and **Socket.io**. It demonstrates how to manage user identities, connection requests, and instant messaging in a modern web environment.

## 🚀 Tech Stack

| Technology | Purpose |
|-----------|---------|
| **Next.js 16 (App Router)** | Core framework for React and routing |
| **React 19** | Component-based UI library |
| **Socket.io** | Real-time WebSocket communication |
| **Zustand** | Global state management for messages and user status |
| **Tailwind CSS 4** | Modern utility-first styling |
| **TypeScript** | Static typing for better developer experience |
| **Node.js (Custom Server)** | Integrates Express with Next.js and Socket.io |

## 🏗️ Architecture

The project follows a **Client–Server architecture** with a strong focus on real-time event handling.

### 1. Custom Server (`server.js`)

Unlike a standard Next.js application, this project uses a custom Node.js server.

- **Next.js Integration**: Handles standard HTTP requests.
- **Socket.io Server**: Maintains an in-memory list of users (User A, User B, User C) and manages real-time connections.
- **Connection Logic**:
  - Each user can have only one active chat at a time.
  - If a user accepts a new connection request, any existing chat connection is automatically terminated.

### 2. Frontend State Management (`lib/store.ts`)

The application uses **Zustand** to manage global state, including:

- **currentUser**: The identity selected by the user.
- **users**: List of all users and their online/connection status.
- **messages**: Chat history for the active conversation.
- **activeChat**: The ID of the currently connected chat partner.

### 3. Real-time Communication (`lib/socket.ts`)

A singleton **SocketService** manages the Socket.io connection, allowing components to:

- Emit events such as `send-message` and `request-connection`
- Listen for real-time updates like connection requests, acceptances, and incoming messages

## 🛠️ Core Features

### Identity Management

Users select an identity (User A, User B, or User C) to “log in”. This identity maps directly to a server-side session stored in memory.

### Connection Workflow

1. **Request**: User A sends a connection request to User B.
2. **Notification**: User B receives a real-time notification via Socket.io.
3. **Acceptance**: If accepted, the server establishes a direct chat between User A and User B.
4. **Collision Handling**:  
   If User B was already chatting with User C, that connection is automatically terminated before starting the new one with User A.

### Messaging

Messages are sent using the `send-message` event.

- The server receives the message.
- It instantly relays the message to the recipient.
- The message is also echoed back to the sender to ensure immediate UI updates.

## screenshots
<img width="1538" height="642" alt="image" src="https://github.com/user-attachments/assets/b6927844-b781-4fb9-834a-cca2ceb51f8d" />
<img width="1296" height="583" alt="image" src="https://github.com/user-attachments/assets/05321114-b7bb-4a14-a4d5-1c2f53164897" />
<img width="769" height="677" alt="image" src="https://github.com/user-attachments/assets/f564cabf-498f-4d38-b16f-b0e846396bae" />
<img width="1257" height="644" alt="image" src="https://github.com/user-attachments/assets/954b8b30-46ee-4f4f-9214-72ecc5707821" />
<img width="720" height="437" alt="image" src="https://github.com/user-attachments/assets/2c04fb97-92ff-49db-ac37-2ebafeefe5a4" />

