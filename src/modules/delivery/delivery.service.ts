import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DeliveryService {
  constructor(private readonly prisma: PrismaService) {}
  async create(cartId: string) {
    // Buscar el carrito asociado
    const cart = await this.prisma.cart.findUnique({
      where: { id: cartId },
      include: { user: true },
    });
  
    if (!cart) {
      throw new NotFoundException('Cart not found');
    }
  
    const existingDelivery = await this.prisma.delivery.findUnique({
      where: { cartId },
    });
  
    if (existingDelivery) {
      if (existingDelivery.status === 'NOTDELIVERED') {
        const delivery = await this.prisma.delivery.update({
          where: { id: existingDelivery.id },
          data: {
            status: 'PENDING',
          },
        });
        return {
          delivery,
          message: 'Delivery updated successfully',
        }
      }
    }
  
    const delivery = await this.prisma.delivery.create({
      data: {
        cartId,
        userId: cart.userId,
        status: 'PENDING',
      },
    });
  
    return { delivery, message: 'Delivery created successfully' };
  }

  async findOneDelivery(id: string) {
    const delivery = await this.prisma.delivery.findUnique({
      where: { id },
      include: { cart: true, user: true },
    });

    if (!delivery) {
      throw new NotFoundException('Delivery not found');
    }

    return delivery;
  }

  async findAllDelivery() {
    return this.prisma.delivery.findMany({
      where: { isDeleted: false },
      include: { cart: true, user: true },
    });
  }

  async findAll() {
    const payment = await this.prisma.payment.findMany({
      where: { status: 'COMPLETED' },
      include: { cart: { include: { user: true, cartLines: { include: { product: true } }, delivery: true } } },
    })
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }
  async findOne(id: string) {
   const payment = await this.prisma.payment.findUnique({
     where: { id, status: 'COMPLETED' },
     include: { cart: { include: { user: true, cartLines: { include: { product: true } }, delivery: true } } },
   })

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  async updateStatus(deliveryId: string, userPhone: string) {
    // Buscar el delivery y validar que exista
    const delivery = await this.prisma.delivery.findUnique({
      where: { id: deliveryId },
      include: { user: true },
    });

    if (!delivery) {
      throw new NotFoundException('Delivery not found');
    }

    // Validar el telefono del usuario
    if (delivery.user.phone !== userPhone) {
      throw new NotFoundException('Invalid phone for this delivery');
    }

    // Actualizar el estado a "DELIVERED"
    const updatedDelivery = await this.prisma.delivery.update({
      where: { id: deliveryId },
      data: { status: 'DELIVERED' },
    });

    return updatedDelivery;
  }

  async remove(id: string) {
    const delivery = await this.prisma.delivery.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!delivery) {
      throw new NotFoundException('Delivery not found');
    }

    const updatedDelivery = await this.prisma.delivery.update({
      where: { id },
      data: { status: 'NOTDELIVERED' },
    });

    return updatedDelivery;
  }

}
