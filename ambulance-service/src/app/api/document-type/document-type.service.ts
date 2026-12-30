import { BadGatewayException, BadRequestException, Injectable, NotFoundException, HttpException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model,PipelineStage } from 'mongoose';
import { v4 as uuid } from 'uuid';
import {DocumentType } from 'src/app/schema';
import { CreateDocumentTypeDto,DocumentTypePaginationDto, DocumentTypeEnum, BulkCreateDocumentTypeDto, UpdateDocumentTypeDto } from './dto';
import {MESSAGES} from '@app/common'
import { FileUploadService } from '@app/common';

@Injectable()
export class DocumentTypeService {
    constructor(
        @InjectModel(DocumentType.name) private readonly documentTypeModel: Model<DocumentType>,
        private fileUploadService:FileUploadService
    ){}
   

    async createDocumentType(model: CreateDocumentTypeDto, file?: Express.Multer.File) {
        try {
            const { title, driverId } = model;
    
            // Validate document type: Only DL, pollution, RC, and insurance are allowed
            const allowedTypes = [DocumentTypeEnum.DL, DocumentTypeEnum.POLLUTION, DocumentTypeEnum.RC, DocumentTypeEnum.INSURANCE];
            if (!allowedTypes.includes(title)) {
                throw new BadRequestException(`Invalid document type. Allowed types are: ${allowedTypes.join(', ')}`);
            }
    
            let imageUrl = "";
    
            if (file) {
                imageUrl = await this.fileUploadService.uploadFile(file);
            }
    
            const payload = {
                documentTypeId: uuid(),
                driverId,
                title,
                image: imageUrl,
                isDeleted: false,
                createdOn: new Date(),
                modifiedOn: new Date()
            };
    
            const data = await this.documentTypeModel.create(payload);
            return data;
        } catch (error) {
            throw error;
        }
    }

     async getList(model:DocumentTypePaginationDto ) {
            let { pageNumber, pageSize } = model;
        
            pageNumber = Math.max(1, parseInt(pageNumber as any, 10) || 1);
            pageSize = Math.max(1, parseInt(pageSize as any, 10) || 10);
        
            const pipeline: PipelineStage[] = [];
        
            // Filter out deleted documents
            pipeline.push({
                $match: { isDeleted: false }
            });
        
            const skip = (pageNumber - 1) * pageSize;
        
            pipeline.push({
              $facet: {
                total: [{ $count: 'count' }],
                data: [
                  { $skip: skip },
                  { $limit: pageSize },
                  { $project: {
                    title:1,
                    image:1
                  } }, 
                ],
              },
            });
        
            pipeline.push({ $unwind: { path: '$total', preserveNullAndEmptyArrays: true } });
        
            const [result] = await this.documentTypeModel.aggregate(pipeline);
            
            // Generate preassigned URLs for images
            const dataWithUrls = await Promise.all(
                (result?.data || []).map(async (item: any) => {
                    let imagePreassignedUrl = null;
                    
                    if (item.image) {
                        try {
                            imagePreassignedUrl = await this.fileUploadService.generatePublicUrl(item.image);
                        } catch (error) {
                            console.error('Failed to generate preassigned URL for image:', error);
                        }
                    }
                    
                    return {
                        ...item,
                        imagePreassignedUrl
                    };
                })
            );
            
            return {
              data: dataWithUrls,
              count: result?.total?.count || 0,
            };
        }

    async bulkCreateDocumentTypes(
        model: BulkCreateDocumentTypeDto, 
        files: { 
            dlImage?: Express.Multer.File[],
            rcImage?: Express.Multer.File[],
            insuranceImage?: Express.Multer.File[],
            pollutionCertificateImage?: Express.Multer.File[]
        }
    ) {
        try {
            const { driverId } = model;
    
            const createdDocuments = [];
    
            // Map file fields to document types
            const documentTypeMapping = [
                {
                    title: DocumentTypeEnum.DL,
                    file: files.dlImage && files.dlImage.length > 0 ? files.dlImage[0] : null
                },
                {
                    title: DocumentTypeEnum.RC,
                    file: files.rcImage && files.rcImage.length > 0 ? files.rcImage[0] : null
                },
                {
                    title: DocumentTypeEnum.INSURANCE,
                    file: files.insuranceImage && files.insuranceImage.length > 0 ? files.insuranceImage[0] : null
                },
                {
                    title: DocumentTypeEnum.POLLUTION,
                    file: files.pollutionCertificateImage && files.pollutionCertificateImage.length > 0 ? files.pollutionCertificateImage[0] : null
                }
            ];
    
            // Create each document type that has a file
            for (const docType of documentTypeMapping) {
                // Only create if file is provided
                if (docType.file) {
                    const imageUrl = await this.fileUploadService.uploadFile(docType.file);
    
                    const payload = {
                        documentTypeId: uuid(),
                        driverId,
                        title: docType.title,
                        image: imageUrl,
                        isDeleted: false,
                        createdOn: new Date(),
                        modifiedOn: new Date()
                    };
    
                    const data = await this.documentTypeModel.create(payload);
                    createdDocuments.push(data);
                }
            }
    
            if (createdDocuments.length === 0) {
                throw new BadRequestException('No files provided. Please provide at least one document image.');
            }
    
            return {
                message: `Successfully created ${createdDocuments.length} document type(s)`,
                data: createdDocuments,
                count: createdDocuments.length
            };
        } catch (error) {
            throw error;
        }
    }

    async getOne(id:string){
        const data = await this.documentTypeModel.find({driverId:id, isDeleted: false});
        
        // Generate preassigned URLs for images
        const dataWithUrls = await Promise.all(
            data.map(async (item: any) => {
                let imagePreassignedUrl = null;
                
                if (item.image) {
                    try {
                        imagePreassignedUrl = await this.fileUploadService.generatePublicUrl(item.image);
                    } catch (error) {
                        console.error('Failed to generate preassigned URL for image:', error);
                    }
                }
                
                return {
                    ...item.toObject(),
                    imagePreassignedUrl
                };
            })
        );
        
        return dataWithUrls;
    }

    async updateDocumentType(id: string, model: UpdateDocumentTypeDto, file?: Express.Multer.File) {
        try {
            const document = await this.documentTypeModel.findOne({
                documentTypeId: id,
                isDeleted: false
            });

            if (!document) {
                throw new NotFoundException('Document type not found');
            }

            const updateData: any = {
                modifiedOn: new Date()
            };

            // Update title if provided
            if (model.title) {
                const allowedTypes = [DocumentTypeEnum.DL, DocumentTypeEnum.POLLUTION, DocumentTypeEnum.RC, DocumentTypeEnum.INSURANCE];
                if (!allowedTypes.includes(model.title)) {
                    throw new BadRequestException(`Invalid document type. Allowed types are: ${allowedTypes.join(', ')}`);
                }
                updateData.title = model.title;
            }

            // Update driverId if provided
            if (model.driverId) {
                updateData.driverId = model.driverId;
            }

            // Update image if provided
            if (file) {
                // Delete old image from S3
                if (document.image) {
                    try {
                        await this.fileUploadService.deleteFile(document.image);
                    } catch (error) {
                        console.error('Failed to delete old image file:', error);
                    }
                }

                // Upload new image
                const imageUrl = await this.fileUploadService.uploadFile(file);
                updateData.image = imageUrl;
            }

            const updatedDocument = await this.documentTypeModel.findOneAndUpdate(
                { documentTypeId: id },
                { $set: updateData },
                { new: true }
            );

            return updatedDocument;
        } catch (error) {
            if (error instanceof NotFoundException || error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException(`Failed to update document type: ${error.message}`);
        }
    }

    async deleteDocumentType(id: string) {
        try {
            const document = await this.documentTypeModel.findOne({
                documentTypeId: id,
                isDeleted: false
            });

            if (!document) {
                throw new NotFoundException('Document type not found or already deleted');
            }

            // Soft delete - set isDeleted flag
            const deletedDocument = await this.documentTypeModel.findOneAndUpdate(
                { documentTypeId: id },
                {
                    $set: {
                        isDeleted: true,
                        modifiedOn: new Date()
                    }
                },
                { new: true }
            );

            // Delete image from S3
            if (document.image) {
                try {
                    await this.fileUploadService.deleteFile(document.image);
                } catch (error) {
                    console.error('Failed to delete image file:', error);
                }
            }

            return {
                message: 'Document type deleted successfully',
                data: deletedDocument
            };
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new BadRequestException(`Failed to delete document type: ${error.message}`);
        }
    }
    
    
}
