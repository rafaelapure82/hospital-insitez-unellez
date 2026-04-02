import { io, Socket } from 'socket.io-client';
import { ref, onMounted, onUnmounted } from 'vue';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

class SocketService {
  private socket: Socket | null = null;
  
  constructor() {
    // Only connect when the class is initially constructed
    this.socket = io(SOCKET_URL, {
      autoConnect: true,
      transports: ['websocket', 'polling'],
    });
  }

  getSocket() {
    return this.socket!;
  }
}

const socketInstance = new SocketService();

export function useSocket() {
  const socket = socketInstance.getSocket();
  const isConnected = ref(socket.connected);

  onMounted(() => {
    const onConnect = () => { isConnected.value = true; };
    const onDisconnect = () => { isConnected.value = false; };
    
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);

    onUnmounted(() => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    });
  });

  return {
    socket,
    isConnected,
  };
}
