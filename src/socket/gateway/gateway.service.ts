import { Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,

} from '@nestjs/websockets';
import { FamilymemberService } from 'src/app/services/familymember/familymember.service';
import { LiveLocationService } from 'src/app/api/live-location/live-location.service';
import { BookingService } from 'src/app/api/booking/booking.service';
import { FirebaseService } from 'src/app/services/firebase/firebase.service';
import { DeliveryOrdersService } from 'src/app/api/delivery-orders/delivery-orders.service';
import { NotifyService } from 'src/app/services/notifications/notification.service';
import { OrderStatus } from 'src/app/schema';
interface IJoinUser {
  userId: string;
  // type: 'USER' | "FAMILY_MEMBER"
  // token?:string;
}

interface IPressSOS {
  userId: string;
  channelName: string
}

interface IStartVideoCall extends IPressSOS {
  fullname: string
}

interface IMessage {
  agoraMessageId: string;
  roomId: string;
  senderId: string;
  createdOn: Date;
  avatar: string;

  image: string;
  document: string;
  audio: string;
  text: string;
  type: 'text' | 'image' | 'audio' | 'document'
}
interface IJoinRoom {
  senderId: string;
  receiverId: string
}

interface IAmbulanceLocation {
  ambulanceId: string;
  lat: number;
  lng: number;
  bookingId: string;
}

interface IDeliveryOrderLocation {
  driverId: string;
  orderId: string;
  lat: number;
  lng: number;
}

// @WebSocketGateway({
//   transports: ['websocket'],
//   cors: {
//     origin: '*',
//     allowedHeaders: "*",
//     credentials: true,
//     methods: "*",
//   },
// })
@WebSocketGateway({
  cors: {
    origin: '*',
    allowedHeaders: '*',
    credentials: true,
    methods: '*',
  },
})
export class GatewayService implements OnGatewayConnection, OnGatewayDisconnect {
  constructor(private readonly familyMemberService: FamilymemberService,
    private readonly liveLocationService: LiveLocationService,
    private readonly BookingService: BookingService,
    private readonly FirebaseService: FirebaseService,
    private readonly DeliveryOrdersService: DeliveryOrdersService,
    private readonly notifyService: NotifyService
  ) { }

  private client: Map<string, Set<string>> = new Map();

  @WebSocketServer()
  server: Server;

  handleConnection(@ConnectedSocket() socket: Socket) {
    // Client connected
  }

  handleDisconnect(@ConnectedSocket() socket: Socket) {
    // Client disconnected
    if (socket['userId']) {
      const userKey = `${socket['userId']}`;
      if (this.client.has(userKey)) {
        const userSet = this.client.get(userKey);
        userSet.delete(socket.id);
        if (userSet.size === 0) {
          this.client.delete(userKey);
        }
      }
    }
  }

  @SubscribeMessage('join-users')
  async joinUser(@MessageBody() model: Record<string, number>, @ConnectedSocket() client: Socket) {
    const userKey = `${model.userId}`;

    if (!this.client.has(userKey)) {
      this.client.set(userKey, new Set());
    }

    const userSet = this.client.get(userKey);
    userSet.add(client.id);

    client['userId'] = model.userId;
    client.emit("join-users", { success: true });
  }

  @SubscribeMessage('get-family-members')
  async getFamilyMember(@MessageBody() model: { userId: number }, @ConnectedSocket() client: Socket) {
    const userData = await this.familyMemberService.getFamilyMember(model.userId) ?? [];

    const familyMembers = userData.family.map(member => ({
      id: member.id,
      first_name: member.first_name,
      last_name: member.last_name,
      email: member.email,
      picture: member.picture,
      status: this.client.has(`${member.id}`) ? "online" : "offline"
    }));

    client.emit('get-family-members', familyMembers);
  }



  @SubscribeMessage('start-video-call')
  async startVideoCall(@MessageBody() model: IStartVideoCall, @ConnectedSocket() client: Socket) {

    const { userId, channelName, fullname } = model;

    client.emit('start-video-call', { success: true });
    // will fire to family members socket ids, if they are online
    this.server.to([]).emit('receive-video-call-alert', { userId, channelName, fullname })
  }


  @SubscribeMessage('create-message')
  async createMessage(@MessageBody() model: IMessage, @ConnectedSocket() client: Socket) {

  }

  @SubscribeMessage('join-room')
  async joinRoom(@MessageBody() model: IJoinRoom, @ConnectedSocket() client: Socket) {

  }
  // @SubscribeMessage('ambulance_location_update')


  // async updateAmbulanceLocation(
  //   @MessageBody() model: IAmbulanceLocation,
  //   @ConnectedSocket() client: Socket,
  // ) {
  //   const { ambulanceId, lat, lng, liveLocationName, bookingId } = model;

  //   const booking = await this.BookingService.getBooking(bookingId);
  //   if (!booking) return;

  //   const customerId = booking?.customer?.[0]?.id;
  //   if (!customerId) return;

  //   const userData = await this.BookingService.getUserData(customerId);
  //   if (!userData) return;

  //   const familyMembersIds = userData.family?.map(member => member.id) ?? [];
  //   const allRelevantUserIds = [customerId, ...familyMembersIds];

  //   const updatePayload: Record<string, any> = {
  //     ambulanceId,
  //     location: { type: "Point", coordinates: [lng,lat] }, 
  //     liveLocationName
  //   };

  //   const liveLocation = await this.liveLocationService.getByAmbulanceId(ambulanceId);

  //   if (liveLocation && !liveLocation.isPicked) {
  //     const isAtPickup = this.isWithinRange(
  //       { lng,lat },
  //       {
  //         lat: booking.pickup[0].locationLatLng.lat,
  //         lng: booking.pickup[0].locationLatLng.lng
  //       },
  //       50
  //     );

  //     if (isAtPickup) {
  //       updatePayload['isPicked'] = true
  //       await this.sendProximityNotification(
  //         booking.customer[0].fcmToken,
  //         'Ambulance Arrived',
  //         'Your ambulance has arrived',
  //         bookingId
  //       );
  //     }
  //   }

  //   if (liveLocation?.isPicked && !liveLocation.isDropped) {
  //     const isAtDrop = this.isWithinRange(
  //       { lat, lng },
  //       {
  //         lat: booking.drop[0].locationLatLng.lat,
  //         lng: booking.drop[0].locationLatLng.lng
  //       },
  //       50
  //     );

  //     if (isAtDrop) {
  //       updatePayload['isDropped'] = true
  //       await this.sendProximityNotification(
  //         booking.customer[0].fcmToken,
  //         'Ambulance Reached Destination',
  //         'Ambulance has reached your destination',
  //         bookingId
  //       );
  //     }
  //   }

  //   await this.liveLocationService.updateLocation(ambulanceId, updatePayload);

  //   const socketIds: string[] = allRelevantUserIds.flatMap(id => {
  //     const sockets = this.client.get(`${id}`);
  //     return sockets ? Array.from(sockets) : [];
  //   });

  //   if (socketIds.length > 0) {
  //     this.server.to(socketIds).emit('ambulance_location_update', {
  //       ambulance_id: ambulanceId,
  //       lat,
  //       lng,
  //     });
  //   }
  // }

//   @SubscribeMessage('ambulance_location_update')
// async updateAmbulanceLocation(
//   @MessageBody() model: IAmbulanceLocation,
//   @ConnectedSocket() client: Socket,
// ) {
//   const { ambulanceId, lat, lng, liveLocationName, bookingId } = model;

//   const booking = await this.BookingService.getBooking(bookingId);
//   if (!booking) return;

//   const customerId = booking?.customer?.[0]?.id;
//   if (!customerId) return;

//   // user data + family members
//   const userData = await this.BookingService.getUserData(customerId);
//   if (!userData) return;

//   const familyMembersIds = userData.family?.map(member => member.id) ?? [];
//   const allRelevantUserIds = [customerId, ...familyMembersIds];

//   // update payload
//   const updatePayload: Record<string, any> = {
//     ambulanceId,
//     location: { type: "Point", coordinates: [lng, lat] },
//     liveLocationName
//   };

//   // db me location update
//   await this.liveLocationService.updateLocation(ambulanceId, updatePayload);

//   // relevant users ke sockets nikaal lo
//   const socketIds: string[] = allRelevantUserIds.flatMap(id => {
//     const sockets = this.client.get(`${id}`);
//     return sockets ? Array.from(sockets) : [];
//   });

//   // unko location bhej do
//   if (socketIds.length > 0) {
//     this.server.to(socketIds).emit('ambulance_location_update', {
//       ambulance_id: ambulanceId,
//       lat,
//       lng,
//       liveLocationName
//     });
//   }
// }

@SubscribeMessage('ambulance_location_update')
async updateAmbulanceLocation(
  @MessageBody() model: IAmbulanceLocation,
  @ConnectedSocket() client: Socket,
) {
  const { ambulanceId, lat, lng, bookingId } = model;
  console.log(model, "here is model");

  const booking = await this.BookingService.getBooking(bookingId);
  console.log(booking, "here is booking");
  if (!booking) return;

  const customerId = booking?.customer?.[0]?.id;
  const driverId = booking.driverId;
  console.log(customerId, "here is customerId");
  console.log(driverId, "here is driverId");
  if (!customerId) return;

  // update payload
  const updatePayload: Record<string, any> = {
    ambulanceId,
    location: { type: "Point", coordinates: [lng, lat] },
  };

  // db me location update
  await this.liveLocationService.updateLocation(ambulanceId, updatePayload);

  // Collect all relevant socket IDs (customer + driver)
  const allSocketIds: string[] = [];

  // Customer sockets
  const customerSockets = this.client.get(`${customerId}`);
  if (customerSockets) {
    allSocketIds.push(...Array.from(customerSockets));
  }

  // Driver sockets (if driverId exists)
  if (driverId) {
    const driverSockets = this.client.get(`${driverId}`);
    if (driverSockets) {
      allSocketIds.push(...Array.from(driverSockets));
    }
  }

  console.log(allSocketIds, "all socketIds including driver");

  // Emit to all relevant sockets (customer + driver)
  if (allSocketIds.length > 0) {
    this.server.to(allSocketIds).emit('ambulance_location_update', {
      ambulance_id: ambulanceId,
      lat,
      lng,
      bookingId
    });
  }
}

  // Utility method for distance calculation (Haversine formula)
  private calculateDistanceInMeters(from: { lat: number, lng: number }, to: { lat: number, lng: number }): number {
    const toRad = (value: number) => (value * Math.PI) / 180;
    const R = 6371000;

    const dLat = toRad(to.lat - from.lat);
    const dLng = toRad(to.lng - from.lng);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) *
      Math.sin(dLng / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  //Distance check logic
  private isWithinRange(
    current: { lat: number, lng: number },
    target: { lat: number, lng: number },
    range: number = 50
  ): boolean {
    const distance = this.calculateDistanceInMeters(current, target);
    return distance <= range;
  }

  //Centralized FCM notification sender
  private async sendProximityNotification(
    token: string,
    title: string,
    body: string,
    bookingId: number | string
  ) {
    await this.FirebaseService.sendMessage({
      token,
      data: {
        title,
        body,
        booking_id: `${bookingId}`,
        collapseKey: title,
        sound: 'Message.mp3'
      }
    });
  }

  @SubscribeMessage('delivery_order_location_update')
  async updateDeliveryOrderLocation(
    @MessageBody() model: IDeliveryOrderLocation,
    @ConnectedSocket() client: Socket,
  ) {
    const { driverId, orderId, lat, lng } = model;
    console.log(model, "delivery order location update model");

    // Get the order from database
    const order = await this.DeliveryOrdersService.findOne(orderId);
    if (!order) {
      console.log("Order not found:", orderId);
      return;
    }

    const clientId = order.client_id;
    if (!clientId) {
      console.log("Client ID not found for order:", orderId);
      return;
    }

    // Get rider/driver ID from order
    const riderId = order.rider?.[0]?.id;
    if (!riderId || riderId !== driverId) {
      console.log("Rider ID mismatch or not found");
      return;
    }

    // Update rider location in database
    try {
      const updatePayload: Record<string, any> = {
        location: { type: "Point", coordinates: [lng, lat] },
      };
      
      // Update location by driverId (for riders)
      await this.liveLocationService.updateLocationByDriverId(driverId, {
        ...updatePayload,
        latitude: lat,
        longitude: lng
      });
    } catch (error) {
      console.error("Error updating rider location in database:", error);
      // Continue even if location update fails - socket emission is still important
    }

    // Check proximity to pickup and drop locations for notifications
    if (order.pickup && order.pickup.length > 0 && (order.status === OrderStatus.ACCEPTED || order.status === OrderStatus.ONGOING)) {
      const pickupPoint = order.pickup[0];
      const isAtPickup = this.isWithinRange(
        { lat, lng },
        {
          lat: pickupPoint.latitude,
          lng: pickupPoint.longitude
        },
        50 // 50 meters range
      );

      if (isAtPickup) {
        // Send notification to client that rider has arrived at pickup
        try {
          const [err, clientTokenResponse] = await this.notifyService.getDoctorFcmToken([clientId]);
          if (!err && clientTokenResponse?.fcmTokens?.length) {
            const clientToken = clientTokenResponse.fcmTokens[0];
            const fcmToken = clientToken.fcmToken;
            if (fcmToken) {
              await this.FirebaseService.sendMessage({
                token: fcmToken,
                data: {
                  title: 'Rider Arrived at Pickup',
                  body: 'Your delivery rider has arrived at the pickup location',
                  order_id: orderId,
                  type: 'delivery-order-pickup',
                  collapseKey: 'Rider Arrived'
                },
              });
            }
          }
        } catch (error) {
          console.error("Error sending pickup notification:", error);
        }
      }
    }

    if (order.drop && order.drop.length > 0 && order.status === OrderStatus.ONGOING) {
      const dropPoint = order.drop[0];
      const isAtDrop = this.isWithinRange(
        { lat, lng },
        {
          lat: dropPoint.latitude,
          lng: dropPoint.longitude
        },
        50 // 50 meters range
      );

      if (isAtDrop) {
        // Send notification to client that rider has arrived at drop location
        try {
          const [err, clientTokenResponse] = await this.notifyService.getDoctorFcmToken([clientId]);
          if (!err && clientTokenResponse?.fcmTokens?.length) {
            const clientToken = clientTokenResponse.fcmTokens[0];
            const fcmToken = clientToken.fcmToken;
            if (fcmToken) {
              await this.FirebaseService.sendMessage({
                token: fcmToken,
                data: {
                  title: 'Rider Arrived at Destination',
                  body: 'Your delivery rider has arrived at the destination',
                  order_id: orderId,
                  type: 'delivery-order-drop',
                  collapseKey: 'Rider Arrived'
                },
              });
            }
          }
        } catch (error) {
          console.error("Error sending drop notification:", error);
        }
      }
    }

    // Collect all relevant socket IDs (client + driver)
    const allSocketIds: string[] = [];

    // Client sockets
    const clientSockets = this.client.get(`${clientId}`);
    if (clientSockets) {
      allSocketIds.push(...Array.from(clientSockets));
    }

    // Driver sockets
    const driverSockets = this.client.get(`${driverId}`);
    if (driverSockets) {
      allSocketIds.push(...Array.from(driverSockets));
    }

    console.log(allSocketIds, "all socketIds for delivery order tracking");

    // Emit location update to all relevant sockets (client + driver)
    if (allSocketIds.length > 0) {
      this.server.to(allSocketIds).emit('delivery_order_location_update', {
        driver_id: driverId,
        order_id: orderId,
        lat,
        lng,
      });
    }
  }

}
