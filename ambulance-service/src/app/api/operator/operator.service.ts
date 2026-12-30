import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  NotFoundException,
  HttpException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  Operator,
  Login,
  USER,
  RequiredDocument,
  UploadedDocument,
  DocumentFor,
} from 'src/app/schema';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Connection, Types } from 'mongoose';
import { CreateOperatorDto, LoginDto, UpdateOperatorDto } from './dto';
import { v4 as uuid } from 'uuid';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

import { hashPassword, comparePassword } from '@app/common';
import { FileUploadService } from '@app/common';
import { Msg91Service } from 'src/app/services/msg91/msg91.service';
import { roleType } from 'src/app/schema/user.schema';
import { RoleType, Status } from 'src/app/schema/operator.schema';
const generateId=()=> new Types.ObjectId().toString()
@Injectable()
export class OperatorService {
  constructor(
    @InjectModel(Operator.name)
    private readonly OperatorModel: Model<Operator>,
    @InjectModel(Login.name)
    private readonly LoginModel: Model<Login>,
    @InjectModel(USER.name)
    private readonly UserModel: Model<USER>,
    @InjectModel(RequiredDocument.name)
    private readonly RequiredDocumentModel: Model<RequiredDocument>,
    @InjectModel(UploadedDocument.name)
    private readonly UploadedDocumentModel: Model<UploadedDocument>,
    @InjectConnection()
    private readonly connection: Connection,
    private readonly fileUploadService: FileUploadService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly msg91Service: Msg91Service,
  ) {}

  async signUp(model: CreateOperatorDto, files?: Express.Multer.File[]) {
    const session = await this.connection.startSession();
    
    try {
      await session.withTransaction(async () => {
        const { firstName, lastName, password, email, phoneNumber, status, role } = model;
    
        // Check if an OPERATOR user already exists with same email or phone
        const checkUser = await this.UserModel.findOne(
          {
            role: roleType.OPERATOR,
            $or: [{ email }, { phoneNumber }],
          },
          null,
          { session },
        );
        if (checkUser) {
          throw new BadRequestException('Email or phoneNumber already in use.');
        }
    
        // Hash password
        const hash = await hashPassword(password);
        
        // Parse files from field names
        const fileMap: { [key: string]: Express.Multer.File } = {};
        if (files && files.length > 0) {
          files.forEach(file => {
            if (file.fieldname) {
              fileMap[file.fieldname] = file;
            }
          });
        }

        // Upload profile picture if provided
        const profilePicFile = fileMap['profilePic'];
        const fileUrl = profilePicFile ? await this.fileUploadService.uploadFile(profilePicFile) : null;

        // Upload cover image if provided
        const coverImageFile = fileMap['coverImage'];
        const coverImageUrl = coverImageFile ? await this.fileUploadService.uploadFile(coverImageFile) : null;

        // Upload icon if provided
        const iconFile = fileMap['icon'];
        const iconUrl = iconFile ? await this.fileUploadService.uploadFile(iconFile) : null;

        // Create user record
        const userId = generateId();
        await this.UserModel.create(
          [
            {
              userId,
              email,
              phoneNumber,
              password: hash,
              role: roleType.OPERATOR,
              isDeleted: false,
              createdOn: new Date(),
              modifiedOn: new Date(),
            },
          ],
          { session }
        );
    
        // Create operator record
        const operatorId = generateId();
        const {
          agency_name,
          address,
          lat,
          long,
          about,
          helpline_no,
          whatsapp_no,
          icon,
          city,
          state,
          pin,
          offices,
          website,
          facebook,
          instagram,
          linkedin,
        } = model;

        // Normalize banking (can arrive as string in multipart)
        let banking: any = (model as any).banking;
        if (typeof banking === 'string') {
          try {
            banking = JSON.parse(banking);
          } catch {
            banking = undefined;
          }
        }

        const operatorPayload = {
          operatorId,
          userId,
          firstName,
          lastName,
          email,
          profilePic: fileUrl,
          phoneNumber,
          status: status ? (status.toUpperCase() === 'ACTIVE' ? Status.ACTIVE : Status.INACTIVE) : Status.ACTIVE,
          role: role ? (role.toUpperCase() === 'AGENCY' ? RoleType.AGENCY : RoleType.INDIVIDUAL) : RoleType.INDIVIDUAL,
          isDeleted: false,
          createdOn: new Date(),
          modifiedOn: new Date(),
          agency_name,
          address,
          lat,
          long,
          about,
          helpline_no,
          whatsapp_no,
          cover_image: coverImageUrl || undefined,
          icon: iconUrl || icon,
          city,
          state,
          pin,
          banking: banking ? {
            account_number: banking.account_number || '',
            account_holder: banking.account_holder || '',
            ifsc: banking.ifsc || '',
            bank: banking.bank || ''
          } : undefined,
          offices: offices ? offices.map(office => ({
            city: office.city || '',
            state: office.state || '',
            address: office.address || '',
            lat: office.lat || 0,
            long: office.long || 0,
            phone: office.phone || '',
            contact_person: office.contact_person || '',
            title: office.title || ''
          })) : undefined,
          website,
          facebook,
          instagram,
          linkedin
        };
        const operatorData = await this.OperatorModel.create([operatorPayload], { session });
    
        // Create login record
        await this.LoginModel.create(
          [
            {
              loginId: generateId(),
              userId,
              password: hash,
              createdOn: new Date(),
              modifiedOn: new Date(),
            },
          ],
          { session }
        );
    
        return operatorData[0];
      });
      
      // If we reach here, transaction was successful
      const operatorData = await this.OperatorModel.findOne({ 
        email: model.email 
      }).exec();
      
      return { data: operatorData };
    } catch (error) {
      // Transaction will be automatically aborted by withTransaction
      throw error;
    } finally {
      await session.endSession();
    }
  }
  

  async Login(model: LoginDto) {
    const {
      emailOrPhone,
      password,
      lastLoginIp,
      lastLoginBrowser,
      lastLoginDevice,
    } = model;

    const user = await this.OperatorModel.findOne({
      $or: [{ email: emailOrPhone }, { phoneNumber: emailOrPhone }],
    });

    // const fullName = `${user.firstName} ${user.lastName}`;
    // await this.msg91Service.sendOtp(user.phoneNumber,fullName);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const userPass = await this.LoginModel.findOne({ userId: user.operatorId });
    const isPasswordValid = await comparePassword(password, userPass.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const existingLogin = await this.LoginModel.findOne({
      userId: user.operatorId,
    });
    existingLogin.lastLogin = new Date();
    existingLogin.lastLoginIp = lastLoginIp;
    existingLogin.lastLoginBrowser = lastLoginBrowser;
    existingLogin.lastLoginDevice = lastLoginDevice;
    existingLogin.modifiedOn = new Date();
    await existingLogin.save();

    const tokenPayload = {
      userId: user.operatorId,
      operatorId: user.operatorId, // Explicitly add operatorId for filtering
      email: user.email,
      roleType: 'Provider',
    };
    const token = this.jwtService.sign(tokenPayload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: '24h',
    });

    return {
      token,
      user: {
        _id: user.operatorId,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phoneNumber: user.phoneNumber,
      },
    };
  }

  // async getOne(id: string) {
  //   try {
  //     const data = await this.OperatorModel.findOne({
  //       operatorId: id,
  //       isDeleted: false,
  //     });

  //     if (!data) throw new BadRequestException('Operator not found');

  //     // 👇 Generate pre-signed URL (for updating profile pic)
  //     const presigned = await this.fileUploadService.generatePreSignedUrl(
  //       'profilePic.png',
  //       'image/png',
  //     );

  //     return {
  //       message: 'Operator fetched successfully',
  //       data,
  //       preSignedUrl: presigned.uploadUrl, // for direct upload
  //       fileUrl: presigned.fileUrl,        // for saving to DB after upload
  //     };
  //   } catch (error) {
  //     throw error;
  //   }
  // }

  async getOne(id: string) {
    try {
      const data = await this.OperatorModel.findOne({
        operatorId: id,
        isDeleted: false,
      });
  
      if (!data) throw new BadRequestException('Operator not found');
  
      
      let profilePicPreSignedUrl = null;
      if (data.profilePic) {
  
        profilePicPreSignedUrl = await this.fileUploadService.generatePublicUrl(data.profilePic);
      }
  
      return {
        message: 'Operator fetched successfully',
        data: {
          ...data.toObject(),
          profilePicPreSignedUrl, // 👈 15 min valid access link
        },
      };
    } catch (error) {
      throw error;
    }
  }
  
  async getList() {
    try {
      const data = await this.OperatorModel.find({ isDeleted: false });
      const requiredDocs = await this.RequiredDocumentModel.find({
        documentFor: DocumentFor.OPERATOR,
        isDeleted: false,
        isMandatory: true,
      })
        .select('requiredDocumentId requiresBothSides')
        .lean();
      const requiredDocIds = requiredDocs
        .map((doc: any) => doc.requiredDocumentId as string)
        .filter((id) => Boolean(id));
      const requiredDocMap = new Map(
        requiredDocs.map((doc: any) => [doc.requiredDocumentId as string, doc] as const),
      );
      const operatorIds = data.map((op) => op.operatorId).filter((id) => Boolean(id));
      const uploadedDocs =
        requiredDocIds.length && operatorIds.length
          ? await this.UploadedDocumentModel.find({
              ownerType: DocumentFor.OPERATOR,
              ownerId: { $in: operatorIds },
              isDeleted: false,
              requiredDocumentId: { $in: requiredDocIds },
            })
              .select('ownerId requiredDocumentId documentImage documentImageBack')
              .lean()
          : [];
      const uploadedByOwner = new Map<string, Map<string, any>>();
      for (const doc of uploadedDocs as any[]) {
        if (!doc.ownerId || !doc.requiredDocumentId) continue;
        if (!uploadedByOwner.has(doc.ownerId)) {
          uploadedByOwner.set(doc.ownerId, new Map());
        }
        uploadedByOwner.get(doc.ownerId)!.set(doc.requiredDocumentId, doc);
      }
  
      const operatorsWithUrls = await Promise.all(
        data.map(async (operator) => {
          let profilePicPreSignedUrl = null;
  
          if (operator.profilePic) {
            profilePicPreSignedUrl =
              await this.fileUploadService.generatePublicUrl(operator.profilePic);
          }
  
          let isDocumentCompleted = true;
          if (requiredDocIds.length > 0) {
            const uploadedMap = uploadedByOwner.get(operator.operatorId) ?? new Map<string, any>();
            for (const requiredDocId of requiredDocIds) {
              const requiredDoc = requiredDocMap.get(requiredDocId);
              const uploaded = uploadedMap.get(requiredDocId);
              const hasFront = Boolean(uploaded?.documentImage);
              const hasBack = requiredDoc?.requiresBothSides ? Boolean(uploaded?.documentImageBack) : true;
              if (!hasFront || !hasBack) {
                isDocumentCompleted = false;
                break;
              }
            }
          }

          return {
            ...operator.toObject(),
            isDocumentCompleted,
            profilePicPreSignedUrl, // 👈 15 min valid access link
          };
        }),
      );
  
      return {
        message: 'Operator list fetched successfully',
        data: operatorsWithUrls,
      };
    } catch (error) {
      throw error;
    }
  }
  
  async updateOperator(
    id: string,
    model: UpdateOperatorDto,
    files?: Express.Multer.File[],
  ) {
    const session = await this.connection.startSession();
    
    try {
      const result = await session.withTransaction(async () => {
        const operator = await this.OperatorModel.findOne({
          operatorId: id,
          isDeleted: false,
        }, null, { session });

        if (!operator) {
          throw new BadRequestException('operator not found');
        }

        // Find the corresponding user record
        const user = await this.UserModel.findOne({
          userId: operator.userId,
          isDeleted: false,
        }, null, { session });

        if (!user) {
          throw new BadRequestException('user not found');
        }

        // Parse files from field names
        const fileMap: { [key: string]: Express.Multer.File } = {};
        if (files && files.length > 0) {
          files.forEach(file => {
            if (file.fieldname) {
              fileMap[file.fieldname] = file;
            }
          });
        }

        let newProfilePicUrl: string | null = null;
        // Check multiple possible field names for profile picture (case-insensitive)
        const profilePicKey = Object.keys(fileMap).find(key => 
          key.toLowerCase() === 'profilepic' || 
          key.toLowerCase() === 'profile_pic'
        );
        const profilePicFile = fileMap['profilePic'] || 
                              fileMap['profile_pic'] || 
                              fileMap['ProfilePic'] ||
                              fileMap['PROFILEPIC'] ||
                              (profilePicKey ? fileMap[profilePicKey] : null);
        
        if (profilePicFile) {
          try {
            // Delete old profile picture if exists
            if (
              operator.profilePic &&
              !operator.profilePic.includes('default-profile.png')
            ) {
              try {
                await this.fileUploadService.deleteFile(operator.profilePic);
              } catch (deleteError) {
                // Log but don't fail if old file deletion fails
                console.error('Error deleting old profile picture:', deleteError);
              }
            }
            // Upload new profile picture
            newProfilePicUrl = await this.fileUploadService.uploadFile(profilePicFile);
            if (!newProfilePicUrl) {
              throw new Error('Failed to upload profile picture: Upload service returned null');
            }
          } catch (uploadError) {
            throw new BadRequestException(
              `Profile picture upload failed: ${uploadError.message || uploadError}`
            );
          }
        }

        // Update operator fields - only firstName, lastName, phoneNumber, and profilePic
        const { 
          phoneNumber, 
          firstName, 
          lastName
        } = model;
        
        // Update phone number in both models
        if (phoneNumber !== undefined && phoneNumber !== null && phoneNumber !== '') {
          operator.phoneNumber = phoneNumber;
          user.phoneNumber = phoneNumber;
        }
        
        // Update operator-specific fields
        if (firstName !== undefined && firstName !== null && firstName !== '') {
          operator.firstName = firstName;
        }
        
        if (lastName !== undefined && lastName !== null && lastName !== '') {
          operator.lastName = lastName;
        }
        
        // Update profile picture if uploaded
        if (newProfilePicUrl !== null) {
          operator.profilePic = newProfilePicUrl;
        }

        // Update timestamps
        const currentDate = new Date();
        operator.modifiedOn = currentDate;
        user.modifiedOn = currentDate;

        // Save both records within the transaction
        await operator.save({ session });
        await user.save({ session });

        return operator;
      });

      // Get the updated user data to return in response
      const updatedUser = await this.UserModel.findOne({
        userId: result.userId,
        isDeleted: false,
      });

      return { 
        message: 'operator updated successfully',
        data: {
          operator: result,
          user: {
            userId: updatedUser?.userId,
            email: updatedUser?.email,
            phoneNumber: updatedUser?.phoneNumber,
            modifiedOn: updatedUser?.modifiedOn
          }
        }
      };
    } catch (error) {
      // Transaction will be automatically aborted by withTransaction
      // Return proper error message
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        `Failed to update operator: ${error.message || error}`
      );
    } finally {
      await session.endSession();
    }
  }

}
