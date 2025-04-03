import { Module } from '@nestjs/common';
import { DeliveryService } from './delivery.service';
import { DeliveryController } from './delivery.controller';
import { WebSocketModule } from '../websockets/websocket.module';

@Module({
  controllers: [DeliveryController],
  providers: [DeliveryService],
  imports: [WebSocketModule]
})
export class DeliveryModule {}
