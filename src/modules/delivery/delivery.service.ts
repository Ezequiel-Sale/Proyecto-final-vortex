import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { WebsocketGateway } from '../websockets/websocket.gateway';

@Injectable()
export class DeliveryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: WebsocketGateway,
  ) {}
  async create(cartId: string) {
    const cart = await this.prisma.cart.findUnique({
      where: { id: cartId },
      include: { user: true },
    });

    if (!cart) {
      throw new NotFoundException('Cart not found');
    }

    const existingDelivery = await this.prisma.delivery.findFirst({
      where: { cartId: cartId },
    });

    if (existingDelivery) {
      if (existingDelivery.status === 'NOTDELIVERED') {
        const delivery = await this.prisma.delivery.update({
          where: { id: existingDelivery.id },
          data: { status: 'PENDING' },
        });

        this.gateway.sendMessageToUser(
          cart.userId,
          'El correo ya tiene tu paquete, pronto lo recibirás en tu domicilio!',
        );
        return { delivery, message: 'Delivery updated successfully' };
      }
      return { existingDelivery, message: 'Delivery already exists' };
    }

    // Si no existe, creamos uno nuevo
    const delivery = await this.prisma.delivery.create({
      data: {
        cartId,
        userId: cart.userId,
        status: 'PENDING',
      },
    });

    this.gateway.sendMessageToUser(
      cart.userId,
      'El correo ya tiene tu paquete, pronto lo recibirás en tu domicilio!',
    );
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
    const delivery = await this.prisma.delivery.findMany({
      where: { isDeleted: false },
      include: {
        cart: { include: { cartLines: { include: { product: true } }, user: true } },
      },
    });

    const user = await this.prisma.user.findMany({
      where: { role: 'DELIVERY' },
      include: {
        deliveries: true,
      },
    });
    
    return { delivery, user };
  }

  async findAll() {
    const payment = await this.prisma.payment.findMany({
      where: { status: 'COMPLETED' },
      include: {
        cart: {
          include: {
            user: true,
            cartLines: { include: { product: true } },
            deliveries: true,
          },
        },
      },
    });
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }
  async findOne(id: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id, status: 'COMPLETED' },
      include: {
        cart: {
          include: {
            user: true,
            cartLines: { include: { product: true } },
            deliveries: true,
          },
        },
      },
    });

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

    this.gateway.sendMessageToUser(
      deliveryId,
      `El correo ya tiene tu paquete, pronto lo recibirás en tu domicilio!`,
    );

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

    if (!delivery.user) {
      throw new NotFoundException('User not found for this delivery');
    }

    console.log('ID recibido en remove:', delivery.user.id);

    this.gateway.sendMessageToUser(
      delivery.user.id,
      `Visitamos tu domicilio y no estabas, pronto te visitaremos nuevamente!`,
    );

    const updatedDelivery = await this.prisma.delivery.update({
      where: { id },
      data: { status: 'NOTDELIVERED' },
    });

    return updatedDelivery;
  }
}
