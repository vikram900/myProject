import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { v4 as uuid } from 'uuid';
import { DocumentFor, RequiredDocument } from 'src/app/schema';
import { AddRequiredDocumentDto, RequiredDocumentListDto, UpdateRequiredDocumentDto } from './dto';

function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class RequiredDocumentService {
    constructor(
        @InjectModel(RequiredDocument.name) private readonly requiredDocumentModel: Model<RequiredDocument>,
    ) { }

    private async findDuplicateByNameAndFor(
        documentName: string,
        documentFor: DocumentFor,
        excludeRequiredDocumentId?: string,
    ) {
        const trimmed = documentName.trim();
        if (!trimmed) {
            return null;
        }
        const filter: Record<string, any> = {
            documentFor,
            isDeleted: false,
            documentName: new RegExp(`^${escapeRegex(trimmed)}$`, 'i'),
        };
        if (excludeRequiredDocumentId) {
            filter.requiredDocumentId = { $ne: excludeRequiredDocumentId };
        }
        return this.requiredDocumentModel.findOne(filter);
    }

    async create(model: AddRequiredDocumentDto) {
        const trimmedName = model.documentName.trim();
        if (!trimmedName) {
            throw new BadRequestException('documentName cannot be empty');
        }

        const existing = await this.findDuplicateByNameAndFor(trimmedName, model.documentFor);
        if (existing) {
            throw new BadRequestException(
                `A required document named "${existing.documentName}" already exists for ${model.documentFor}`,
            );
        }

        const payload = {
            requiredDocumentId: uuid(),
            documentName: trimmedName,
            isMandatory: model.isMandatory ?? false,
            requiresBothSides: model.requiresBothSides ?? false,
            documentFor: model.documentFor,
            isDeleted: false,
            createdOn: new Date(),
            modifiedOn: new Date(),
        };

        return this.requiredDocumentModel.create(payload);
    }

    async getList(model: RequiredDocumentListDto) {
        let { pageNumber, pageSize, documentFor, isMandatory } = model;
        pageNumber = Math.max(1, parseInt(pageNumber as any, 10) || 1);
        pageSize = Math.max(1, parseInt(pageSize as any, 10) || 10);
        const skip = (pageNumber - 1) * pageSize;

        const match: Record<string, any> = { isDeleted: false };
        if (documentFor) {
            match.documentFor = documentFor;
        }
        if (isMandatory !== undefined) {
            const mandatory = String(isMandatory).toLowerCase() === 'true';
            match.isMandatory = mandatory;
        }

        const [count, data] = await Promise.all([
            this.requiredDocumentModel.countDocuments(match),
            this.requiredDocumentModel.find(match).sort({ createdOn: -1 }).skip(skip).limit(pageSize),
        ]);

        return { count, data };
    }

    async getOne(id: string) {
        const data = await this.requiredDocumentModel.findOne({
            requiredDocumentId: id,
            isDeleted: false,
        });
        if (!data) {
            throw new NotFoundException('Required document not found');
        }
        return data;
    }

    async update(id: string, model: UpdateRequiredDocumentDto) {
        const current = await this.requiredDocumentModel.findOne({
            requiredDocumentId: id,
            isDeleted: false,
        });
        if (!current) {
            throw new NotFoundException('Required document not found');
        }

        const nextName =
            model.documentName !== undefined ? model.documentName.trim() : current.documentName;
        const nextFor = model.documentFor !== undefined ? model.documentFor : current.documentFor;

        if (model.documentName !== undefined && !nextName) {
            throw new BadRequestException('documentName cannot be empty');
        }

        if (model.documentName !== undefined || model.documentFor !== undefined) {
            const duplicate = await this.findDuplicateByNameAndFor(nextName, nextFor, id);
            if (duplicate) {
                throw new BadRequestException(
                    `A required document named "${duplicate.documentName}" already exists for ${nextFor}`,
                );
            }
        }

        const patch: Record<string, unknown> = { modifiedOn: new Date() };
        if (model.documentName !== undefined) patch.documentName = nextName;
        if (model.isMandatory !== undefined) patch.isMandatory = model.isMandatory;
        if (model.documentFor !== undefined) patch.documentFor = model.documentFor;
        if (model.requiresBothSides !== undefined) patch.requiresBothSides = model.requiresBothSides;

        const updated = await this.requiredDocumentModel.findOneAndUpdate(
            { requiredDocumentId: id, isDeleted: false },
            patch,
            { new: true },
        );
        if (!updated) {
            throw new NotFoundException('Required document not found');
        }
        return updated;
    }

    async remove(id: string) {
        const deleted = await this.requiredDocumentModel.findOneAndUpdate(
            { requiredDocumentId: id, isDeleted: false },
            { isDeleted: true, modifiedOn: new Date() },
            { new: true },
        );
        if (!deleted) {
            throw new NotFoundException('Required document not found');
        }
        return { message: 'Required document deleted successfully', data: deleted };
    }
}
