import { WebSocketGateway, WebSocketServer, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
// import { Server, Socket } from 'socket.io'; // Using any to avoid TS errors if package not installed
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: any;

  private logger: Logger = new Logger('EventsGateway');

  handleConnection(client: any) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: any) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  emitEmergencyCreated(emergency: any) {
    this.server.emit('emergencyCreated', emergency);
    this.server.emit('emergencyUpdated', emergency); // for generic refreshes
  }

  emitEmergencyUpdate(emergency: any) {
    this.server.emit('emergencyUpdated', emergency);
  }

  emitBedUpdate(bed: any) {
    this.server.emit('bedUpdated', bed);
  }

  emitPrescriptionCreated(dispensation: any) {
    this.server.emit('prescriptionCreated', dispensation);
  }

  emitLabOrderUpdated(order: any) {
    this.server.emit('labOrderUpdated', order);
  }

  emitDispensationUpdate(dispensation: any) {
    this.server.emit('dispensationUpdated', dispensation);
    this.server.emit('inventoryUpdated'); // Trigger inventory refresh
  }
}
