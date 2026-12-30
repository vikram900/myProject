import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
export type UserDocument = UserData & Document;
@Schema()
class AgoraUserDetails {
  @Prop() uuid: string;
  @Prop() type: string;
  @Prop() created: number;
  @Prop() modified: number;
  @Prop() username: string;
  @Prop() activated: boolean;
}

@Schema()
class GroupDetails {
  @Prop() action: string;
  @Prop() application: string;
  @Prop() applicationName: string;
  @Prop({ type: Object }) data: object;
  @Prop() duration: number;
  @Prop({ type: Array }) entities: any[];
  @Prop() organization: string;
  @Prop({ type: Object }) properties: object;
  @Prop() timestamp: number;
  @Prop() uri: string;
}

@Schema()
class User {
  @Prop() id: number;
  @Prop() first_name: string;
  @Prop() last_name: string;
  @Prop() email: string;
  @Prop() phone_number: string;
  @Prop() picture: string;
  @Prop() emergency_contact: number;
  @Prop({ type: Object }) agoraUserDetails: AgoraUserDetails;
  @Prop({ type: Object }) groupDetails: GroupDetails;
}

@Schema()
class Family extends User {} 


@Schema({ timestamps: true })
export class UserData {
  @Prop({ type: [User] }) userDetails: User[];

  @Prop({ type: [Family] }) family: Family[]; 
}

export const UserSchema = SchemaFactory.createForClass(UserData);
export const UserModel = SchemaFactory.createForClass(User);
export const FamilyModel = SchemaFactory.createForClass(Family);
export const AgoraUserDetailsModel = SchemaFactory.createForClass(AgoraUserDetails);
export const GroupDetailsModel = SchemaFactory.createForClass(GroupDetails);
