import { User } from "@/lib/types";

interface UserListProps {
  users: User[];
  currentUser: string;
  onRequestConnection: (userId: string) => void;
  activeChat: string | null;
}

export default function UserList({
  users,
  currentUser,
  onRequestConnection,
  activeChat,
}: UserListProps) {
  const otherUsers = users.filter((user) => user.id !== currentUser);

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h2 className="text-xl font-semibold mb-4 text-gray-800">
        Available Users
      </h2>
      <div className="space-y-3">
        {otherUsers.map((user) => (
          <div
            key={user.id}
            className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-3 h-3 rounded-full ${
                  user.isOnline ? "bg-green-500" : "bg-gray-300"
                }`}
              ></div>
              <div>
                <p className="font-medium text-gray-800">{user.name}</p>
                <p className="text-sm text-gray-500">
                  {user.currentConnection ? "In a chat" : "Available"}
                  {user.isOnline ? " • Online" : " • Offline"}
                </p>
              </div>
            </div>

            <button
              onClick={() => onRequestConnection(user.id)}
              disabled={!user.isOnline || activeChat === user.id}
              className={`px-4 py-2 rounded-md text-sm
    ${
      !user.isOnline
        ? "bg-gray-200 text-gray-400 cursor-not-allowed" // offline
        : activeChat === user.id
        ? "bg-green-500 text-white cursor-not-allowed" // connected
        : "bg-blue-500 text-white hover:bg-blue-600" // default connect
    }
  `}
            >
              {activeChat === user.id ? "Connected" : "Connect"}
            </button>
          </div>
        ))}
      </div>

      {/* <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm font-medium text-blue-800">Note:</p>
        <p className="text-sm text-blue-700 mt-1">
          Clicking "Connect" will disconnect any existing chats and send a request.
          Only one active connection per user is allowed.
        </p>
      </div> */}
    </div>
  );
}
