interface ConnectionRequestProps {
  fromUser: string;
  onAccept: () => void;
  onReject: () => void;
}

export default function ConnectionRequest({
  fromUser,
  onAccept,
  onReject,
}: ConnectionRequestProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 className="text-xl font-semibold mb-4">Connection Request</h3>
        <p className="text-gray-700 mb-6">
          <span className="font-medium">{fromUser}</span> wants to connect with
          you. Accepting will disconnect any existing chats.
        </p>

        <div className="flex gap-3">
          <button
            onClick={onAccept}
            className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
          >
            Accept
          </button>
          <button
            onClick={onReject}
            className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
          >
            Reject
          </button>
        </div>

        <p className="text-sm text-gray-500 mt-4 text-center">
          You have 30 seconds to respond
        </p>
      </div>
    </div>
  );
}
