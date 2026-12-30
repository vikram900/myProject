import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AcceptOrderDto, CreateDeliveryOrderDto, EndRideDto, StartRiderDto, RejectOrderDto, RiderResponseDto, ReachedAtDeliveryLocationDto, VerifyDeliveryOtpDto, MarkPickupDto } from './dto/create-delivery-order.dto';
import { UpdateDeliveryOrderDto } from './dto/update-delivery-order.dto';
import { Order, OrderSchema, FcmToken, OrderStatus, RiderResponse, RiderResponseSchema, USER } from 'src/app/schema';
import { v4 as uuid } from 'uuid';
import { FirebaseService } from 'src/app/services/firebase/firebase.service';
import { LiveLocationService } from '../live-location/live-location.service';
import { Driver } from 'src/app/schema';
import { NotifyService } from 'src/app/services/notifications/notification.service';
import { PharmacyService } from 'src/app/services/pharmacy/pharmacy.service';
import { TwilioService } from 'src/app/services/twilio/twilio.service';
import { WalletService } from '../wallet/wallet.service';
import { WalletHistoryService } from '../wallet-history/wallet-history.service';
import { ActionType, ValueType } from 'src/app/schema/wallet-history.schema';

@Injectable()
export class DeliveryOrdersService {
  // In-memory storage for delivery OTPs: orderId -> { otp, expiresAt }
  private deliveryOtpStorage: Map<string, { otp: string; expiresAt: number }> = new Map();

  constructor(
    @InjectModel('Order') private readonly orderModel: Model<Order>,
    private fireBaseService: FirebaseService,
    @InjectModel(FcmToken.name) private fcmModel: Model<FcmToken>,
    private liveLocationService: LiveLocationService,
    @InjectModel(Driver.name) private driverModel: Model<Driver>,
    private readonly notifyService: NotifyService,
    private readonly pharmacyService: PharmacyService,
    @InjectModel(RiderResponse.name) private readonly riderResponseModel: Model<RiderResponse>,
    @InjectModel(USER.name) private readonly userModel: Model<USER>,
    private readonly twilioService: TwilioService,
    private readonly walletService: WalletService,
    private readonly walletHistoryService: WalletHistoryService,

  ) { }

 
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Radius of the Earth in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // Distance in kilometers
    return distance;
  }


  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  private calculateDeliveryPrice(pickup: any[], drop: any[]): { distance: number; price: number } {
    let totalDistance = 0;

    // Calculate distance from pickup to drop
    if (pickup.length > 0 && drop.length > 0) {
      const pickupPoint = pickup[0];
      const dropPoint = drop[0];

      if (pickupPoint.latitude && pickupPoint.longitude &&
        dropPoint.latitude && dropPoint.longitude) {

        // Validate coordinates are within reasonable bounds
        if (this.isValidCoordinate(pickupPoint.latitude, pickupPoint.longitude) &&
          this.isValidCoordinate(dropPoint.latitude, dropPoint.longitude)) {
          totalDistance = this.calculateDistance(
            pickupPoint.latitude,
            pickupPoint.longitude,
            dropPoint.latitude,
            dropPoint.longitude

          );
        } else {
          throw new Error('Invalid coordinates provided for pickup or drop location');
        }
      } else {
        throw new Error('Missing coordinates for pickup or drop location');
      }
    } else {
      throw new Error('Pickup and drop locations are required for price calculation');
    }
    // Price calculation: 10 rupees per kilometer
    const price = Math.round(totalDistance * 10);

    return { distance: totalDistance, price };
  }


  private isValidCoordinate(latitude: number, longitude: number): boolean {
    return latitude >= -90 && latitude <= 90 &&
      longitude >= -180 && longitude <= 180 &&
      !isNaN(latitude) && !isNaN(longitude);
  }

  /**
   * Normalize phone number to include country code
   */
  private normalizePhoneNumber(phone: string): string | null {
    if (!phone) return null;
    const cleanedNumber = phone.replace(/\s+/g, '');
    return cleanedNumber.startsWith('+91') ? cleanedNumber : `+91${cleanedNumber}`;
  }

  /**
   * Get phone number from client_id (userId) using request/doctor/profile API
   */
  private async getPhoneFromClientId(clientId: string): Promise<string | null> {
    try {
      const [err, profileResponse] = await this.notifyService.getDoctorProfile(clientId);
      
      if (err) {
        console.error('Error getting profile from API:', err);
        return null;
      }
      
      if (!profileResponse) {
        console.error('Profile response is null or undefined for clientId:', clientId);
        return null;
      }
      
      // Try different possible response structures
      let profile = null;
      
      // Structure 1: { success: true, data: { profile: {...} } } or { data: { profile: {...} } }
      if (profileResponse.data && profileResponse.data.profile) {
        profile = profileResponse.data.profile;
      }
      // Structure 2: { profile: {...} } (direct profile in response)
      else if (profileResponse.profile) {
        profile = profileResponse.profile;
      }
      // Structure 3: Response is the profile directly (has phone_number field)
      else if (profileResponse.phone_number) {
        profile = profileResponse;
      }
      
      if (!profile) {
        console.error('Invalid profile response structure for clientId:', clientId, 'Response keys:', Object.keys(profileResponse || {}));
        return null;
      }
      
      const phoneNumber = profile.phone_number;
      const isdCode = profile.isd_code;
      
      if (!phoneNumber) {
        console.error('Phone number not found in profile for clientId:', clientId);
        return null;
      }
      
      // If isd_code exists, format as +{isd_code}{phone_number}
      // Otherwise, return just phone_number (normalizePhoneNumber will add +91)
      if (isdCode) {
        // Remove any existing + sign and spaces
        const cleanedIsd = isdCode.toString().replace(/\+|\s/g, '');
        const cleanedPhone = phoneNumber.toString().replace(/\s/g, '');
        return `+${cleanedIsd}${cleanedPhone}`;
      }
      
      return phoneNumber.toString();
    } catch (error) {
      console.error('Error getting phone from client_id via profile API:', error);
      return null;
    }
  }

  /**
   * Send SMS as backup when push notification is sent
   */
  private async sendSMSBackup(phoneNumber: string | null, message: string): Promise<void> {
    if (!phoneNumber) return;
    
    try {
      const normalizedPhone = this.normalizePhoneNumber(phoneNumber);
      if (normalizedPhone) {
        await this.twilioService.sendSms(normalizedPhone, message).catch(err => {
          console.error('Failed to send SMS backup:', err);
        });
      }
    } catch (error) {
      console.error('Error sending SMS backup:', error);
    }
  }

  async create(createDeliveryOrderDto: CreateDeliveryOrderDto): Promise<{ order: Order; distance: number; price: number }> {
    // Calculate distance and price
    const { distance, price } = this.calculateDeliveryPrice(
      createDeliveryOrderDto.pickup,
      createDeliveryOrderDto.drop
    );

    const order = new this.orderModel({
      orderId: uuid(),
      price: price,
      ...createDeliveryOrderDto,rider:[],vehicle:[]
    });


    const savedOrder = await order.save();
    // Send push notification to riders specified in the rider array
    if (createDeliveryOrderDto.rider && createDeliveryOrderDto.rider.length > 0) {
      for (const rider of createDeliveryOrderDto.rider) {
        if (!rider.id) continue;
        
        try {
          const driver = await this.driverModel.findOne({ driverId: rider.id });
          if (!driver || !driver.userId) continue;
          
          const fcm = await this.fcmModel.findOne({ userId: driver.userId });
          if (fcm && fcm.fcmToken) {
            await this.fireBaseService.sendMessage({
              token: fcm.fcmToken,
              data: {
                title: 'New Delivery Order',
                body: 'A new delivery order is available for you.',
                order_id: savedOrder.orderId,
                type: 'delivery-order',
                sound: 'Message.mp3'
              },
            });
          }

          // Send SMS backup to rider
          if (driver.phoneNumber) {
            const smsMessage = `New delivery order #${savedOrder.order_id} is available for you. Please check the app. - DOCTY`;
            await this.sendSMSBackup(driver.phoneNumber, smsMessage);
          }
        } catch (error) {
          console.error(`Failed to send notification to rider ${rider.id}:`, error);
        }
      }
    }

    return { order: savedOrder, distance, price };
  }

  async findAll(): Promise<Order[]> {
    return await this.orderModel.find().exec();
  }

  async findOne(order_id: string): Promise<Order> {
    // Try to find by orderId first, then by order_id (pharmacy order ID)
    const order = await this.orderModel.findOne({ 
      $or: [
        { orderId: order_id },
        { order_id: order_id }
      ]
    }).exec();
    if (!order) {
      throw new NotFoundException(`Order with ID ${order_id} not found`);
    }
    return order;
  }

  /**
   * Calculate price for an existing order
   */
  async calculateOrderPrice(order_id: string): Promise<{ distance: number; price: number }> {
    const order = await this.orderModel.findOne({ orderId: order_id }).exec();
    if (!order) {
      throw new NotFoundException(`Order with ID ${order_id} not found`);
    }

    return this.calculateDeliveryPrice(order.pickup, order.drop);
  }

  async update(order_id: string, updateData: UpdateDeliveryOrderDto): Promise<Order> {
    const updatePayload: any = { ...updateData };

    if (updateData.order_date) {
      updatePayload.order_date = new Date(updateData.order_date);
    }

    if (updateData.vehicle) {
      updatePayload.vehicle = [updateData.vehicle];
    }

    if (updateData.rider) {
      updatePayload.rider = [updateData.rider];
    }

    const order = await this.orderModel.findOneAndUpdate(
      { orderId: order_id },
      updatePayload,
      { new: true }
    ).exec();

    if (!order) {
      throw new NotFoundException(`Order with ID ${order_id} not found`);
    }
    return order;
  }

  async remove(order_id: string): Promise<Order> {
    const order = await this.orderModel.findOneAndDelete({ orderId: order_id }).exec();
    if (!order) {
      throw new NotFoundException(`Order with ID ${order_id} not found`);
    }
    return order;
  }

  async findByStatus(status: string): Promise<Order[]> {
    return await this.orderModel.find({ status }).exec();
  }

  async findByClientId(client_id: string): Promise<Order[]> {
    return await this.orderModel.find({ client_id }).exec();
  }

  async findByCategory(order_category: string): Promise<Order[]> {
    return await this.orderModel.find({ order_category }).exec();
  }

  async getNearbyRiders(latitude: number, longitude: number) {
    if (latitude === undefined || longitude === undefined) {
      throw new BadRequestException('Latitude and Longitude are required');
    }
    return await this.liveLocationService.getNearbyRiderLocations(latitude, longitude);
  }

  async acceptOrder(model: AcceptOrderDto) {
    const { driverId, orderId } = model;

    // First, get the order to check if it exists and get rider list
    const order = await this.orderModel.findOne({ $or: [
      { orderId: orderId },
      { order_id: orderId }
    ] });

    if (!order) {
      throw new BadRequestException('Order not found')
    }

    // Check if order is already accepted
    if (order.status === OrderStatus.ACCEPTED || order.status === OrderStatus.ONGOING || order.status === OrderStatus.COMPLETED) {
      throw new BadRequestException('Order has been already accepted')
    }

    const driver = await this.driverModel.findOne({ driverId });

    if (!driver) {
      throw new BadRequestException('Driver not found')
    }

   
    const orderIdForResponse = order.order_id || order.orderId;
    const riderResponse = new this.riderResponseModel({
      order_id: orderIdForResponse,
      rider_id: driverId,
      response: 'accepted',
      responded_at: new Date()
    });
    await riderResponse.save();

    
    const updatedOrder = await this.orderModel.findOneAndUpdate(
      { 
        orderId: orderId,
        status: OrderStatus.PENDING  // Only update if still pending
      },
      {
        $set: {
          status: OrderStatus.ACCEPTED,
          rider: [{ id: driver.driverId, name: [driver.firstName, driver.lastName].join(" "), photo: driver.profilePic }]
        }
      },
      { new: true }  
    );

    // If update returned null, it means someone else already accepted it
    if (!updatedOrder) {
      throw new BadRequestException('Order has been already accepted by another rider')
    }

    // Update live location status to 'booked' when order is accepted
    try {
      await this.liveLocationService.updateLocationByDriverId(driverId, {
        status: 'booked',
        modifiedOn: new Date()
      });
    } catch (error) {
      console.error('Failed to update live location status to booked:', error);
      // Don't throw error, order is already accepted
    }

    // // STEP 5: Send assignment event to Pharmacy Backend
    // try {
    //   const pharmacyOrderId = order.order_id || order.orderId;
    //   const [err, pharmacyResponse] = await this.pharmacyService.assignRider(
    //     pharmacyOrderId,
    //     driverId
    //   );
    //   if (err) {
    //     console.error('Failed to notify pharmacy backend:', err);
    //   } else {
    //     // Send rider_assigned notification to customer
    //     const driverName = `${driver.firstName} ${driver.lastName}`;
    //     await this.pharmacyService.sendDeliveryStatusUpdate(
    //       pharmacyOrderId,
    //       driverId,
    //       'rider_assigned',
    //       { rider_name: driverName }
    //     );
    //   }
    // } catch (error) {
    //   console.error('Error calling pharmacy backend:', error);
    // }

    // Send notification to client
    try {
      const clientId = order.client_id;
      if (clientId) {
        let [err, clientTokenResponse] = await this.notifyService.getDoctorFcmToken([clientId]);
        if (!err && clientTokenResponse?.fcmTokens?.length) {
          const clientToken = clientTokenResponse.fcmTokens[0];
          const fcmToken = clientToken.fcmToken;
          
          if (fcmToken) {
            await this.fireBaseService.sendMessage({
              token: fcmToken,
              data: {
                title: 'Order Accepted',
                body: `Your delivery order has been accepted by ${driver.firstName} ${driver.lastName}`,
                order_id: orderId,
                type: 'delivery-order-accepted',
                collapseKey: 'Order Accepted',
                // sound: 'Message.mp3'
              },
            });
          }
        }
      }
    } catch (error) {
      console.error('Failed to send notification to client:', error);
    }


    // Send notification to other riders that order was accepted
    try {
      if (order.rider && order.rider.length > 0) {
        for (const rider of order.rider) {
          // Skip the rider who just accepted
          if (rider.id === driverId) continue;
          
          if (!rider.id) continue;
          
          const otherDriver = await this.driverModel.findOne({ driverId: rider.id });
          if (!otherDriver || !otherDriver.userId) continue;
          
          const fcm = await this.fcmModel.findOne({ userId: otherDriver.userId });
          if (fcm && fcm.fcmToken) {
            await this.fireBaseService.sendMessage({
              token: fcm.fcmToken,
              data: {
                title: 'Order Accepted',
                body: 'This delivery order has been accepted by another rider.',
                order_id: orderId,
                type: 'delivery-order-accepted-by-other',
                collapseKey: 'Order Accepted',
              },
            });
          }

        }
      }
    } catch (error) {
      console.error('Failed to send notification to other riders:', error);
    }

    return { 
      status: "ok",
      message: "Order accepted successfully",
      order: updatedOrder
    }
  }

  async rejectOrder(model: RejectOrderDto) {
    const { driverId, orderId } = model;

    const order = await this.orderModel.findOne({ $or: [
      { orderId: orderId },
      { order_id: orderId }
    ] });

    if (!order) {
      throw new BadRequestException('Order not found')
    }

    // Check if order is already accepted, ongoing, or completed
    if (order.status === OrderStatus.ACCEPTED || order.status === OrderStatus.ONGOING || order.status === OrderStatus.COMPLETED) {
      throw new BadRequestException('Cannot reject an order that has already been accepted')
    }

    const driver = await this.driverModel.findOne({ driverId });

    if (!driver) {
      throw new BadRequestException('Driver not found')
    }

    // Save rider response in rider-response collection
    // Do NOT update order status on reject - order stays open for other riders
    const orderIdForResponse = order.order_id || order.orderId;
    const riderResponse = new this.riderResponseModel({
      order_id: orderIdForResponse,
      rider_id: driverId,
      response: 'rejected',
      responded_at: new Date()
    });
    await riderResponse.save();

    // Send notification to client that order was rejected
    try {
      const clientId = order.client_id;
      if (clientId) {
        let [err, clientTokenResponse] = await this.notifyService.getDoctorFcmToken([clientId]);
        if (!err && clientTokenResponse?.fcmTokens?.length) {
          const clientToken = clientTokenResponse.fcmTokens[0];
          const fcmToken = clientToken.fcmToken;
          
          if (fcmToken) {
            await this.fireBaseService.sendMessage({
              token: fcmToken,
              data: {
                title: 'Order Rejected',
                body: `Your delivery order has been rejected by ${driver.firstName} ${driver.lastName}`,
                order_id: orderId,
                type: 'delivery-order-rejected',
                collapseKey: 'Order Rejected',
              },
            });
          }
        }
      }
    } catch (error) {
      console.error('Failed to send notification to client:', error);
    }

    return { 
      status: "ok",
      message: "Order rejection recorded",
      order: order
    }
  }
  
  async startRide(model: StartRiderDto) {
    const { orderId } = model;
    const odr = await this.orderModel.findOneAndUpdate({ orderId:orderId }, {
      $set: {
        status: OrderStatus.ONGOING,
      }
    });

    if (!odr) {
      throw new BadRequestException('Order not found')
    };
    return { status: "ok" }
  }

  async endRide(model: EndRideDto) {
    const { orderId } = model;
    const odr = await this.orderModel.findOneAndUpdate({ orderId, status: OrderStatus.ONGOING }, {
      $set: {
        status: OrderStatus.COMPLETED,
      }
    });

    if (!odr) {
      throw new BadRequestException('Order not found')
    };

    // Update live location status back to 'active' when ride ends
    try {
      const driverId = odr.rider && odr.rider.length > 0 ? odr.rider[0].id : null;
      if (driverId) {
        await this.liveLocationService.updateLocationByDriverId(driverId, {
          status: 'active',
          modifiedOn: new Date()
        });
      }
    } catch (error) {
      console.error('Failed to update live location status to active:', error);
      // Don't throw error, order is already completed
    }

    return { status: "ok" }
  }

  async riderResponse(model: RiderResponseDto) {
    const { order_id, rider_id, response } = model;

 
    const order = await this.orderModel.findOne({ order_id }).exec();

    if (!order) {
      throw new NotFoundException(`Order with ID ${order_id} not found`);
    }

    if (order.status === OrderStatus.ACCEPTED || 
        order.status === OrderStatus.ONGOING || 
        order.status === OrderStatus.COMPLETED) {
      return {
        success: false,
        message: 'already_assigned',
        order_id: order_id,
        reason: 'Order has already been accepted by another rider'
      };
    }

  
    const riderResponse = new this.riderResponseModel({
      order_id: order_id,
      rider_id: rider_id,
      response: response,
      responded_at: new Date()
    });
    await riderResponse.save();

    
    if (response === 'accepted') {
    
      const updatedOrder = await this.orderModel.findOneAndUpdate(
        {
          order_id: order_id,
          status: OrderStatus.PENDING 
        },
        {
          $set: {
            status: OrderStatus.ACCEPTED,
            rider: [{ id: rider_id }]
          }
        },
        { new: true }
      );

      
      if (!updatedOrder) {
        return {
          success: false,
          message: 'already_assigned',
          order_id: order_id
        };
      }

      // Update live location status to 'booked' when order is accepted
      try {
        await this.liveLocationService.updateLocationByDriverId(rider_id, {
          status: 'booked',
          modifiedOn: new Date()
        });
      } catch (error) {
        console.error('Failed to update live location status to booked:', error);
        // Don't throw error, order is already accepted
      }

    
      const driver = await this.driverModel.findOne({ driverId: rider_id });
      if (driver) {
        
        updatedOrder.rider = [{
          id: driver.driverId,
          name: [driver.firstName, driver.lastName].join(" "),
          photo: driver.profilePic || ""
        }];
        await updatedOrder.save();
      }

      try {
        const [err, pharmacyResponse] = await this.pharmacyService.assignRider(
          order_id,
          rider_id
        );
        if (err) {
          console.error('Failed to notify pharmacy backend:', err);
        } else {
        
          const driverName = driver ? `${driver.firstName} ${driver.lastName}` : 'Rider';
          await this.pharmacyService.sendDeliveryStatusUpdate(
            order_id,
            rider_id,
            'rider_assigned',
            { rider_name: driverName }
          );
        }
      } catch (error) {
        console.error('Error calling pharmacy backend:', error);
      }

      // Send SMS to driver who accepted the order
      try {
        if (driver && driver.phoneNumber) {
          const smsMessage = `You have accepted delivery order #${order_id}. Please proceed to pickup location. - DOCTY`;
          await this.sendSMSBackup(driver.phoneNumber, smsMessage);
        }
      } catch (error) {
        console.error('Failed to send SMS to accepting driver:', error);
      }

      // Send notification to other riders that order was accepted
      try {
        if (order.rider && order.rider.length > 0) {
          for (const rider of order.rider) {
            if (rider.id === rider_id) continue; // Skip the accepting rider
            if (!rider.id) continue;

            const otherDriver = await this.driverModel.findOne({ driverId: rider.id });
            if (!otherDriver || !otherDriver.userId) continue;

            const fcm = await this.fcmModel.findOne({ userId: otherDriver.userId });
            if (fcm && fcm.fcmToken) {
              await this.fireBaseService.sendMessage({
                token: fcm.fcmToken,
                data: {
                  title: 'Order Accepted',
                  body: 'This delivery order has been accepted by another rider.',
                  order_id: order_id,
                  type: 'delivery-order-accepted-by-other',
                  collapseKey: 'Order Accepted',
                },
              });
            }

            // Send SMS backup to other riders
            if (otherDriver.phoneNumber) {
              const smsMessage = `Delivery order #${order_id} has been accepted by another rider. - DOCTY`;
              await this.sendSMSBackup(otherDriver.phoneNumber, smsMessage);
            }
          }
        }
      } catch (error) {
        console.error('Failed to send notification to other riders:', error);
      }

      return {
        success: true,
        message: 'Order accepted successfully',
        order_id: order_id,
        rider_id: rider_id
      };
    }

   
    if (response === 'rejected') {
     
      return {
        success: true,
        message: 'Order rejection recorded',
        order_id: order_id,
        rider_id: rider_id
      };
    }

    throw new BadRequestException('Invalid response. Must be "accepted" or "rejected"');
  }

  async trackDelivery(order_id: string) {
    const order = await this.orderModel.findOne({ 
      $or: [
        { orderId: order_id },
        { order_id: order_id }
      ]
    }).exec();

    if (!order) {
      throw new NotFoundException(`Order with ID ${order_id} not found`);
    }

    // Get pickup location
    const pickup = order.pickup && order.pickup.length > 0 ? {
      lat: order.pickup[0].latitude,
      lng: order.pickup[0].longitude
    } : null;

    // Get drop location
    const drop = order.drop && order.drop.length > 0 ? {
      lat: order.drop[0].latitude,
      lng: order.drop[0].longitude
    } : null;

    // Get rider current location from live location service
    let riderLocation = null;
    if (order.rider && order.rider.length > 0 && order.rider[0].id) {
      try {
       
        if (pickup) {
          const nearbyRiders = await this.liveLocationService.getNearbyRiderLocations(
            pickup.lat,
            pickup.lng
          );
          const riderLoc = nearbyRiders.find(r => r.driverId === order.rider[0].id);
          if (riderLoc && riderLoc.latitude && riderLoc.longitude) {
            riderLocation = {
              lat: riderLoc.latitude,
              lng: riderLoc.longitude
            };
          }
        }
      } catch (error) {
        console.error('Error fetching rider location:', error);
      }
    }

    return {
      pickup,
      drop,
      rider: riderLocation
    };
  }

  async getRiderResponses(order_id: string) {
    const responses = await this.riderResponseModel.find({ order_id }).sort({ responded_at: -1 }).exec();
    return responses;
  }
  


  async getAcceptedOrdersByDriverId(driver_id: string) {
    try {
      // First, get the driver details
      const driver = await this.driverModel.findOne({
        driverId: driver_id,
        isDeleted: false,
      });

      if (!driver) {
        throw new NotFoundException(`Driver with ID ${driver_id} not found`);
      }

      // Find all accepted and ongoing orders where this driver is assigned
      const pipeline: any[] = [
        {
          $match: {
            'rider.id': driver_id,
            status: { $in: [OrderStatus.ACCEPTED, OrderStatus.ONGOING] },
            isDeleted: { $ne: true },
          },
        },
        {
          $sort: { order_date: -1 },
        },
        {
          $lookup: {
            from: 'riderresponses',
            let: { orderId: { $ifNull: ['$orderId', '$order_id'] } },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $eq: ['$order_id', '$$orderId'] },
                      { $eq: ['$rider_id', driver_id] },
                    ],
                  },
                },
              },
            ],
            as: 'riderResponse',
          },
        },
        {
          $unwind: {
            path: '$riderResponse',
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $lookup: {
            from: 'vehicles',
            localField: 'rider.id',
            foreignField: 'driverId',
            as: 'vehicleDetails',
          },
        },
        {
          $unwind: {
            path: '$vehicleDetails',
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $project: {
            _id: 1,
            orderId: 1,
            order_id: 1,
            client_id: 1,
            client_name: 1,
            order_value: 1,
            handling_charge: 1,
            price: 1,
            order_date: 1,
            order_category: 1,
            pickup: {
              $map: {
                input: '$pickup',
                as: 'pickupItem',
                in: {
                  date: '$$pickupItem.date',
                  time: '$$pickupItem.time',
                  address: '$$pickupItem.address',
                  latitude: '$$pickupItem.latitude',
                  longitude: '$$pickupItem.longitude',
                  handling_person: '$$pickupItem.handling_person',
                  handling_person_phone: '$$pickupItem.handling_person_phone',
                },
              },
            },
            drop: {
              $map: {
                input: '$drop',
                as: 'dropItem',
                in: {
                  date: '$$dropItem.date',
                  time: '$$dropItem.time',
                  name: '$$dropItem.name',
                  address: '$$dropItem.address',
                  latitude: '$$dropItem.latitude',
                  longitude: '$$dropItem.longitude',
                  phone: '$$dropItem.phone',
                },
              },
            },
            vehicle: 1,
            rider: 1,
            status: 1,
            isOrderPicked: 1,
            checkList: 1,
            createdAt: 1,
            updatedAt: 1,
            riderResponse: {
              response: '$riderResponse.response',
              responded_at: '$riderResponse.responded_at',
              order_id: '$riderResponse.order_id',
              rider_id: '$riderResponse.rider_id',
            },
            vehicleDetails: {
              $cond: {
                if: { $ne: ['$vehicleDetails', null] },
                then: {
                  vehicleId: '$vehicleDetails.vehicleId',
                  registrationNumber: '$vehicleDetails.registrationNumber',
                  type: '$vehicleDetails.type',
                  status: '$vehicleDetails.status',
                  location: '$vehicleDetails.location',
                  city: '$vehicleDetails.city',
                  state: '$vehicleDetails.state',
                  phoneNumber: '$vehicleDetails.phoneNumber',
                  description: '$vehicleDetails.description',
                  fitness: '$vehicleDetails.fitness',
                  avgRating: '$vehicleDetails.avgRating',
                  gallery: '$vehicleDetails.gallery',
                  price: '$vehicleDetails.price',
                },
                else: null,
              },
            },
          },
        },
      ];

      const orders = await this.orderModel.aggregate(pipeline as any);

      // Format driver details
      const driverDetails = {
        driverId: driver.driverId,
        firstName: driver.firstName,
        lastName: driver.lastName,
        fullName: `${driver.firstName || ''} ${driver.lastName || ''}`.trim(),
        email: driver.email,
        phoneNumber: driver.phoneNumber,
        profilePic: driver.profilePic,
        driverType: driver.driverType,
        status: driver.status,
        city: driver.city,
        state: driver.state,
        address: driver.address,
        pinCode: driver.pinCode,
        gender: driver.gender,
      };

      return {
        status: true,
        message: 'Accepted and ongoing orders fetched successfully',
        driver: driverDetails,
        orders: orders,
        totalAcceptedOrders: orders.length,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Failed to fetch accepted orders: ${error.message}`);
    }
  }

  async getRiderOrdersByRiderId(rider_id: string) {
    try {
      // First, get the rider (driver) details
      const rider = await this.driverModel.findOne({
        driverId: rider_id,
        driverType: 'rider',
        isDeleted: false,
      });

      if (!rider) {
        throw new NotFoundException(`Rider with ID ${rider_id} not found`);
      }

      // Find only completed orders where this rider is assigned
      // Check in rider array where rider.id matches rider_id
      const pipeline: any[] = [
        {
          $match: {
            'rider.id': rider_id,
            status: OrderStatus.COMPLETED,
            isDeleted: { $ne: true },
          },
        },
        {
          $sort: { order_date: -1 },
        },
        {
          $lookup: {
            from: 'riderresponses',
            let: { orderId: { $ifNull: ['$orderId', '$order_id'] } },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $eq: ['$order_id', '$$orderId'] },
                      { $eq: ['$rider_id', rider_id] },
                    ],
                  },
                },
              },
            ],
            as: 'riderResponse',
          },
        },
        {
          $unwind: {
            path: '$riderResponse',
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $lookup: {
            from: 'vehicles',
            localField: 'rider.id',
            foreignField: 'driverId',
            as: 'vehicleDetails',
          },
        },
        {
          $unwind: {
            path: '$vehicleDetails',
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $project: {
            _id: 1,
            orderId: 1,
            order_id: 1,
            client_id: 1,
            client_name: 1,
            order_value: 1,
            handling_charge: 1,
            price: 1,
            order_date: 1,
            order_category: 1,
            pickup: {
              $map: {
                input: '$pickup',
                as: 'pickupItem',
                in: {
                  date: '$$pickupItem.date',
                  time: '$$pickupItem.time',
                  address: '$$pickupItem.address',
                  latitude: '$$pickupItem.latitude',
                  longitude: '$$pickupItem.longitude',
                  handling_person: '$$pickupItem.handling_person',
                  handling_person_phone: '$$pickupItem.handling_person_phone',
                },
              },
            },
            drop: {
              $map: {
                input: '$drop',
                as: 'dropItem',
                in: {
                  date: '$$dropItem.date',
                  time: '$$dropItem.time',
                  name: '$$dropItem.name',
                  address: '$$dropItem.address',
                  latitude: '$$dropItem.latitude',
                  longitude: '$$dropItem.longitude',
                  phone: '$$dropItem.phone',
                },
              },
            },
            vehicle: 1,
            rider: 1,
            status: 1,
            isOrderPicked: 1,
            checkList: 1,
            createdAt: 1,
            updatedAt: 1,
            riderResponse: {
              response: '$riderResponse.response',
              responded_at: '$riderResponse.responded_at',
              order_id: '$riderResponse.order_id',
              rider_id: '$riderResponse.rider_id',
            },
            vehicleDetails: {
              $cond: {
                if: { $ne: ['$vehicleDetails', null] },
                then: {
                  vehicleId: '$vehicleDetails.vehicleId',
                  registrationNumber: '$vehicleDetails.registrationNumber',
                  type: '$vehicleDetails.type',
                  status: '$vehicleDetails.status',
                  location: '$vehicleDetails.location',
                  city: '$vehicleDetails.city',
                  state: '$vehicleDetails.state',
                  phoneNumber: '$vehicleDetails.phoneNumber',
                  description: '$vehicleDetails.description',
                  fitness: '$vehicleDetails.fitness',
                  avgRating: '$vehicleDetails.avgRating',
                  gallery: '$vehicleDetails.gallery',
                  price: '$vehicleDetails.price',
                },
                else: null,
              },
            },
          },
        },
      ];

      const orders = await this.orderModel.aggregate(pipeline as any);

      // Format rider details
      const riderDetails = {
        driverId: rider.driverId,
        firstName: rider.firstName,
        lastName: rider.lastName,
        fullName: `${rider.firstName || ''} ${rider.lastName || ''}`.trim(),
        email: rider.email,
        phoneNumber: rider.phoneNumber,
        profilePic: rider.profilePic,
        driverType: rider.driverType,
        status: rider.status,
        city: rider.city,
        state: rider.state,
        address: rider.address,
        pinCode: rider.pinCode,
        gender: rider.gender,
      };

      return {
        status: true,
        message: 'Completed rider orders fetched successfully',
        rider: riderDetails,
        orders: orders,
        totalOrders: orders.length,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Failed to fetch rider orders: ${error.message}`);
    }
  }

  async findOneWithResponses(order_id: string) {
    const order = await this.findOne(order_id);
    const responses = await this.getRiderResponses(order_id);
    return {
      ...order.toObject(),
      rider_responses: responses
    };
  }

 
  async reachedAtDeliveryLocation(dto: ReachedAtDeliveryLocationDto) {
    const { orderId } = dto;

    // Find the order
    const order = await this.orderModel.findOne({
      $or: [
        { orderId: orderId },
        { order_id: orderId }
      ]
    }).exec();

    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }

    // Check if order is in ongoing status
    if (order.status !== OrderStatus.ONGOING) {
      throw new BadRequestException(`Order must be in ongoing status. Current status: ${order.status}`);
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; 

    // Store OTP with orderId as key
    this.deliveryOtpStorage.set(orderId, { otp, expiresAt });

    // Get client information
    const clientId = order.client_id;
    if (!clientId) {
      throw new BadRequestException('Client ID not found in order');
    }

    // Send notification to client with OTP
    try {
      let [err, clientTokenResponse] = await this.notifyService.getDoctorFcmToken([clientId]);
      if (!err && clientTokenResponse?.fcmTokens?.length) {
        const clientToken = clientTokenResponse.fcmTokens[0];
        const fcmToken = clientToken.fcmToken;
        
        if (fcmToken) {
          await this.fireBaseService.sendMessage({
            token: fcmToken,
            data: {
              title: 'Delivery Arrived',
              body: `Your delivery has arrived. Please verify with OTP: ${otp}`,
              order_id: orderId,
              type: 'delivery-otp',
              otp: otp,
              collapseKey: 'Delivery OTP',
            },
          });
        }
      }

      // Send SMS backup to client
      const clientPhone = await this.getPhoneFromClientId(clientId);
      if (clientPhone) {
        const smsMessage = `Your delivery order #${orderId} has arrived. Please verify with OTP: ${otp}. This OTP is valid for 10 minutes. - DOCTY`;
        await this.sendSMSBackup(clientPhone, smsMessage);
      }
    } catch (error) {
      console.error('Failed to send notification to client:', error);
      // Don't throw error, OTP is still generated and stored
    }

    return {
      status: 'ok',
      message: 'OTP generated and sent to client',
      orderId: orderId
    };
  }

 
  async verifyDeliveryOtp(dto: VerifyDeliveryOtpDto) {
    const { orderId, otp } = dto;

    // Find the order
    const order = await this.orderModel.findOne({
      $or: [
        { orderId: orderId },
        { order_id: orderId }
      ]
    }).exec();

    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }

    // Check if OTP exists and is valid
    const storedOtp = this.deliveryOtpStorage.get(orderId);
    if (!storedOtp) {
      throw new BadRequestException('OTP not found. Please request OTP again');
    }

    if (storedOtp.expiresAt < Date.now()) {
      this.deliveryOtpStorage.delete(orderId);
      throw new BadRequestException('OTP has expired. Please request a new OTP.');
    }

    if (storedOtp.otp !== otp) {
      throw new BadRequestException('Invalid OTP. Please check and try again.');
    }

    // OTP is valid, mark order as completed
    const updatedOrder = await this.orderModel.findOneAndUpdate(
      {
        $or: [
          { orderId: orderId },
          { order_id: orderId }
        ],
        status: OrderStatus.ONGOING
      },
      {
        $set: {
          status: OrderStatus.COMPLETED
        }
      },
      { new: true }
    ).exec();

    if (!updatedOrder) {
      throw new BadRequestException('Order status could not be updated. Order may not be in ongoing status.');
    }

    // Remove OTP from storage after successful verification
    this.deliveryOtpStorage.delete(orderId);

    // Update live location status back to 'active' when order is completed via OTP verification
    try {
      const driverId = updatedOrder.rider && updatedOrder.rider.length > 0 ? updatedOrder.rider[0].id : null;
      if (driverId) {
        await this.liveLocationService.updateLocationByDriverId(driverId, {
          status: 'active',
          modifiedOn: new Date()
        });
      }
    } catch (error) {
      console.error('Failed to update live location status to active:', error);
      // Don't throw error, order is already completed
    }

    // Add order price to rider's wallet when order is completed
    try {
      const driverId = updatedOrder.rider && updatedOrder.rider.length > 0 ? updatedOrder.rider[0].id : null;
      if (driverId && updatedOrder.price && updatedOrder.price > 0) {
        // Use driverId directly as userId
        // Add balance to wallet
        const wallet = await this.walletService.addBalance({
          userId: driverId,
          amount: updatedOrder.price,
        });

          // Create wallet history record
          await this.walletHistoryService.create({
            userId: driverId,
            actionType: ActionType.CREDIT,
            valueType: ValueType.ORDER,
            walletValue: updatedOrder.price,
            reference: updatedOrder.orderId || updatedOrder.order_id || orderId,
            orderId: updatedOrder.orderId || updatedOrder.order_id || orderId,
            closingBalance: wallet.balance,
          });
      }
    } catch (error) {
      console.error('Failed to add order price to rider wallet:', error);
      // Don't throw error, order is already completed
    }

    // Send notification to client about successful delivery
    try {
      const clientId = order.client_id;
      if (clientId) {
        let [err, clientTokenResponse] = await this.notifyService.getDoctorFcmToken([clientId]);
        if (!err && clientTokenResponse?.fcmTokens?.length) {
          const clientToken = clientTokenResponse.fcmTokens[0];
          const fcmToken = clientToken.fcmToken;
          
          if (fcmToken) {
            await this.fireBaseService.sendMessage({
              token: fcmToken,
              data: {
                title: 'Delivery Completed',
                body: `Your delivery order #${orderId} has been successfully completed and verified.`,
                order_id: orderId,
                type: 'delivery-completed',
                collapseKey: 'Delivery Completed',
              },
            });
          }
        }

        // Send SMS backup
        const clientPhone = await this.getPhoneFromClientId(clientId);
        if (clientPhone) {
          const smsMessage = `Your delivery order #${orderId} has been successfully completed and verified. Thank you for using DOCTY!`;
          await this.sendSMSBackup(clientPhone, smsMessage);
        }
      }
    } catch (error) {
      console.error('Failed to send completion notification to client:', error);
      // Don't throw error, order is already marked as completed
    }

    return {
      status: 'ok',
      message: 'OTP verified successfully. Order marked as completed.',
      orderId: orderId,
      order: updatedOrder
    };
  }

  async markPickup(dto: MarkPickupDto) {
    const { orderId, checkList } = dto;

    // Find the order
    const order = await this.orderModel.findOne({
      $or: [
        { orderId: orderId },
        { order_id: orderId }
      ]
    }).exec();

    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }

    // Prepare update object
    const updateData: any = {
      isOrderPicked: true
    };

    // If checkList is provided, add it to the update
    if (checkList) {
      updateData.checkList = checkList;
    }

    // Update isOrderPicked and checkList
    const updatedOrder = await this.orderModel.findOneAndUpdate(
      {
        $or: [
          { orderId: orderId },
          { order_id: orderId }
        ]
      },
      {
        $set: updateData
      },
      { new: true }
    ).exec();

    if (!updatedOrder) {
      throw new BadRequestException('Order could not be updated');
    }

    return {
      status: 'ok',
      message: 'Order pickup marked successfully',
      orderId: orderId,
      order: updatedOrder
    };
  }

}
