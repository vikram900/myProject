import { ApiProperty } from '@nestjs/swagger';

export class DeliveryOrderResponseDto {
  @ApiProperty()
  orderId: string;

  @ApiProperty()
  order_id: string;

  @ApiProperty()
  client_id: string;

  @ApiProperty()
  client_name: string;

  @ApiProperty()
  order_value: number;

  @ApiProperty({ description: 'Calculated delivery price based on distance (10 rupees per km)' })
  price: number;

  @ApiProperty({ description: 'Distance in kilometers between pickup and drop locations' })
  distance: number;

  @ApiProperty()
  order_date: Date;

  @ApiProperty()
  order_category: string;

  @ApiProperty()
  pickup: any[];

  @ApiProperty()
  drop: any[];

  @ApiProperty({ required: false })
  vehicle?: any[];

  @ApiProperty({ required: false })
  rider?: any[];

  @ApiProperty({ default: 'pending' })
  status?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
} 