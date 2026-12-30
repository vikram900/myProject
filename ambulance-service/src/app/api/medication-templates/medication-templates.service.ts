import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, PipelineStage, Types } from 'mongoose';
import { AddTemplateCategory, UpdateTemplateCategoryDto, PriceTypePaginationDto, AddMedicationTemplateDto,MatchPatientTemplateDto, MedicationTemplateHistoryDto, UpdateMedicationTemplateDto } from './dto';
import { SOMETHING_WENT_WRONG, ALREADY_EXISTS, NOT_FOUND, ADDED, UPDATED, DELETED } from '../../../../libs/common/src/constants/messages';
import { MedicationTemplate,MedicationTemplateHistory,MedicationTemplateRequest,TemplateCategory,MedicationTemplateMapping} from 'src/app/schema';
import { MedicationTemplate as MedicationTemplateClass } from 'src/app/schema';
import { v4 as uuid } from 'uuid';

@Injectable()
export class MedicationTemplatesService {
    constructor(
        @InjectModel(TemplateCategory.name) private readonly templateCategoryModel: Model<TemplateCategory>,
        @InjectModel(MedicationTemplateClass.name) private readonly medicationTemplateModel: Model<MedicationTemplate>,
        @InjectModel(MedicationTemplateRequest.name) private readonly MedicationTemplateRequestModel: Model<MedicationTemplateRequest>,
        @InjectModel(MedicationTemplateHistory.name) private readonly MedicationTemplateHistoryModel: Model<MedicationTemplateHistory>,
        @InjectModel(MedicationTemplateMapping.name) private readonly medicationTemplateMappingModel: Model<MedicationTemplateMapping>
    ) { }

    async createCategory(dto: AddTemplateCategory) {
        try {
            const { name, description } = dto
            const exists = await this.templateCategoryModel.findOne({ name: name, isDeleted: false });
            let slug = name.replace(/ /g, '_').toLocaleLowerCase();
            const payload = {
                id: new Types.ObjectId().toString(),
                name,
                description,
                slug,
                isDeleted: false,
                createdOn: new Date(),
                modifiedOn: new Date()
            }
            if (exists) return { success: false, message: ALREADY_EXISTS };
            const created = await this.templateCategoryModel.create(payload);
            return { success: true, message: ADDED, data: created };
        } catch (e) {
            return { success: false, message: SOMETHING_WENT_WRONG };
        }
    }

    async listCategories(query: PriceTypePaginationDto) {
        try {
            let { pageNumber = 1, pageSize = 10, search = '' } = query;
            pageNumber = Math.max(1, Number(pageNumber));
            pageSize = Math.max(1, Number(pageSize));
            const skip = (pageNumber - 1) * pageSize;
            const $match: any = { isDeleted: false };
            if (search) {
                $match['$or'] = [
                    { name: { $regex: search, $options: 'i' } },
                    { description: { $regex: search, $options: 'i' } },
                ];
            }
            const pipeline: PipelineStage[] = [
                { $match },
                { $sort: { createdOn: -1 } },
                {
                    $facet: {
                        total: [{ $count: 'count' }],
                        data: [
                            { $skip: skip },
                            { $limit: pageSize },
                            { $project: { isDeleted: 0 } },
                        ],
                    },
                },
                { $unwind: { path: '$total', preserveNullAndEmptyArrays: true } },
            ];
            const [result] = await this.templateCategoryModel.aggregate(pipeline);
            return {
                data: result?.data || [],
                count: result?.total?.count || 0,
                pageNumber,
                pageSize,
            };
        } catch (e) {
            return { success: false, message: SOMETHING_WENT_WRONG };
        }
    }

    async updateCategory(id:string,dto: UpdateTemplateCategoryDto) {
        try {
            const updated = await this.templateCategoryModel.findOneAndUpdate(
                { id: id, isDeleted: false },
                { ...dto, modifiedOn: new Date() },
                { new: true }
            );
            if (!updated) return { success: false, message: NOT_FOUND };
            return { success: true, message: UPDATED, data: updated };
        } catch (e) {
            return { success: false, message: SOMETHING_WENT_WRONG };
        }
    }

    async deleteCategory(id: string) {
        try {
            const deleted = await this.templateCategoryModel.findOneAndUpdate(
                { id: id, isDeleted: false },
                { isDeleted: true, modifiedOn: new Date() },
                { new: true }
            );
            if (!deleted) return { success: false, message: NOT_FOUND };
            return { success: true, message: DELETED };
        } catch (e) {
            return { success: false, message: SOMETHING_WENT_WRONG };
        }
    }

    async createMedicationTemplate(dto: AddMedicationTemplateDto) {
        try {
            // const exists = await this.medicationTemplateModel.findOne({ id: dto.id, isDeleted: false });
            // if (exists) return { success: false, message: ALREADY_EXISTS };
            if(dto.parent_template){

                
              const parentTemplate = await this.medicationTemplateModel.findOne({ id: dto.parent_template, isDeleted: false });
              if(!parentTemplate) return { success: false, message: NOT_FOUND };
             

              const payload = {

                ...dto,
                id:uuid(),
                isDeleted: false,
                createdOn: new Date(),
                modifiedOn: new Date(),
            };
            const created = await this.medicationTemplateModel.create(payload);
            const parentTemplateData = {
                id: uuid(),
                parentTemplateId: parentTemplate.id,
                templateId: created.id,
                isDeleted: false,
                createdOn: new Date(),
                modifiedOn: new Date(),
              }
              const data = await this.medicationTemplateMappingModel.create(parentTemplateData);

            return { success: true, message: ADDED, data: created };

            }else{
                const payload = {

                    ...dto,
                    id:uuid(),
                    isDeleted: false,
                    createdOn: new Date(),
                    modifiedOn: new Date(),
                };
                const created = await this.medicationTemplateModel.create(payload);
                return { success: true, message: ADDED, data: created };
            }
          
        } catch (e) {
            return { success: false, message: SOMETHING_WENT_WRONG, error: e?.message };
        }
    }

      

    async deleteMedicationTemplate(id: string) {
        try {
            const deleted = await this.medicationTemplateModel.findOneAndUpdate(
                { id: id, isDeleted: false },
                { isDeleted: true, modifiedOn: new Date() },
                { new: true }
            );
            if (!deleted) return { success: false, message: NOT_FOUND };
            return { success: true, message: DELETED };
        } catch (e) {
            return { success: false, message: SOMETHING_WENT_WRONG };
        }
    }

    
    async MedicationTemplateById(id: string) {
        try {
          const template = await this.medicationTemplateModel.findOne({ id, isDeleted: false }).lean();
          if (!template) {
            return { success: false, message: 'Template not found' };
          }
          return { success: true, data: template };
        } catch (e) {
          return { success: false, message: 'Something went wrong', error: e?.message };
        }
      }
      
      async updateMedicationTemp(id: string, dto: UpdateMedicationTemplateDto) {
        try {
          const template = await this.medicationTemplateModel.findOne({ id:id, isDeleted: false });
      
          if (!template) {
            throw new NotFoundException('Template not found');
          }
      
          // Destructure all updatable fields
          const {
            category_id,
            category_name,
            condition_id,
            condition_name,
            temp_type,
            user_id,
            min_age,
            max_age,
            min_weight,
            max_weight,
            weight_unit,
            height,
            height_unit,
            gender,
            duration_days,
            symptoms,
            medications,
            therapies,
            diet,
            recommended_tests,
            vitals,
            medical_history,
            lifestyle,
            status,
          } = dto;
      
          // Apply only if provided (optional chaining style)
          if (category_id) template.category_id = category_id;
          if (category_name) template.category_name = category_name;
          if (condition_id) template.condition_id = condition_id;
          if (condition_name) template.condition_name = condition_name;
          if (temp_type !== undefined) template.temp_type = temp_type;
          if (user_id !== undefined) template.user_id = user_id;
          if (min_age !== undefined) template.min_age = min_age;
          if (max_age !== undefined) template.max_age = max_age;
          if (min_weight !== undefined) template.min_weight = min_weight;
          if (max_weight !== undefined) template.max_weight = max_weight;
          if (weight_unit) template.weight_unit = weight_unit;
          if (height !== undefined) template.height = height;
          if (height_unit) template.height_unit = height_unit;
          if (gender) template.gender = gender;
          if (duration_days !== undefined) template.duration_days = duration_days;
          if (status) template.status = status;
      
          if (symptoms) template.symptoms = symptoms;
          if (medications) template.medications = medications;
          if (therapies) template.therapies = therapies;
          if (diet) template.diet = diet;
          if (recommended_tests) template.recommended_tests = recommended_tests;
          if (vitals) template.vitals = vitals;
        //   if (medical_history) template.medical_history = medical_history;
          if (lifestyle) template.lifestyle = lifestyle;
      
          template.modifiedOn = new Date();
      
          await template.save();
      
          return { success: true, message: 'Template updated successfully', data: template };
        } catch (error) {
          console.error('Update Medication Template Error:', error);
          return { success: false, message: 'Something went wrong', error: error.message };
        }
      }
      


    async listMedicationTemplates(query: PriceTypePaginationDto) {
        try {
            let { pageNumber = 1, pageSize = 10, search = '', symptoms_id } = query;
            pageNumber = Math.max(1, Number(pageNumber));
            pageSize = Math.max(1, Number(pageSize));
            const skip = (pageNumber - 1) * pageSize;
            const $match: any = { isDeleted: false };
            if (search) {
                $match['$or'] = [
                    { condition_name: { $regex: search, $options: 'i' } },
                    { category: { $regex: search, $options: 'i' } },
                    { status: { $regex: search, $options: 'i' } },
                ];
            }
            if (symptoms_id && Array.isArray(symptoms_id) && symptoms_id.length > 0) {
                $match['symptoms.id'] = { $in: symptoms_id };
            }
            const pipeline: PipelineStage[] = [
                { $match },
                { $sort: { createdOn: -1 } },
                {
                    $facet: {
                        total: [{ $count: 'count' }],
                        data: [
                            { $skip: skip },
                            { $limit: pageSize },
                            { $project: { isDeleted: 0 } },
                        ],
                    },
                },
                { $unwind: { path: '$total', preserveNullAndEmptyArrays: true } },
            ];
            const [result] = await this.medicationTemplateModel.aggregate(pipeline);
            return {
                data: result?.data || [],
                count: result?.total?.count || 0,
                pageNumber,
                pageSize,
            };
        } catch (e) {
            return { success: false, message: SOMETHING_WENT_WRONG };
        }
    }

    // async findBySymptoms(symptomNames: string[]) {
    //     try {
    //         if (!Array.isArray(symptomNames) || symptomNames.length === 0) {
    //             return { success: false, message: 'No symptom names provided', data: [] };
    //         }
    //         const $match = {
    //             isDeleted: false,
    //             'symptoms.name': { $in: symptomNames.map(name => new RegExp(name, 'i')) },
    //         };
    //         const results = await this.medicationTemplateModel.find($match).lean();
    //         return { success: true, data: results };
    //     } catch (e) {
    //         return { success: false, message: SOMETHING_WENT_WRONG };
    //     }
    // }
    async matchTemplates(patient: MatchPatientTemplateDto) {
        const { weight_unit, height, height_unit, condition_id, age, weight, gender, symptoms, vitals, lifestyle } = patient;
      
        const templates = await this.medicationTemplateModel.find({
          isDeleted: false,
          status: 'active',
        }).lean();
      
        const patientSymptomNames = symptoms.map(s => s.name.toLowerCase());
        const patientVitalKeys = vitals.map(v => v.key.toLowerCase());
      
        // ✅ Save request ONCE per consultation
        await this.MedicationTemplateRequestModel.create({
          consultation_id: condition_id,
          age,
          weight,
          weight_unit,
          height,
          height_unit,
          gender,
          vitals,
          symptoms,
          lifestyle,
          createdOn: new Date(),
          modifiedOn: new Date()
        });
      
        // 🔁 Now score each template
        const results = templates.map(template => {
          // 1. Age / Weight / Gender match (40%)
          const ageMatch = age >= template.min_age && age <= template.max_age;
          const weightMatch = weight >= template.min_weight && weight <= template.max_weight;
          const genderMatch = gender.toLowerCase() === template.gender.toLowerCase();
          const baseScore = ((+ageMatch + +weightMatch + +genderMatch) / 3) * 40;
      
          // 2. Symptom match (40%)
          const templateSymptomNames = (template.symptoms || []).map(s => s.name.toLowerCase());
          const matchedSymptoms = patientSymptomNames.filter(name => templateSymptomNames.includes(name));
          const symptomScore = (matchedSymptoms.length / templateSymptomNames.length) * 40 || 0;
      
          // 3. Vital match (10%)
          const templateVitals = (template.vitals || []).map(v => v.key.toLowerCase());
          const matchedVitals = patientVitalKeys.filter(k => templateVitals.includes(k));
          const vitalScore = (matchedVitals.length / templateVitals.length) * 10 || 0;
      
          // 4. Lifestyle match (10%)
          const lifestyleKeys = ['smoking_status', 'alcohol_consumption', 'exercise_frequency', 'diet'];
          const matchedLifestyleCount = lifestyleKeys.filter(k => template.lifestyle?.[k] === lifestyle?.[k]).length;
          const lifestyleScore = (matchedLifestyleCount / lifestyleKeys.length) * 10;
      
          const totalProbability = Math.round(baseScore + symptomScore + vitalScore + lifestyleScore);
      
          return {
            id: template.id,
            condition_name: template.condition_name,
            probability: totalProbability,
            matchedSymptomsCount: matchedSymptoms.length // 👈 extra field
          };

        });
      
        // ✅ Filter: Only keep templates with at least 3 symptom matches
        const filteredResults = results
          .filter(r => r.matchedSymptomsCount >= 3)
          .sort((a, b) => b.probability - a.probability);
      
        return filteredResults;
      }
      

      async addMedicationHistory (dto: MedicationTemplateHistoryDto) {
        try {
            
            const payload = {
                ...dto,
                isDeleted: false,
                createdOn: new Date(),
                modifiedOn: new Date(),
            };
            const created = await this.MedicationTemplateHistoryModel.create(payload);
            return { success: true, message: ADDED, data: created };
        } catch (e) {
            return { success: false, message: SOMETHING_WENT_WRONG, error: e?.message };
        }
    }


    async getMedicationHistory(filter: {
        template_id?: string;
      }) {
        try {
          const query: any = { isDeleted: false };
      
          if (filter.template_id) query.template_id = filter.template_id;
      
          const results = await this.MedicationTemplateHistoryModel.find(query).lean();
      
          return {
            success: true,
            message: 'Template history fetched successfully',
            data: results,
          };
        } catch (e) {
          return {
            success: false,
            message: 'Something went wrong',
            error: e?.message,
          };
        }
      }
      

      
      
            
      


}
