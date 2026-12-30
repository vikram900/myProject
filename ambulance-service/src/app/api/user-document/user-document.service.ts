import { BadGatewayException, BadRequestException, Injectable, NotFoundException, HttpException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model,PipelineStage } from 'mongoose';
import { v4 as uuid } from 'uuid';
import {UserDocuments } from 'src/app/schema';
import { AddUserDocumentDto,UserDocumentStatusDto,UserDocumentPaginationDto} from './dto';
import {MESSAGES} from '@app/common'
import { FileUploadService } from '@app/common';


@Injectable()
export class UserDocumentService {
    constructor(
        @InjectModel(UserDocuments.name) private readonly userDocumentModel: Model<UserDocuments>,
        private fileUploadService:FileUploadService
    ){}

    async createUserDocument(model: AddUserDocumentDto, files: { frontSide?: Express.Multer.File[], backSide?: Express.Multer.File[] }) {
        try {
            const { documentTypeId, driverId } = model;
    
            let frontSideUrl = "";
            let backSideUrl = "";
    
            if (files?.frontSide?.length > 0) {
                frontSideUrl = await this.fileUploadService.uploadFile(files.frontSide[0]);
            }
    
            if (files?.backSide?.length > 0) {
                backSideUrl = await this.fileUploadService.uploadFile(files.backSide[0]);
            }
    
            const payload = {
                userDocumentId: uuid(),
                documentTypeId,
                driverId,
                frontSide: frontSideUrl,
                backSide: backSideUrl,
                isDeleted: false,
                createdOn: new Date(),
                modifiedOn: new Date()
            };
    
            const data = await this.userDocumentModel.create(payload);
            return data;
        } catch (error) {
            throw error;
        }
    }

    async updateUserDocumentStatus(id: string, model: UserDocumentStatusDto) {
        try {
            let {status} = model
            const updatedDocument = await this.userDocumentModel.findOneAndUpdate(
                { userDocumentId: id },
                { status: status, modifiedOn: new Date() }, 
                { new: true } 
            );
    
            if (!updatedDocument) {
                throw new NotFoundException('User Document not found');
            }
    
            return {
                message: 'User document status updated successfully',
                document: updatedDocument
            };
    
        } catch (error) {
            throw error;
        }
    }

     async getList(model:UserDocumentPaginationDto ) {
                let { pageNumber, pageSize,search } = model;
            
                pageNumber = Math.max(1, parseInt(pageNumber as any, 10) || 1);
                pageSize = Math.max(1, parseInt(pageSize as any, 10) || 10);
            
                const pipeline: PipelineStage[] = [];

            
                const skip = (pageNumber - 1) * pageSize;
            
                const $match = { isDeleted: false };
        
            if (search) {
                $match['$or'] = [
                    {
                        status: { $regex: `.*${search}.*`, $options: 'i' },
                    },
                   
                ];
            }
        
            pipeline.push({ $match });
                pipeline.push(
                    {
                        $lookup: {
                            from: 'drivers',
                            localField: 'driverId',
                            foreignField: 'driverId',
                            as: 'driverDetails',
                        },
                    },
                    {
                        $unwind: {
                            path: '$driverDetails',
                            preserveNullAndEmptyArrays: true, 
                        },
                    },
                    {
                        $facet: {
                            total: [{ $count: 'count' }], 
                            data: [
                                { $skip: skip },
                                { $limit: pageSize },
                                {
                                    $project: {
                                        _id: 0, 
                                        userDocumentId: 1,
                                        driverId: 1,
                                        documentTypeId: 1,
                                        status: 1,
                                        frontSide: 1,
                                        backSide: 1,
                                        driverDetails: {
                                            firstName:1
                                        } 
                                    }
                                }
                            ],
                        },
                    }
                );
                
                pipeline.push({ $unwind: { path: '$total', preserveNullAndEmptyArrays: true } });
            
                const [result] = await this.userDocumentModel.aggregate(pipeline);
                return {
                  data: result?.data || [],
                  count: result?.total?.count || 0,
                };
            }
    
            async getOne(id: string) {
                try {
                    const data = await this.userDocumentModel.aggregate([
                        { $match: { userDocumentId: id } },
                        {
                            $lookup: {
                                from: "drivers",
                                localField: "driverId",
                                foreignField: "driverId",
                                as: "driverDetails",
                            },
                        },
                        {
                            $unwind: {
                                path: "$driverDetails",
                                preserveNullAndEmptyArrays: true,
                            },
                        },
                        {
                            $project: {
                                _id: 0, 
                                userDocumentId: 1,
                                driverId: 1,
                                documentTypeId: 1,
                                status: 1,
                                frontSide: 1,
                                backSide: 1,
                                driverDetails: 1 
                            },
                        },
                    ]);
            
                    if (!data || data.length === 0) {
                        throw new NotFoundException("User Document not found");
                    }
            
                    return data[0]; 
                } catch (error) {
                    throw error;
                }
            }
    
}
