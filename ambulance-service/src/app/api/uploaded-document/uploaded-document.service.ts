import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { v4 as uuid } from 'uuid';
import {
  Ambulance,
  DocumentFor,
  Driver,
  Operator,
  RequiredDocument,
  UploadedDocument,
  UploadedDocumentStatus,
} from 'src/app/schema';
import { FileUploadService } from '@app/common';
import {
  AddUploadedDocumentBatchDto,
  AddUploadedDocumentDto,
  UploadedDocumentBatchItemDto,
  UploadedDocumentExpiryStatsDto,
  UpdateUploadedDocumentDto,
  UpdateUploadedDocumentStatusDto,
  UploadedDocumentListDto,
} from './dto';

@Injectable()
export class UploadedDocumentService {
  private readonly warningDays = 30;
  private readonly criticalDays = 7;
  private globalExpiryStats = {
    total: 0,
    active: 0,
    warning: 0,
    critical: 0,
    expired: 0,
    lastUpdatedAt: null as Date | null,
  };

  constructor(
    @InjectModel(UploadedDocument.name) private readonly uploadedDocumentModel: Model<UploadedDocument>,
    @InjectModel(RequiredDocument.name) private readonly requiredDocumentModel: Model<RequiredDocument>,
    @InjectModel(Driver.name) private readonly driverModel: Model<Driver>,
    @InjectModel(Operator.name) private readonly operatorModel: Model<Operator>,
    @InjectModel(Ambulance.name) private readonly ambulanceModel: Model<Ambulance>,
    private readonly fileUploadService: FileUploadService,
  ) {}

  private async safeGeneratePublicUrl(fileUrl?: string | null): Promise<string | null> {
    if (!fileUrl) return null;
    try {
      return await this.fileUploadService.generatePublicUrl(fileUrl);
    } catch {
      return null;
    }
  }

  private buildExpiryWindows() {
    const now = new Date();
    const criticalTill = new Date(now.getTime() + this.criticalDays * 24 * 60 * 60 * 1000);
    const warningTill = new Date(now.getTime() + this.warningDays * 24 * 60 * 60 * 1000);
    return { now, criticalTill, warningTill };
  }

  private async calculateExpiryStats(match: Record<string, any>) {
    const { now, criticalTill, warningTill } = this.buildExpiryWindows();
    const withExpiryDate = { ...match, expiryDate: { $exists: true, $ne: null } };

    const [total, expired, critical, warning] = await Promise.all([
      this.uploadedDocumentModel.countDocuments(match),
      this.uploadedDocumentModel.countDocuments({
        ...withExpiryDate,
        expiryDate: { $lt: now },
      }),
      this.uploadedDocumentModel.countDocuments({
        ...withExpiryDate,
        expiryDate: { $gte: now, $lte: criticalTill },
      }),
      this.uploadedDocumentModel.countDocuments({
        ...withExpiryDate,
        expiryDate: { $gt: criticalTill, $lte: warningTill },
      }),
    ]);

    const active = Math.max(0, total - expired - critical - warning);

    return {
      total,
      active,
      warning,
      critical,
      expired,
      lastUpdatedAt: new Date(),
    };
  }

  async refreshGlobalExpiryStats() {
    this.globalExpiryStats = await this.calculateExpiryStats({ isDeleted: false });
  }

  private buildListMatchFilter(model: UploadedDocumentExpiryStatsDto) {
    const { ownerType, ownerId, status, isRenewable } = model;
    const match: Record<string, any> = { isDeleted: false };
    if (ownerType) match.ownerType = ownerType;
    if (ownerId) match.ownerId = ownerId;
    if (status) match.status = status;
    if (isRenewable !== undefined) {
      match.isRenewable = String(isRenewable).toLowerCase() === 'true';
    }
    return match;
  }

  private getExpiryBucket(expiryDate?: Date) {
    if (!expiryDate) {
      return 'active';
    }
    const { now, criticalTill, warningTill } = this.buildExpiryWindows();
    if (expiryDate < now) return 'expired';
    if (expiryDate <= criticalTill) return 'critical';
    if (expiryDate <= warningTill) return 'warning';
    return 'active';
  }

  private async validateOwner(ownerType: DocumentFor, ownerId: string) {
    if (ownerType === DocumentFor.DRIVER) {
      const exists = await this.driverModel.findOne({ driverId: ownerId, isDeleted: false });
      if (!exists) throw new BadRequestException('Invalid driver ownerId');
      return;
    }
    if (ownerType === DocumentFor.OPERATOR) {
      const exists = await this.operatorModel.findOne({ operatorId: ownerId, isDeleted: false });
      if (!exists) throw new BadRequestException('Invalid operator ownerId');
      return;
    }
    const exists = await this.ambulanceModel.findOne({ ambulanceId: ownerId, isDeleted: false });
    if (!exists) throw new BadRequestException('Invalid ambulance ownerId');
  }

  async create(
    model: AddUploadedDocumentDto,
    file?: Express.Multer.File,
    fileBack?: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('documentImage file is required');
    }
    await this.validateOwner(model.ownerType, model.ownerId);

    let requiredDoc: RequiredDocument | null = null;
    if (model.requiredDocumentId) {
      requiredDoc = await this.requiredDocumentModel.findOne({
        requiredDocumentId: model.requiredDocumentId,
        documentFor: model.ownerType,
        isDeleted: false,
      });
      if (!requiredDoc) {
        throw new BadRequestException('Invalid requiredDocumentId for this ownerType');
      }
    }

    if (requiredDoc?.requiresBothSides) {
      if (!fileBack) {
        throw new BadRequestException('documentImageBack is required for this document type');
      }
    } else if (fileBack) {
      throw new BadRequestException(
        'documentImageBack is only allowed when the required document has requiresBothSides',
      );
    }

    const documentImage = await this.fileUploadService.uploadFile(file);
    const documentImageBack = fileBack
      ? await this.fileUploadService.uploadFile(fileBack)
      : undefined;

    const payload = {
      uploadedDocumentId: uuid(),
      ownerType: model.ownerType,
      ownerId: model.ownerId,
      requiredDocumentId: model.requiredDocumentId,
      documentName: model.documentName,
      documentImage,
      ...(documentImageBack !== undefined ? { documentImageBack } : {}),
      isRenewable: model.isRenewable ?? false,
      expiryDate: model.expiryDate ? new Date(model.expiryDate) : undefined,
      status: UploadedDocumentStatus.PENDING,
      reason: '',
      isDeleted: false,
      createdOn: new Date(),
      modifiedOn: new Date(),
    };

    try {
      const created = await this.uploadedDocumentModel.create(payload);
      void this.refreshGlobalExpiryStats();
      return created;
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new BadRequestException('Document already uploaded for this requiredDocumentId');
      }
      throw error;
    }
  }

  private async batchItemFileSlots(
    item: UploadedDocumentBatchItemDto,
    ownerType: DocumentFor,
    index: number,
  ): Promise<{ slots: 1 | 2 }> {
    if (!item.requiredDocumentId) {
      return { slots: 1 };
    }
    const requiredDoc = await this.requiredDocumentModel.findOne({
      requiredDocumentId: item.requiredDocumentId,
      documentFor: ownerType,
      isDeleted: false,
    });
    if (!requiredDoc) {
      throw new BadRequestException(`Invalid requiredDocumentId for this ownerType at items[${index}]`);
    }
    return { slots: requiredDoc.requiresBothSides ? 2 : 1 };
  }

  async createBatch(model: AddUploadedDocumentBatchDto, files?: Express.Multer.File[]) {
    const fileList = files ?? [];
    if (fileList.length === 0) {
      throw new BadRequestException('At least one file is required under field "documents"');
    }

    await this.validateOwner(model.ownerType, model.ownerId);

    const slotsList: (1 | 2)[] = [];
    for (let i = 0; i < model.items.length; i++) {
      const { slots } = await this.batchItemFileSlots(model.items[i], model.ownerType, i);
      slotsList.push(slots);
    }

    const expectedFiles = slotsList.reduce((sum, s) => sum + s, 0);
    if (fileList.length !== expectedFiles) {
      throw new BadRequestException(
        `Expected ${expectedFiles} file(s) for ${model.items.length} item(s) (two-sided types use 2 files: front then back); got ${fileList.length}`,
      );
    }

    const created: UploadedDocument[] = [];
    let fileIdx = 0;
    for (let i = 0; i < model.items.length; i++) {
      const item = model.items[i];
      const slots = slotsList[i];
      const front = fileList[fileIdx];
      const back = slots === 2 ? fileList[fileIdx + 1] : undefined;
      fileIdx += slots;

      const documentImage = await this.fileUploadService.uploadFile(front);
      const documentImageBack = back ? await this.fileUploadService.uploadFile(back) : undefined;

      const payload = {
        uploadedDocumentId: uuid(),
        ownerType: model.ownerType,
        ownerId: model.ownerId,
        requiredDocumentId: item.requiredDocumentId,
        documentName: item.documentName,
        documentImage,
        ...(documentImageBack !== undefined ? { documentImageBack } : {}),
        isRenewable: item.isRenewable ?? false,
        expiryDate: item.expiryDate ? new Date(item.expiryDate) : undefined,
        status: UploadedDocumentStatus.PENDING,
        reason: '',
        isDeleted: false,
        createdOn: new Date(),
        modifiedOn: new Date(),
      };

      try {
        const doc = await this.uploadedDocumentModel.create(payload);
        created.push(doc);
      } catch (error: any) {
        if (error?.code === 11000) {
          throw new BadRequestException(
            `Document already uploaded for this requiredDocumentId (items[${i}])`,
          );
        }
        throw error;
      }
    }

    void this.refreshGlobalExpiryStats();
    return { count: created.length, data: created };
  }

  async updateStatus(id: string, model: UpdateUploadedDocumentStatusDto) {
    if (model.status === UploadedDocumentStatus.REJECTED && !model.reason?.trim()) {
      throw new BadRequestException('reason is required when status is rejected');
    }
    const updated = await this.uploadedDocumentModel.findOneAndUpdate(
      { uploadedDocumentId: id, isDeleted: false },
      {
        status: model.status,
        reason: model.reason ?? '',
        modifiedOn: new Date(),
      },
      { new: true },
    );
    if (!updated) {
      throw new NotFoundException('Uploaded document not found');
    }
    void this.refreshGlobalExpiryStats();
    return updated;
  }

  async update(
    id: string,
    model: UpdateUploadedDocumentDto,
    file?: Express.Multer.File,
    fileBack?: Express.Multer.File,
  ) {
    const existing = await this.uploadedDocumentModel.findOne({
      uploadedDocumentId: id,
      isDeleted: false,
    });
    if (!existing) {
      throw new NotFoundException('Uploaded document not found');
    }

    let requiredDoc: RequiredDocument | null = null;
    if (existing.requiredDocumentId) {
      requiredDoc = await this.requiredDocumentModel.findOne({
        requiredDocumentId: existing.requiredDocumentId,
        documentFor: existing.ownerType,
        isDeleted: false,
      });
    }

    const hasTextUpdate =
      model.documentName !== undefined ||
      model.isRenewable !== undefined ||
      model.expiryDate !== undefined;
    const hasFileUpdate = Boolean(file || fileBack);
    if (!hasTextUpdate && !hasFileUpdate) {
      throw new BadRequestException('Nothing to update: provide at least one field or file');
    }

    if (fileBack && !requiredDoc?.requiresBothSides) {
      throw new BadRequestException(
        'documentImageBack is only allowed when the linked required document has requiresBothSides',
      );
    }

    if (requiredDoc?.requiresBothSides && fileBack && !file && !existing.documentImage) {
      throw new BadRequestException('documentImage is required before adding back side');
    }

    const patch: Record<string, unknown> = { modifiedOn: new Date() };
    let imagesChanged = false;

    if (model.documentName !== undefined) {
      const trimmed = model.documentName.trim();
      if (!trimmed) {
        throw new BadRequestException('documentName cannot be empty');
      }
      patch.documentName = trimmed;
    }
    if (model.isRenewable !== undefined) {
      patch.isRenewable = model.isRenewable;
    }
    if (model.expiryDate !== undefined) {
      patch.expiryDate = model.expiryDate ? new Date(model.expiryDate) : undefined;
    }

    if (file) {
      const newUrl = await this.fileUploadService.uploadFile(file);
      if (existing.documentImage) {
        try {
          await this.fileUploadService.deleteFile(existing.documentImage);
        } catch {
          /* best-effort */
        }
      }
      patch.documentImage = newUrl;
      imagesChanged = true;
    }

    if (fileBack) {
      const newBackUrl = await this.fileUploadService.uploadFile(fileBack);
      if (existing.documentImageBack) {
        try {
          await this.fileUploadService.deleteFile(existing.documentImageBack);
        } catch {
          /* best-effort */
        }
      }
      patch.documentImageBack = newBackUrl;
      imagesChanged = true;
    }

    if (imagesChanged) {
      patch.status = UploadedDocumentStatus.PENDING;
      patch.reason = '';
    }

    const nextFront = (patch.documentImage as string | undefined) ?? existing.documentImage;
    const nextBack =
      patch.documentImageBack !== undefined
        ? (patch.documentImageBack as string | undefined)
        : existing.documentImageBack;

    if (requiredDoc?.requiresBothSides) {
      if (!nextFront || !nextBack) {
        throw new BadRequestException(
          'Both documentImage and documentImageBack are required for this document type',
        );
      }
    }

    const updated = await this.uploadedDocumentModel.findOneAndUpdate(
      { uploadedDocumentId: id, isDeleted: false },
      { $set: patch },
      { new: true },
    );
    if (!updated) {
      throw new NotFoundException('Uploaded document not found');
    }
    void this.refreshGlobalExpiryStats();
    return updated;
  }

  async getList(model: UploadedDocumentListDto) {
    let { pageNumber, pageSize } = model;
    pageNumber = Math.max(1, parseInt(pageNumber as any, 10) || 1);
    pageSize = Math.max(1, parseInt(pageSize as any, 10) || 10);
    const skip = (pageNumber - 1) * pageSize;

    const match = this.buildListMatchFilter(model);

    const [count, data] = await Promise.all([
      this.uploadedDocumentModel.countDocuments(match),
      this.uploadedDocumentModel.find(match).sort({ createdOn: -1 }).skip(skip).limit(pageSize),
    ]);

    const requiredDocumentIds = Array.from(
      new Set(
        data
          .map((doc) => doc.requiredDocumentId)
          .filter((id): id is string => Boolean(id)),
      ),
    );
    const requiredDocs = requiredDocumentIds.length
      ? await this.requiredDocumentModel
          .find({
            requiredDocumentId: { $in: requiredDocumentIds },
            isDeleted: false,
          })
          .select('requiredDocumentId documentName documentFor isMandatory requiresBothSides')
          .lean()
      : [];
    const requiredDocMap = new Map(
      requiredDocs.map((doc: any) => [doc.requiredDocumentId as string, doc] as const),
    );

    const driverIds = Array.from(
      new Set(
        data
          .filter((doc) => doc.ownerType === DocumentFor.DRIVER)
          .map((doc) => doc.ownerId),
      ),
    );
    const operatorIds = Array.from(
      new Set(
        data
          .filter((doc) => doc.ownerType === DocumentFor.OPERATOR)
          .map((doc) => doc.ownerId),
      ),
    );
    const ambulanceIds = Array.from(
      new Set(
        data
          .filter((doc) => doc.ownerType === DocumentFor.AMBULANCE)
          .map((doc) => doc.ownerId),
      ),
    );

    const [drivers, operators, ambulances] = await Promise.all([
      driverIds.length
        ? this.driverModel
            .find({ driverId: { $in: driverIds }, isDeleted: false })
            .select('driverId firstName lastName email phoneNumber operatorId status')
            .lean()
        : [],
      operatorIds.length
        ? this.operatorModel
            .find({ operatorId: { $in: operatorIds }, isDeleted: false })
            .select('operatorId firstName lastName email phoneNumber role status agency_name')
            .lean()
        : [],
      ambulanceIds.length
        ? this.ambulanceModel
            .find({ ambulanceId: { $in: ambulanceIds }, isDeleted: false })
            .select('ambulanceId operatorId registrationNumber type status city state phoneNumber')
            .lean()
        : [],
    ]);

    const driverMap = new Map(drivers.map((doc: any) => [doc.driverId as string, doc] as const));
    const operatorMap = new Map(
      operators.map((doc: any) => [doc.operatorId as string, doc] as const),
    );
    const ambulanceMap = new Map(
      ambulances.map((doc: any) => [doc.ambulanceId as string, doc] as const),
    );

    const enrichedData = await Promise.all(
      data.map(async (doc) => {
        const plain = doc.toObject();
        const requiredDocumentDetails = plain.requiredDocumentId
          ? requiredDocMap.get(plain.requiredDocumentId) ?? null
          : null;
        let ownerDetails: any = null;
        if (plain.ownerType === DocumentFor.DRIVER) {
          ownerDetails = driverMap.get(plain.ownerId) ?? null;
        } else if (plain.ownerType === DocumentFor.OPERATOR) {
          ownerDetails = operatorMap.get(plain.ownerId) ?? null;
        } else if (plain.ownerType === DocumentFor.AMBULANCE) {
          ownerDetails = ambulanceMap.get(plain.ownerId) ?? null;
        }
        const [documentImagePreSignedUrl, documentImageBackPreSignedUrl] = await Promise.all([
          this.safeGeneratePublicUrl(plain.documentImage),
          this.safeGeneratePublicUrl(plain.documentImageBack),
        ]);
        return {
          ...plain,
          documentImagePreSignedUrl,
          documentImageBackPreSignedUrl,
          requiredDocumentDetails,
          ownerDetails,
        };
      }),
    );

    return { count, data: enrichedData };
  }

  async getExpiryStats(model: UploadedDocumentExpiryStatsDto) {
    let { pageNumber, pageSize } = model;
    pageNumber = Math.max(1, parseInt(pageNumber as any, 10) || 1);
    pageSize = Math.max(1, parseInt(pageSize as any, 10) || 10);
    const skip = (pageNumber - 1) * pageSize;

    const match = this.buildListMatchFilter(model);
    const stats = await this.calculateExpiryStats(match);

    const [count, data] = await Promise.all([
      this.uploadedDocumentModel.countDocuments(match),
      this.uploadedDocumentModel.find(match).sort({ createdOn: -1 }).skip(skip).limit(pageSize),
    ]);

    return {
      ...stats,
      listing: {
        count,
        pageNumber,
        pageSize,
        data: data.map((doc) => {
          const plain = doc.toObject();
          return {
            ...plain,
            expiryBucket: this.getExpiryBucket(plain.expiryDate),
          };
        }),
      },
    };
  }

  async getOne(id: string) {
    const data = await this.uploadedDocumentModel.findOne({
      uploadedDocumentId: id,
      isDeleted: false,
    });
    if (!data) {
      throw new NotFoundException('Uploaded document not found');
    }
    return data;
  }

  private async getOwnerDocumentCompletion(ownerType: DocumentFor, ownerId: string) {
    const requiredDocs = await this.requiredDocumentModel
      .find({
        documentFor: ownerType,
        isDeleted: false,
        isMandatory: true,
      })
      .select('requiredDocumentId documentName requiresBothSides')
      .lean();

    if (requiredDocs.length === 0) {
      return {
        ownerType,
        ownerId,
        isCompletedDocument: true,
        requiredCount: 0,
        uploadedRequiredCount: 0,
        missingDocuments: [],
      };
    }

    const requiredIds = requiredDocs
      .map((doc: any) => doc.requiredDocumentId as string)
      .filter((id) => Boolean(id));

    const uploadedDocs = await this.uploadedDocumentModel
      .find({
        ownerType,
        ownerId,
        isDeleted: false,
        requiredDocumentId: { $in: requiredIds },
      })
      .select('requiredDocumentId documentImage documentImageBack')
      .lean();

    const uploadedMap = new Map(
      uploadedDocs
        .filter((doc: any) => Boolean(doc.requiredDocumentId))
        .map((doc: any) => [doc.requiredDocumentId as string, doc] as const),
    );

    const missingDocuments: string[] = [];
    let uploadedRequiredCount = 0;

    for (const requiredDoc of requiredDocs as any[]) {
      const requiredId = requiredDoc.requiredDocumentId as string;
      const uploaded = uploadedMap.get(requiredId);
      const hasFront = Boolean(uploaded?.documentImage);
      const hasBack = requiredDoc.requiresBothSides ? Boolean(uploaded?.documentImageBack) : true;
      if (hasFront && hasBack) {
        uploadedRequiredCount += 1;
      } else {
        missingDocuments.push(requiredDoc.documentName);
      }
    }

    return {
      ownerType,
      ownerId,
      isCompletedDocument: missingDocuments.length === 0,
      requiredCount: requiredDocs.length,
      uploadedRequiredCount,
      missingDocuments,
    };
  }

  async getDocumentCompletion(type: DocumentFor, id: string) {
    if (type === DocumentFor.DRIVER) {
      const exists = await this.driverModel.findOne({ driverId: id, isDeleted: false }).lean();
      if (!exists) {
        throw new NotFoundException('Driver not found');
      }
      const completion = await this.getOwnerDocumentCompletion(DocumentFor.DRIVER, id);
      return { type, id, ...completion };
    }

    if (type === DocumentFor.OPERATOR) {
      const exists = await this.operatorModel.findOne({ operatorId: id, isDeleted: false }).lean();
      if (!exists) {
        throw new NotFoundException('Operator not found');
      }
      const completion = await this.getOwnerDocumentCompletion(DocumentFor.OPERATOR, id);
      return { type, id, ...completion };
    }

    const exists = await this.ambulanceModel.findOne({ ambulanceId: id, isDeleted: false }).lean();
    if (!exists) {
      throw new NotFoundException('Ambulance not found');
    }
    const completion = await this.getOwnerDocumentCompletion(DocumentFor.AMBULANCE, id);
    return { type, id, ...completion };
  }
}
