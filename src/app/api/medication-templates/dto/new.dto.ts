import {
    IsString,
    IsNumber,
    IsOptional,
    IsArray,
    ValidateNested,
  } from 'class-validator';
  import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
  
  class SymptomDto {
    @IsString()
    id: string;
  
    @IsString()
    name: string;
  }
  
  class MedicationDto {
    @IsString()
    id: string;
  
    @IsString()
    name: string;
  
    @IsString()
    remarks: string;
  
    @IsString()
    time: string;
  }
  
  class TherapyDto {
    
    id: string;
  
    @IsString()
    name: string;
  
    @IsString()
    remarks: string;
  
    @IsString()
    time: string;
  }
  
  class DietDto {
    id: string;
  
    @IsString()
    name: string;
  
    @IsString()
    remarks: string;
  
    @IsString()
    time: string;
  }
  
  class RecommendedTestDto {
    id: number;
  
    @IsString()
    name: string;
  
    @IsString()
    remarks: string;
  
    @IsString()
    type: string;
  }

  export class VitalDto {
    @IsString()
    key: string;

    @IsString()
    value: string;

    @IsString()
    unit: string;
  }
  
  export class MedicalHistoryDto {
    @IsOptional()
    allergies?: string[];
  
    @IsOptional()
    current_medications?: string[];
  
    @IsOptional()
    chronic_conditions?: string[];
  
    @IsOptional()
    surgery_history?: string[];

    @IsOptional()
    family_history?: string[];
  }
  
  export class LifestyleDto {
    @IsOptional()
    smoking_status: string;
  
    @IsOptional()    
    alcohol_consumption: string;
  
    @IsOptional()
    exercise_frequency: string;
  
    @IsOptional()
    diet: string;

    @IsOptional()
    sleep_hours: number;
  }
  
  export class AddMedicationTemplateDto {
    @ApiProperty()
    @IsString()
    category_id: string;
  
    @ApiProperty()
    @IsString()
    category_name: string;

    @ApiProperty()
    @IsString()
    @IsOptional()
    parent_template: string;

    @ApiProperty()
    @IsString()
    description: string;
  
    @ApiProperty()
    @IsString()
    condition_id: string;
  
    @ApiProperty()
    @IsString()
    condition_name: string;
  
    @ApiProperty()
    @IsString()
    weight_unit: string;
  
    @ApiProperty({ required: false })
    @IsString()
    @IsOptional()
    temp_type: string;

    @ApiProperty({ required: false })
    @IsString()
    @IsOptional()
    user_id: string;
  
    @ApiProperty()
    @IsNumber()
    height: number;
  
    @ApiProperty()
    @IsString()
    height_unit: string;
  
    @ApiProperty()
    @IsNumber()
    min_age: number;
  
    @ApiProperty()
    @IsNumber()
    max_age: number;
  
    @ApiProperty()
    @IsNumber()
    min_weight: number;
  
    @ApiProperty()
    @IsNumber()
    max_weight: number;
  
    @ApiProperty()
    @IsString()
    gender: string;
  
    @ApiProperty()
    @IsNumber()
    duration_days: number;
  
    @ApiProperty()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SymptomDto)
    symptoms: SymptomDto[];
  
    @ApiProperty()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => MedicationDto)
    medications: MedicationDto[];
  
    @ApiProperty()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => TherapyDto)
    therapies: TherapyDto[];
  
    @ApiProperty()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => DietDto)
    diet: DietDto[];
  
    @ApiProperty()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => RecommendedTestDto)
    recommended_tests: RecommendedTestDto[];
    
    @ApiProperty({ type: [VitalDto], required: false })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => VitalDto)
    @IsOptional()
    vitals?: VitalDto[];
    
    @ApiProperty({ type: MedicalHistoryDto, required: false })
    @ValidateNested()
    @Type(() => MedicalHistoryDto)
    @IsOptional()
    medical_history?: MedicalHistoryDto;
    
    @ApiProperty({ type: LifestyleDto, required: false })
    @ValidateNested()
    @Type(() => LifestyleDto)
    @IsOptional()
    lifestyle?: LifestyleDto;
  
    @ApiProperty()
    @IsString()
    status: string;
  }
  
  export class MatchPatientTemplateDto {
    @ApiProperty()
    @IsString()
    @IsOptional()
    category_id: string;
  
    @ApiProperty()
    @IsString()
    @IsOptional()
    category_name: string;
  
    @ApiProperty()
    @IsString()
    @IsOptional()
    condition_id: string;
  
    @ApiProperty()
    @IsString()
    @IsOptional()
    condition_name: string;
  
    @ApiProperty()
    @IsString()
    @IsOptional()
    weight_unit: string;
  
    @ApiProperty()
    @IsNumber()
    @IsOptional()
    height: number;
  
    @ApiProperty()
    @IsString()
    @IsOptional()
    height_unit: string;
  
    @ApiProperty()
    @IsNumber()
    @IsOptional()
    age: number;
  
    
  
    @ApiProperty()
    @IsNumber()
    @IsOptional()
    weight: number;
  
  
    @ApiProperty()
    @IsString()
    @IsOptional()
    gender: string;
  
    @ApiProperty()
    @IsNumber()
    @IsOptional()
    duration_days: number;
  
    @ApiProperty()
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => SymptomDto)
    symptoms: SymptomDto[];
  
    @ApiProperty()
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => MedicationDto)
    medications: MedicationDto[];
  
    @ApiProperty()
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => TherapyDto)
    therapies: TherapyDto[];
  
    @ApiProperty()
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => DietDto)
    diet: DietDto[];
  
    @ApiProperty()
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => RecommendedTestDto)
    recommended_tests: RecommendedTestDto[];
    
    @ApiProperty({ type: [VitalDto], required: false })
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => VitalDto)
    vitals?: VitalDto[];
    
    @ApiProperty({ type: MedicalHistoryDto, required: false })
    @ValidateNested()
    @Type(() => MedicalHistoryDto)
    @IsOptional()
    medical_history?: MedicalHistoryDto;
    
    @ApiProperty({ type: LifestyleDto, required: false })
    @ValidateNested()
    @Type(() => LifestyleDto)
    @IsOptional()
    lifestyle?: LifestyleDto;
  
    @ApiProperty()
    @IsString()
    @IsOptional()
    status: string;
  }

  export class UpdateMedicationTemplateDto {
    @ApiProperty()
    @IsString()
    @IsOptional()
    category_id: string;
  
    @ApiProperty()
    @IsString()
    @IsOptional()
    category_name: string;
  
    @ApiProperty()
    @IsString()
    @IsOptional()
    condition_id: string;
  
    @ApiProperty()
    @IsString()
    @IsOptional()
    condition_name: string;
  
    @ApiProperty()
    @IsString()
    @IsOptional()
    weight_unit: string;
  
    @ApiProperty({ required: false })
    @IsString()
    @IsOptional()
    temp_type: string;

    @ApiProperty({ required: false })
    @IsString()
    @IsOptional()
    user_id: string;
  
    @ApiProperty()
    @IsNumber()
    @IsOptional()
    height: number;
  
    @ApiProperty()
    @IsString()
    @IsOptional()
    height_unit: string;
  
    @ApiProperty()
    @IsNumber()
    @IsOptional()
    min_age: number;
  
    @ApiProperty()
    @IsNumber()
    @IsOptional()
    max_age: number;
  
    @ApiProperty()
    @IsNumber()
    @IsOptional()
    min_weight: number;
  
    @ApiProperty()
    @IsNumber()
    @IsOptional()
    max_weight: number;
  
    @ApiProperty()
    @IsString()
    @IsOptional()
    gender: string;
  
    @ApiProperty()
    @IsNumber()
    @IsOptional()
    duration_days: number;
  
    @ApiProperty()
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => SymptomDto)
    symptoms: SymptomDto[];
  
    @ApiProperty()
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => MedicationDto)
    medications: MedicationDto[];
  
    @ApiProperty()
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => TherapyDto)
    therapies: TherapyDto[];
  
    @ApiProperty()
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => DietDto)
    diet: DietDto[];
  
    @ApiProperty()
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => RecommendedTestDto)
    recommended_tests: RecommendedTestDto[];
    
    @ApiProperty({ type: [VitalDto], required: false })
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => VitalDto)
    vitals?: VitalDto[];
    
    @ApiProperty({ type: MedicalHistoryDto, required: false })
    @ValidateNested()
    @Type(() => MedicalHistoryDto)
    @IsOptional()
    medical_history?: MedicalHistoryDto;
    
    @ApiProperty({ type: LifestyleDto, required: false })
    @ValidateNested()
    @Type(() => LifestyleDto)
    @IsOptional()
    lifestyle?: LifestyleDto;
  
    @ApiProperty()
    @IsString()
    @IsOptional()
    status: string;
  }