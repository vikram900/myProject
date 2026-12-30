import { Module } from '@nestjs/common';
import { VehicleController } from './vehicle.controller';
import { VehicleService } from './vehicle.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Vehicle, vehicleSchema, Driver, DriverSchema } from 'src/app/schema';
@Module({
  imports: [MongooseModule.forFeature([
    {
      name: Vehicle.name,
      schema: vehicleSchema
    },
    {
      name: Driver.name,
      schema: DriverSchema
    }
  ]),],
  controllers: [VehicleController],
  providers: [VehicleService],
  exports:[VehicleService]
})
export class VehicleModule { }
