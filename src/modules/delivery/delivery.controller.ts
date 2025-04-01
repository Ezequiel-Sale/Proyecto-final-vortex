import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { DeliveryService } from './delivery.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RoleEnum } from 'src/common/constants';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RoleEnum.SUPERADMIN, RoleEnum.USER, RoleEnum.DELIVERY)
@Controller('delivery')
export class DeliveryController {
  constructor(private readonly deliveryService: DeliveryService) {}

  @Post(':cartId')
  create(@Param('cartId') cartId: string) {
    return this.deliveryService.create(cartId);
  }
  
  @Get()
  findAllDelivery() {
    return this.deliveryService.findAllDelivery();
  }
  
  @Get(':id')
  findOneDelivery(@Param('id') id: string) {
    return this.deliveryService.findOneDelivery(id);
  }
  @Patch('status/:id')
  updateStatus(@Param('id') id: string, @Body('phone') phone: string) {
    return this.deliveryService.updateStatus(id, phone);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.deliveryService.remove(id);
  }
  
  @Get('all/carts')
  findAll() {
    return this.deliveryService.findAll();
  }
  @Get('cart/:id')
  findOne(@Param('id') id: string) {
    return this.deliveryService.findOne(id);
  }

}
