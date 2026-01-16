import { NextRequest } from 'next/server';

// This route is just a placeholder for socket.io to work
// The actual socket server runs separately
export async function GET(req: NextRequest) {
  return new Response(JSON.stringify({ 
    message: 'Socket.io is running on the server' 
  }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

export async function POST(req: NextRequest) {
  return new Response(JSON.stringify({ 
    message: 'Socket.io is running on the server' 
  }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
    },
  });
}