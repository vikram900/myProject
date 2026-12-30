import { BadGatewayException, BadRequestException, Injectable, NotFoundException, HttpException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { v4 as uuid } from 'uuid';
import { Ambulance, ambulanceSchema, RequiredDocument, UploadedDocument, DocumentFor } from 'src/app/schema';
import { CreateAmbulanceDto, paginatedDataDto, UpdateAmbulanceDto } from './dto';
import { MESSAGES } from '@app/common'
import { FileUploadService } from '@app/common';
import { title } from 'process';
import moment from 'moment';
@Injectable()
export class AmbulanceService {
    constructor(
        @InjectModel(Ambulance.name) private readonly ambulanceModel: Model<Ambulance>,
        @InjectModel(RequiredDocument.name) private readonly RequiredDocumentModel: Model<RequiredDocument>,
        @InjectModel(UploadedDocument.name) private readonly UploadedDocumentModel: Model<UploadedDocument>,
        private fileUploadService: FileUploadService

    ) { }


    async createAmbulance(model: CreateAmbulanceDto, files: Express.Multer.File[]) {
        try {
            const {
                operatorId, type, registrationNumber, location,
                pricingId, status, liveLocationId, description,
                phoneNumber, city, state
            } = model;

            let galleryImages: { fileUrl: string; imageId: string }[] = [];

            if (files && files.length > 0) {
                galleryImages = await Promise.all(files.map(async (file) => {
                    const fileUrl = await this.fileUploadService.uploadFile(file);
                    return { fileUrl, imageId: uuid() };
                }));
            }

            const payload = {
                ambulanceId: uuid(),
                operatorId,
                type,
                registrationNumber,
                location,
                pricingId,
                status,
                liveLocationId,
                gallery: galleryImages,
                description,
                phoneNumber,
                city,
                state,
                isDeleted: false,
                createdOn: new Date(),
                modifiedOn: new Date()
            };

            const data = await this.ambulanceModel.create(payload);
            return data;

        } catch (error) {
            throw error;
        }
    }

    async AmbulanceList(query: paginatedDataDto, operatorId?: string) {
        let { pageNumber = 1, pageSize = 10 } = query;
        const { search } = query;
        const normalizedSearch = (search || '').trim().toLowerCase();
        const currentTime = moment().format('HH:mm');
        const pipeline = [];

        // Ensure valid positive integers for pagination
        pageNumber = Math.max(1, Math.floor(Number(pageNumber)) || 1);
        pageSize = Math.max(1, Math.floor(Number(pageSize)) || 10);

        const skip = (pageNumber - 1) * pageSize;
        const $match: any = { isDeleted: false };

        // Filter by operatorId - required for operator-based filtering
        if (operatorId) {
            $match.operatorId = operatorId;
        } else {
            // If no operatorId provided, return empty result to prevent unauthorized access
            return {
                count: 0,
                items: []
            };
        }

        pipeline.push({ $match });
        pipeline.push({ $sort: { createdOn: -1 } });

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
                $lookup: {
                    from: "ambulancetypes",
                    localField: "type",
                    foreignField: "ambulanceTypeId",
                    as: "ambulanceTypeDetails"
                },
            },
            {
                $lookup: {
                    from: 'operators',
                    localField: 'operatorId',
                    foreignField: 'operatorId',
                    as: 'operatorDetails',
                },
            },
            {
                $lookup: {
                    from: "cities",
                    localField: "city",
                    foreignField: "cityId",
                    as: "cityDetails"
                },
            },
            {
                $lookup: {
                    from: "states",
                    localField: "state",
                    foreignField: "stateId",
                    as: "stateDetails"
                },
            },
            {
                $lookup: {
                    from: 'ambulancefeatures',
                    localField: 'ambulanceId',
                    foreignField: 'ambulanceId',
                    as: 'features',
                },
            },
            {
                $lookup: {
                    from: 'ambulancefeaturelists',
                    localField: 'features.featureId',
                    foreignField: 'featureId',
                    as: 'featureDetails',
                },
            },
            {
                $lookup: {
                    from: 'ambulanceprices',
                    let: { ambId: '$ambulanceId' },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ['$$ambId', '$ambulanceId'] },
                                        { $eq: ['$isDeleted', false] }
                                    ]
                                }
                            }
                        }
                    ],
                    as: 'ambulancePriceDetails',
                },
            },
            {
                $unwind:{
                    path:"$ambulancePriceDetails",
                    preserveNullAndEmptyArrays:true
                }
            },
            {
                $addFields: {
                    features: {
                        $map: {
                            input: "$featureDetails",
                            as: "feature",
                            in: {
                                featureId: "$$feature.featureId",
                                title: "$$feature.title",
                                type: "$$feature.type",
                                createdOn: "$$feature.createdOn",
                            }
                        }
                    }
                }
            },
            {
                $facet: {
                    total: [{ $count: 'count' }],
                    data: [
                        ...(normalizedSearch ? [] : [{ $skip: skip }, { $limit: pageSize }]),
                        {
                            $project: {
                                _id: 1,
                                ambulancePriceDetails: 1,
                                ambulanceId: 1,
                                operatorId: 1,
                                registrationNumber: 1,
                                driverId: 1,
                                type: 1,
                                location: 1,
                                pricingId: 1,
                                status: 1,
                                liveLocationId: 1,
                                gallery: 1,
                                description: 1,
                                price: 1,
                                phoneNumber: 1,
                                city: 1,
                                state: 1,
                                fitness: 1,
                                avgRating: 1,
                                createdOn: 1,
                                driverDetails: {
                                    _id: 1,
                                    firstName: 1,
                                    lastName: 1,
                                    profilePic: 1
                                },
                                operatorDetails: {
                                    _id: 1,
                                    firstName: 1,
                                    lastName: 1,
                                    profilePic: 1
                                },
                                cityDetails: {
                                    cityId: 1,
                                    cityName: 1
                                },
                                stateDetails: {
                                    stateId: 1,
                                    stateName: 1
                                },
                                ambulanceTypeDetails: 1,

                                features: 1
                            },
                        },
                    ],
                },
            }
        );

        const [data] = await this.ambulanceModel.aggregate(pipeline);
        const rawItems = data?.data || [];
        const searchedItems = normalizedSearch
            ? rawItems.filter((item) =>
                JSON.stringify(item).toLowerCase().includes(normalizedSearch),
            )
            : rawItems;

        const paginatedItems = normalizedSearch
            ? searchedItems.slice(skip, skip + pageSize)
            : searchedItems;

        const result = {
            count: normalizedSearch ? searchedItems.length : data?.total?.[0]?.count || 0,
            items: paginatedItems,
        };

        const requiredDocs = await this.RequiredDocumentModel.find({
            documentFor: DocumentFor.AMBULANCE,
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
        const ambulanceIds = result.items
            .map((item: any) => item.ambulanceId as string)
            .filter((id: string) => Boolean(id));
        const uploadedDocs =
            requiredDocIds.length && ambulanceIds.length
                ? await this.UploadedDocumentModel.find({
                    ownerType: DocumentFor.AMBULANCE,
                    ownerId: { $in: ambulanceIds },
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

        // Generate preassigned URLs for gallery images
        const itemsWithUrls = await Promise.all(
            result.items.map(async (ambulance) => {
                let galleryWithUrls = [];
                
                if (ambulance.gallery && Array.isArray(ambulance.gallery)) {
                    galleryWithUrls = await Promise.all(
                        ambulance.gallery.map(async (image) => {
                            let preassignedUrl = null;
                            if (image.fileUrl) {
                                try {
                                    preassignedUrl = await this.fileUploadService.generatePublicUrl(image.fileUrl);
                                } catch (error) {
                                    console.error('Failed to generate preassigned URL for gallery image:', error);
                                }
                            }
                            return {
                                ...image,
                                preassignedUrl
                            };
                        })
                    );
                }

                let isDocumentCompleted = true;
                if (requiredDocIds.length > 0) {
                    const uploadedMap = uploadedByOwner.get(ambulance.ambulanceId) ?? new Map<string, any>();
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
                    ...ambulance,
                    isDocumentCompleted,
                    gallery: galleryWithUrls
                };
            })
        );

        return {
            count: result.count,
            items: itemsWithUrls
        };
    }

    async getAmbulanceById(id: string) {
        try {
            const pipeline = [
                {
                    $match: { ambulanceId: id, isDeleted: false },
                },
                {
                    $lookup: {
                        from: 'drivers',
                        localField: 'driverId',
                        foreignField: 'driverId',
                        as: 'driverDetails',
                    },
                },
                {
                    $lookup: {
                        from: 'ambulancetypes',
                        localField: 'type',
                        foreignField: 'ambulanceTypeId',
                        as: 'ambulanceTypeDetails'
                    },
                },
                {
                    $lookup: {
                        from: 'operators',
                        localField: 'operatorId',
                        foreignField: 'operatorId',
                        as: 'operatorDetails',
                    },
                },
                {
                    $lookup: {
                        from: 'cities',
                        localField: 'city',
                        foreignField: 'cityId',
                        as: 'cityDetails'
                    },
                },
                {
                    $lookup: {
                        from: 'states',
                        localField: 'state',
                        foreignField: 'stateId',
                        as: 'stateDetails'
                    },
                },
                {
                    $lookup: {
                        from: 'ambulancefeatures',
                        localField: 'ambulanceId',
                        foreignField: 'ambulanceId',
                        as: 'features',
                    },
                },
                {
                    $lookup: {
                        from: 'ambulancefeaturelists',
                        localField: 'features.featureId',
                        foreignField: 'featureId',
                        as: 'featureDetails',
                    },
                },

                {
                    $lookup: {
                        from: 'ambulanceprices',
                        let: { ambId: '$ambulanceId' },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ['$$ambId', '$ambulanceId'] },
                                            { $eq: ['$isDeleted', false] }
                                        ]
                                    }
                                }
                            }
                        ],
                        as: 'ambulancePriceDetails',
                    },
                },
                {
                    $unwind:{
                        path:"$ambulancePriceDetails",
                        preserveNullAndEmptyArrays:true
                    }
                },
                {
                    $addFields: {
                        features: {
                            $map: {
                                input: "$featureDetails",
                                as: "feature",
                                in: {
                                    featureId: "$$feature.featureId",
                                    title: "$$feature.title",
                                    type: "$$feature.type",
                                    createdOn: "$$feature.createdOn",
                                }
                            }
                        }
                    }
                }
            ];

            const [data] = await this.ambulanceModel.aggregate(pipeline);

            if (!data) {
                throw new BadRequestException('data not found');
            }

            // Generate preassigned URLs for gallery images
            let galleryWithUrls = [];
            if (data.gallery && Array.isArray(data.gallery)) {
                galleryWithUrls = await Promise.all(
                    data.gallery.map(async (image) => {
                        let preassignedUrl = null;
                        if (image.fileUrl) {
                            try {
                                preassignedUrl = await this.fileUploadService.generatePublicUrl(image.fileUrl);
                            } catch (error) {
                                console.error('Failed to generate preassigned URL for gallery image:', error);
                            }
                        }
                        return {
                            ...image,
                            preassignedUrl
                        };
                    })
                );
            }

            return {
                ...data,
                gallery: galleryWithUrls
            };
        } catch (error) {
            throw error;
        }
    }

    async getAmbulances(id: string) {
        try {
            if (!id) {
                throw new BadRequestException('Operator ID is required');
            }

            const pipeline = [
                {
                    $match: {
                        operatorId: id,
                        isDeleted: false
                    }
                },
                {
                    $lookup: {
                        from: 'ambulancetypes',
                        localField: 'type',
                        foreignField: 'ambulanceTypeId',
                        as: 'ambulanceTypeDetails'
                    }
                },
                {
                    $lookup: {
                        from: 'cities',
                        localField: 'city',
                        foreignField: 'cityId',
                        as: 'cityDetails'
                    }
                },
                {
                    $lookup: {
                        from: 'states',
                        localField: 'state',
                        foreignField: 'stateId',
                        as: 'stateDetails'
                    }
                },
                {
                    $lookup: {
                        from: 'ambulancefeatures',
                        localField: 'ambulanceId',
                        foreignField: 'ambulanceId',
                        as: 'features'
                    }
                },
                {
                    $lookup: {
                        from: 'ambulancefeaturelists',
                        localField: 'features.featureId',
                        foreignField: 'featureId',
                        as: 'featureDetails'
                    }
                },
                {
                    $lookup: {
                        from: 'livelocations',
                        localField: 'ambulanceId',
                        foreignField: 'ambulanceId',
                        as: 'liveLocation'
                    }
                },
                {
                    $addFields: {
                        features: {
                            $map: {
                                input: "$featureDetails",
                                as: "feature",
                                in: {
                                    featureId: "$$feature.featureId",
                                    title: "$$feature.title",
                                    type: "$$feature.type",
                                    createdOn: "$$feature.createdOn"
                                }
                            }
                        },
                        liveLocation: {
                            $arrayElemAt: ["$liveLocation", 0]
                        }
                    }
                },
                {
                    $project: {
                        _id: 1,
                        ambulanceId: 1,
                        operatorId: 1,
                        registrationNumber: 1,
                        type: 1,
                        location: 1,
                        status: 1,
                        gallery: 1,
                        description: 1,
                        price: 1,
                        phoneNumber: 1,
                        city: 1,
                        state: 1,
                        createdOn: 1,
                        ambulanceTypeDetails: {
                            $arrayElemAt: ["$ambulanceTypeDetails", 0]
                        },
                        cityDetails: {
                            $arrayElemAt: ["$cityDetails", 0]
                        },
                        stateDetails: {
                            $arrayElemAt: ["$stateDetails", 0]
                        },
                        features: 1,
                        liveLocation: 1
                    }
                }
            ];

            const data = await this.ambulanceModel.aggregate(pipeline);

            if (!data || data.length === 0) {
                throw new NotFoundException('No ambulances found for this operator');
            }

            // Generate preassigned URLs for gallery images
            const dataWithUrls = await Promise.all(
                data.map(async (ambulance) => {
                    let galleryWithUrls = [];
                    
                    if (ambulance.gallery && Array.isArray(ambulance.gallery)) {
                        galleryWithUrls = await Promise.all(
                            ambulance.gallery.map(async (image) => {
                                let preassignedUrl = null;
                                if (image.fileUrl) {
                                    try {
                                        preassignedUrl = await this.fileUploadService.generatePublicUrl(image.fileUrl);
                                    } catch (error) {
                                        console.error('Failed to generate preassigned URL for gallery image:', error);
                                    }
                                }
                                return {
                                    ...image,
                                    preassignedUrl
                                };
                            })
                        );
                    }

                    return {
                        ...ambulance,
                        gallery: galleryWithUrls
                    };
                })
            );

            return dataWithUrls;
        } catch (error) {
            throw error;
        }
    }

    async updateAmbulance(
        ambulanceId: string,
        updateDto: UpdateAmbulanceDto,
        files: Express.Multer.File[]
    ) {
        try {
            const ambulance = await this.ambulanceModel.findOne({ ambulanceId, isDeleted: false });

            if (!ambulance) {
                throw new NotFoundException('Ambulance not found');
            }


            const { registrationNumber, phoneNumber, city, state, status, description, type, imageId } = updateDto;

            if (registrationNumber) ambulance.registrationNumber = registrationNumber;
            if (phoneNumber) ambulance.phoneNumber = phoneNumber;
            if (city) ambulance.city = city;
            if (state) ambulance.state = state;
            if (status) ambulance.status = status;
            if (description) ambulance.description = description;
            if (type) ambulance.type = type;

            let updatedGallery = [...ambulance.gallery];

            if (files && files.length > 0) {
                for (const file of files) {
                    const fileName = file.originalname;

                    if (imageId && imageId.length > 0) {

                        const existingImageIndex = updatedGallery.findIndex(img => imageId.includes(img.imageId));

                        if (existingImageIndex !== -1) {

                            const oldFileUrl = updatedGallery[existingImageIndex].fileUrl;


                            const newFileUrl = await this.fileUploadService.uploadFile(file);


                            await this.fileUploadService.deleteFile(oldFileUrl);


                            updatedGallery[existingImageIndex].fileUrl = newFileUrl;
                        } else {

                            const newFileUrl = await this.fileUploadService.uploadFile(file);
                            updatedGallery.push({
                                imageId: uuid(),
                                fileUrl: newFileUrl,
                            });
                        }
                    } else {

                        const newFileUrl = await this.fileUploadService.uploadFile(file);
                        updatedGallery.push({
                            imageId: uuid(),
                            fileUrl: newFileUrl,
                        });
                    }
                }
            }

            ambulance.gallery = updatedGallery;
            ambulance.modifiedOn = new Date();
            await ambulance.save();

            return {
                message: 'Ambulance details and images updated successfully',
                ambulance,
            };
        } catch (error) {
            throw error;
        }
    }

    async deleteAmbulance(id: string) {
        try {
            const ambulance = await this.ambulanceModel.findOne({
                ambulanceId: id,
                isDeleted: false
            });

            if (!ambulance) {
                throw new NotFoundException('Ambulance not found or already deleted');
            }

            // Soft delete - set isDeleted flag
            const deletedAmbulance = await this.ambulanceModel.findOneAndUpdate(
                { ambulanceId: id },
                {
                    $set: {
                        isDeleted: true,
                        modifiedOn: new Date()
                    }
                },
                { new: true }
            );

            // Delete gallery images from S3
            if (ambulance.gallery && Array.isArray(ambulance.gallery)) {
                for (const image of ambulance.gallery) {
                    if (image.fileUrl) {
                        try {
                            await this.fileUploadService.deleteFile(image.fileUrl);
                        } catch (error) {
                            console.error('Failed to delete gallery image:', error);
                        }
                    }
                }
            }

            return {
                message: 'Ambulance deleted successfully',
                data: deletedAmbulance
            };
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new BadRequestException(`Failed to delete ambulance: ${error.message}`);
        }
    }

}
