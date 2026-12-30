import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import { Model, PipelineStage } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { FirebaseService } from 'src/app/services/firebase/firebase.service';
import {
  Ambulance,
  AmbulancePrice,
  Driver,
  dStatus,
  driverRoleType,
  FcmToken,
  LiveLocation,
  SosRequest,
  SosStatus,
} from 'src/app/schema';
import { roleType } from 'src/app/schema/user.schema';
import { CreateSosDto } from './dto';

type JwtUser = { userId: string; roleType?: string; role?: string };

function jwtRole(user: JwtUser): string | undefined {
  return user.roleType ?? user.role;
}

@Injectable()
export class SosService {
  private readonly batchSize: number;
  private readonly initialRadiusKm: number;
  private readonly rebroadcastExtraKm: number;
  private readonly dailyLimit: number;

  constructor(
    @InjectModel(SosRequest.name)
    private readonly sosModel: Model<SosRequest>,
    @InjectModel(LiveLocation.name)
    private readonly liveLocationModel: Model<LiveLocation>,
    @InjectModel(Driver.name) private readonly driverModel: Model<Driver>,
    @InjectModel(FcmToken.name) private readonly fcmModel: Model<FcmToken>,
    @InjectModel(Ambulance.name) private readonly ambulanceModel: Model<Ambulance>,
    @InjectModel(AmbulancePrice.name)
    private readonly ambulancePriceModel: Model<AmbulancePrice>,
    private readonly firebaseService: FirebaseService,
    private readonly config: ConfigService,
  ) {
    this.batchSize =
      Number(this.config.get('SOS_BATCH_SIZE')) > 0
        ? Number(this.config.get('SOS_BATCH_SIZE'))
        : 5;
    this.initialRadiusKm =
      Number(this.config.get('SOS_INITIAL_RADIUS_KM')) > 0
        ? Number(this.config.get('SOS_INITIAL_RADIUS_KM'))
        : 5;
    this.rebroadcastExtraKm =
      Number(this.config.get('SOS_REBROADCAST_EXTRA_KM')) > 0
        ? Number(this.config.get('SOS_REBROADCAST_EXTRA_KM'))
        : 5;
    this.dailyLimit =
      Number(this.config.get('SOS_USER_DAILY_LIMIT')) >= 0
        ? Number(this.config.get('SOS_USER_DAILY_LIMIT'))
        : 20;
  }

  private getCurrentShift(): 'day' | 'night' {
    const hour = new Date().getHours();
    return hour >= 7 && hour < 19 ? 'day' : 'night';
  }

  private getCurrentRate(pricing: Array<{ startTime: string; endTime: string; price: number }>): number {
    if (!pricing?.length) return 0;
    const now = new Date();
    const minutesNow = now.getHours() * 60 + now.getMinutes();
    for (const p of pricing) {
      if (!p?.startTime || !p?.endTime) continue;
      const [sh, sm] = p.startTime.split(':').map(Number);
      const [eh, em] = p.endTime.split(':').map(Number);
      if ([sh, sm, eh, em].some((v) => Number.isNaN(v))) continue;
      const start = sh * 60 + sm;
      const end = eh * 60 + em;
      if (start <= end) {
        if (minutesNow >= start && minutesNow <= end) return Number(p.price) || 0;
      } else {
        // Overnight slot e.g. 22:00 -> 05:00
        if (minutesNow >= start || minutesNow <= end) return Number(p.price) || 0;
      }
    }
    return Number(pricing[0]?.price) || 0;
  }

  private async buildPricingEstimate(live: LiveLocation | null): Promise<{
    vehicleId: string;
    priceUnit: string;
    minBilled: number;
    ratePerKm: number;
    tax: number;
  } | null> {
    const vehicleId = live?.ambulanceId ?? '';
    if (!vehicleId) return null;
    const shift = this.getCurrentShift();
    const priceCard = await this.ambulancePriceModel
      .findOne({ ambulanceId: vehicleId, shift, isDeleted: false })
      .lean();
    if (!priceCard) return null;
    return {
      vehicleId,
      priceUnit: priceCard.priceUnit ?? 'km',
      minBilled: Number(priceCard.minBilled) || 0,
      ratePerKm: this.getCurrentRate(priceCard.pricing as any),
      tax: Number(priceCard.tax) || 0,
    };
  }

  private calculateManualBookingPrice(
    ratePerKmInput: number | string,
    totalDistanceInput: number | string,
    minBilledInput: number | string,
  ): number {
    // Keep exactly same logic as booking.service addBooking().
    const ratePerKm = parseFloat(String(ratePerKmInput)) || 0;
    const totalDistance = parseFloat(String(totalDistanceInput)) || 0;
    const minBilled = parseFloat(String(minBilledInput)) || 0;
    const calculatedPrice = totalDistance * ratePerKm;
    return Math.round(calculatedPrice < minBilled ? minBilled : calculatedPrice);
  }

  private assertSosRequester(user: JwtUser) {
    const r = jwtRole(user);
    if (r !== roleType.USER && r !== roleType.PATIENT) {
      throw new ForbiddenException('Only patient or user app can create SOS');
    }
  }

  private assertDriver(user: JwtUser) {
    if (jwtRole(user) !== roleType.DRIVER) {
      throw new ForbiddenException('Only drivers can accept SOS');
    }
  }

  private async getDriverByUserId(userId: string) {
    const driver = await this.driverModel.findOne({ userId }).lean();
    if (!driver?.driverId) {
      throw new ForbiddenException('Driver profile not found');
    }
    return driver;
  }

  private async countSosToday(userId: string): Promise<number> {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return this.sosModel.countDocuments({
      userId,
      createdOn: { $gte: start },
    });
  }

  private buildNearbyPipeline(
    lng: number,
    lat: number,
    radiusKm: number,
    excludeDriverIds: string[],
  ): PipelineStage[] {
    const radiusM = radiusKm * 1000;
    const exclude = [...excludeDriverIds.filter(Boolean)];
    return [
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [lng, lat] },
          distanceField: 'distance',
          maxDistance: radiusM,
          spherical: true,
          query: {
            isDeleted: false,
            driverId: { $nin: [...exclude, '', null] },
          },
        },
      },
      {
        $group: {
          _id: '$driverId',
          distance: { $min: '$distance' },
        },
      },
      { $sort: { distance: 1 } },
      {
        $lookup: {
          from: 'drivers',
          let: { dId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ['$driverId', '$$dId'] },
              },
            },
            {
              $match: {
                status: dStatus.ACTIVE,
                isOnDuty: true,
                driverType: driverRoleType.AMBULANCE_DRIVER,
              },
            },
          ],
          as: 'drv',
        },
      },
      { $match: { drv: { $size: 1 } } },
      { $unwind: '$drv' },
      {
        $match: {
          'drv.userId': { $nin: [null, ''] },
        },
      },
      {
        $project: {
          driverId: '$_id',
          distance: 1,
          driverUserId: '$drv.userId',
        },
      },
      { $limit: this.batchSize },
    ];
  }

  private async findNearbyDrivers(
    lng: number,
    lat: number,
    radiusKm: number,
    excludeDriverIds: string[],
  ): Promise<Array<{ driverId: string; distance: number; driverUserId: string }>> {
    const pipeline = this.buildNearbyPipeline(lng, lat, radiusKm, excludeDriverIds);
    return this.liveLocationModel.aggregate(pipeline);
  }

  private async sendDriverSosAlert(
    sosId: string,
    lng: number,
    lat: number,
    driverUserId: string,
    distanceM: number,
  ) {
    const fcm = await this.fcmModel.findOne({ userId: driverUserId });
    if (!fcm?.fcmToken) return;
    const km = (distanceM / 1000).toFixed(1);
    const [err] = await this.firebaseService.sendMessage({
      token: fcm.fcmToken,
      notification: {
        title: 'SOS Emergency',
        body: `Emergency nearby — ${km} km away. Tap to accept.`,
      },
      data: {
        type: 'sos-emergency',
        sosId: String(sosId),
        longitude: String(lng),
        latitude: String(lat),
        distance_km: km,
        sound: 'default',
      },
    });
    if (err) {
      console.error('SOS FCM send failed', driverUserId, err);
    }
  }

  private async sendDriverSosCancelled(
    driverUserId: string,
    sosId: string,
  ) {
    const fcm = await this.fcmModel.findOne({ userId: driverUserId });
    if (!fcm?.fcmToken) return;
    await this.firebaseService.sendMessage({
      token: fcm.fcmToken,
      notification: {
        title: 'SOS closed',
        body: 'Another driver accepted this SOS.',
      },
      data: {
        type: 'sos-cancelled',
        sosId: String(sosId),
        reason: 'accepted_by_other',
      },
    });
  }

  private async notifyRequesterSosAccepted(
    requesterUserId: string,
    payload: Record<string, string>,
  ) {
    const fcm = await this.fcmModel.findOne({ userId: requesterUserId });
    if (!fcm?.fcmToken) return;
    await this.firebaseService.sendMessage({
      token: fcm.fcmToken,
      notification: {
        title: 'Help is on the way',
        body: 'A driver accepted your SOS request.',
      },
      data: {
        type: 'sos-accepted',
        ...payload,
      },
    });
  }

  async create(user: JwtUser, dto: CreateSosDto) {
    this.assertSosRequester(user);
    if (this.dailyLimit > 0) {
      const n = await this.countSosToday(user.userId);
      if (n >= this.dailyLimit) {
        throw new BadRequestException('SOS daily limit reached');
      }
    }
    const radiusKm = dto.radiusKm ?? this.initialRadiusKm;
    const lng = dto.longitude;
    const lat = dto.latitude;
    const sosId = uuidv4();
    const now = new Date();

    const drivers = await this.findNearbyDrivers(lng, lat, radiusKm, []);
    const notifiedIds = drivers.map((d) => d.driverId);
    const nearest = drivers[0];
    let pricePayload = {
      vehicleId: '',
      estimatedDistanceKm: nearest ? Number((nearest.distance / 1000).toFixed(2)) : 0,
      estimatedRatePerKm: 0,
      estimatedMinBilled: 0,
      estimatedTotalPrice: 0,
      estimatedPriceUnit: 'km',
      estimatedTax: 0,
    };
    if (nearest?.driverId) {
      const live = await this.liveLocationModel
        .findOne({ driverId: nearest.driverId, isDeleted: false })
        .sort({ createdOn: -1 })
        .lean();
      const estimate = await this.buildPricingEstimate(live as any);
      if (estimate) {
        pricePayload = {
          ...pricePayload,
          vehicleId: estimate.vehicleId,
          estimatedRatePerKm: estimate.ratePerKm,
          estimatedMinBilled: estimate.minBilled,
          estimatedPriceUnit: estimate.priceUnit || 'km',
          estimatedTax: estimate.tax,
          estimatedTotalPrice: this.calculateManualBookingPrice(
            estimate.ratePerKm,
            pricePayload.estimatedDistanceKm,
            estimate.minBilled,
          ),
        };
      }
    }

    const doc = await this.sosModel.create({
      sosId,
      userId: user.userId,
      location: { type: 'Point', coordinates: [lng, lat] },
      status: SosStatus.BROADCASTING,
      emergencyType: dto.emergencyType ?? '',
      notes: dto.notes ?? '',
      notifiedDriverIds: notifiedIds,
      currentRadiusKm: radiusKm,
      ...pricePayload,
      rebroadcastCount: 0,
      createdOn: now,
      modifiedOn: now,
    });

    for (const d of drivers) {
      await this.sendDriverSosAlert(sosId, lng, lat, d.driverUserId, d.distance);
    }

    return {
      sosId: doc.sosId,
      status: doc.status,
      radiusKm,
      notifiedDrivers: notifiedIds.length,
      pricing: {
        vehicleId: doc.vehicleId ?? '',
        distanceKm: doc.estimatedDistanceKm ?? 0,
        ratePerKm: doc.estimatedRatePerKm ?? 0,
        minBilled: doc.estimatedMinBilled ?? 0,
        taxPercent: doc.estimatedTax ?? 0,
        totalPrice: doc.estimatedTotalPrice ?? 0,
        unit: doc.estimatedPriceUnit ?? 'km',
      },
      drivers: drivers.map((d) => ({
        driverId: d.driverId,
        distanceKm: Number((d.distance / 1000).toFixed(2)),
      })),
    };
  }

  async rebroadcast(sosId: string, user: JwtUser) {
    this.assertSosRequester(user);
    const sos = await this.sosModel.findOne({ sosId }).lean();
    if (!sos) throw new NotFoundException('SOS not found');
    if (sos.userId !== user.userId) {
      throw new ForbiddenException('Not your SOS request');
    }
    if (sos.status !== SosStatus.BROADCASTING) {
      throw new BadRequestException('SOS is no longer accepting broadcasts');
    }
    const lng = sos.location.coordinates[0];
    const lat = sos.location.coordinates[1];
    const newRadius = sos.currentRadiusKm + this.rebroadcastExtraKm;

    const drivers = await this.findNearbyDrivers(
      lng,
      lat,
      newRadius,
      sos.notifiedDriverIds ?? [],
    );
    const newIds = drivers.map((d) => d.driverId);
    const merged = [...new Set([...(sos.notifiedDriverIds ?? []), ...newIds])];

    await this.sosModel.updateOne(
      { sosId },
      {
        $set: {
          notifiedDriverIds: merged,
          currentRadiusKm: newRadius,
          rebroadcastCount: (sos.rebroadcastCount ?? 0) + 1,
          modifiedOn: new Date(),
        },
      },
    );

    for (const d of drivers) {
      await this.sendDriverSosAlert(sosId, lng, lat, d.driverUserId, d.distance);
    }

    return {
      sosId,
      newRadiusKm: newRadius,
      newlyNotified: newIds.length,
      totalNotified: merged.length,
    };
  }

  async accept(sosId: string, user: JwtUser) {
    this.assertDriver(user);
    const driver = await this.getDriverByUserId(user.userId);
    const existing = await this.sosModel.findOne({ sosId }).lean();
    if (!existing) throw new NotFoundException('SOS not found');
    if (existing.status !== SosStatus.BROADCASTING) {
      throw new ConflictException('SOS already accepted');
    }
    if (!(existing.notifiedDriverIds ?? []).includes(driver.driverId)) {
      throw new ForbiddenException('You were not notified for this SOS');
    }
    const updated = await this.sosModel.findOneAndUpdate(
      {
        sosId,
        status: SosStatus.BROADCASTING,
        notifiedDriverIds: driver.driverId,
      },
      {
        $set: {
          status: SosStatus.ACCEPTED,
          acceptedDriverId: driver.driverId,
          acceptedAt: new Date(),
          modifiedOn: new Date(),
        },
      },
      { new: true },
    );
    if (!updated) {
      throw new ConflictException('SOS already accepted');
    }

    const notified = updated.notifiedDriverIds ?? [];
    for (const nid of notified) {
      if (nid === driver.driverId) continue;
      const other = await this.driverModel.findOne({ driverId: nid }).lean();
      if (other?.userId) {
        await this.sendDriverSosCancelled(other.userId, sosId);
      }
    }

    const live = await this.liveLocationModel
      .findOne({
        driverId: driver.driverId,
        isDeleted: false,
      })
      .sort({ createdOn: -1 })
      .lean();

    let ambulance: Ambulance | null = null;
    if (live?.ambulanceId) {
      ambulance = await this.ambulanceModel
        .findOne({ ambulanceId: live.ambulanceId })
        .lean();
    }

    const name = [driver.firstName, driver.lastName].filter(Boolean).join(' ') || 'Driver';

    await this.notifyRequesterSosAccepted(updated.userId, {
      sosId: updated.sosId,
      driverId: driver.driverId,
      driverName: name,
      phoneNumber: driver.phoneNumber ?? '',
      vehicleRegistration: ambulance?.registrationNumber ?? '',
      ambulanceId: ambulance?.ambulanceId ?? '',
    });

    return {
      sosId: updated.sosId,
      status: updated.status,
      driver: {
        driverId: driver.driverId,
        name,
        phoneNumber: driver.phoneNumber,
        vehicleRegistration: ambulance?.registrationNumber ?? '',
        ambulanceId: ambulance?.ambulanceId ?? '',
      },
    };
  }

  async getById(sosId: string, user: JwtUser) {
    const sos = await this.sosModel.findOne({ sosId }).lean();
    if (!sos) throw new NotFoundException('SOS not found');

    const role = jwtRole(user);
    if (role === roleType.USER || role === roleType.PATIENT) {
      if (sos.userId !== user.userId) {
        throw new ForbiddenException('Not your SOS request');
      }
    } else if (role === roleType.DRIVER) {
      const driver = await this.driverModel.findOne({ userId: user.userId }).lean();
      if (
        sos.status === SosStatus.BROADCASTING &&
        driver?.driverId &&
        !(sos.notifiedDriverIds ?? []).includes(driver.driverId)
      ) {
        throw new ForbiddenException('You were not notified for this SOS');
      }
      if (
        sos.status === SosStatus.ACCEPTED &&
        sos.acceptedDriverId &&
        driver?.driverId !== sos.acceptedDriverId
      ) {
        throw new ForbiddenException('Another driver accepted this SOS');
      }
    } else {
      throw new ForbiddenException('Unsupported role');
    }

    const lng = sos.location.coordinates[0];
    const lat = sos.location.coordinates[1];
    let driverDetail: Record<string, unknown> | null = null;
    if (sos.acceptedDriverId) {
      const d = await this.driverModel
        .findOne({ driverId: sos.acceptedDriverId })
        .lean();
      const live = await this.liveLocationModel
        .findOne({ driverId: sos.acceptedDriverId, isDeleted: false })
        .sort({ createdOn: -1 })
        .lean();
      let ambulance: Ambulance | null = null;
      if (live?.ambulanceId) {
        ambulance = await this.ambulanceModel
          .findOne({ ambulanceId: live.ambulanceId })
          .lean();
      }
      driverDetail = {
        driverId: d?.driverId,
        firstName: d?.firstName,
        lastName: d?.lastName,
        phoneNumber: d?.phoneNumber,
        profilePic: d?.profilePic,
        vehicleRegistration: ambulance?.registrationNumber,
        ambulanceId: ambulance?.ambulanceId,
        liveLocation: live?.location ?? null,
      };
    }

    return {
      sosId: sos.sosId,
      status: sos.status,
      location: { longitude: lng, latitude: lat },
      emergencyType: sos.emergencyType,
      notes: sos.notes,
      pricing: {
        vehicleId: sos.vehicleId ?? '',
        distanceKm: sos.estimatedDistanceKm ?? 0,
        ratePerKm: sos.estimatedRatePerKm ?? 0,
        minBilled: sos.estimatedMinBilled ?? 0,
        taxPercent: sos.estimatedTax ?? 0,
        totalPrice: sos.estimatedTotalPrice ?? 0,
        unit: sos.estimatedPriceUnit ?? 'km',
      },
      driver: driverDetail,
      createdOn: sos.createdOn,
    };
  }
}
