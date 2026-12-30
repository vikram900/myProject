import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNumber, IsArray, IsOptional, ValidateNested, IsObject, Min, Max, IsEnum } from 'class-validator';
import { Type, Transform } from 'class-transformer';

enum Gender {
  Male = 'Male',
  Female = 'Female',
  Other = 'Other',
}
enum RECOMMENDED {
  YES = 'YES',
  NO = 'NO',
}
export class AddTemplateCategory{

@ApiProperty()
name:string;
@ApiProperty()
description:string;

}

export class PriceTypePaginationDto{

    @ApiProperty({ required: false })
    pageNumber: number;
  
    @ApiProperty({ required: false })
    pageSize: number;
  
    @ApiProperty({ required: false })
    search: string;

    @ApiProperty({ required: false, type: [String], description: 'Filter by symptom IDs (multiple allowed)' })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    @Transform(({ value }) => (Array.isArray(value) ? value : value ? (typeof value === 'string' ? value.split(',').map((s: string) => s.trim()) : [value]) : undefined))
    symptoms_id?: string[];
    
    }

export class UpdateTemplateCategoryDto{

    @ApiProperty()
    name:string;
    @ApiProperty()
    description:string;
    
    }

export class TestDto {


  @ApiProperty()
  @IsString()
  name: string;
}

export class InstructionsDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  warnings: string[];

  @ApiProperty({ type: [String] })
  @IsArray()
  diet: string[];
}

export class MonitoringDto {
  @ApiProperty({ type: [TestDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TestDto)
  tests: TestDto[];

  @ApiProperty({ type: [String] })
  @IsArray()
  checklist: string[];
}



export class SymptomDto {
  @ApiProperty()
  // @IsNumber()
  id: string;

  @ApiProperty()
  @IsString()
  name: string;
}

export class ScheduleDto {
  @ApiProperty()
  @IsString()
  day: string;

  @ApiProperty()
  @IsString()
  time: string;

  @ApiProperty()
  @IsString()
  note: string;
}

export class MedicationDto {
  @ApiProperty()
  @IsNumber()
  medicine_id: number;

  @ApiProperty()
  @IsString()
  medicine_name: string;

  @ApiProperty()
  @IsString()
  purpose: string;

  @ApiProperty({ type: [ScheduleDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ScheduleDto)
  schedule: ScheduleDto[];
}


// export class VitalDto {
//   @ApiProperty()
//   @IsString()
//   key: string;

//   @ApiProperty()
//   @IsString()
//   value: string;

//   @ApiProperty()
//   @IsString()
//   unit: string;
// }

// export class MedicalHistoryDto {
//   @ApiProperty({ type: [String] })
//   @IsOptional()
//   allergies?: string[];

//   @ApiProperty({ type: [String] })
//   @IsOptional()
//   current_medications?: string[];

//   @ApiProperty({ type: [String] })
//   @IsOptional()
//   chronic_conditions?: string[];

//   @ApiProperty({ type: [String] })
//   @IsOptional()
//   surgery_history?: string[];

//   @ApiProperty({ type: [String] })
//   @IsOptional()
//   family_history?: string[];
// }

// export class LifestyleDto {
//   @ApiProperty()
//   @IsString()
//   smoking_status: string;

//   @ApiProperty()
//   @IsString()
//   alcohol_consumption: string;

//   @ApiProperty()
//   @IsString()
//   exercise_frequency: string;

//   @ApiProperty()
//   @IsString()
//   diet: string;

//   @ApiProperty()
//   @IsNumber()
//   sleep_hours: number;
// }


// export class AddMedicationTemplateDto {
//   @ApiProperty()
//   @IsString()
//   id: string;

//   @ApiProperty()
//   @IsString()
//   category: string;

//   @ApiProperty()
//   @IsString()
//   condition_id: string;

//   @ApiProperty()
//   @IsString()
//   condition_name: string;

//   @ApiProperty()
//   weight_unit: string;

//   @ApiProperty()
//   doctor_id: string;

//   @ApiProperty()
//   height: number;

//   @ApiProperty()
//   height_unit: string;

//   @ApiProperty({example: 38, description: 'Minimum allowed age (e.g. 38)'})
//   @Min(38)
//   @Max(78)
//   min_age: number;

//   @ApiProperty({example: 78, description: 'Maximun allowed age (e.g. 78)'})
//   @Min(38)
//   @Max(78)
//   max_age: number;

//   @ApiProperty({example: 26, description: 'Minimum allowed weight (e.g. 26)'})
//   @Min(26)
//   @Max(78)
//   min_weight: number;

//   @ApiProperty({example: 78, description: 'Minimum allowed weight (e.g. 78)'})
//   @Min(26)
//   @Max(78)
//   max_weight: number;


//   @ApiProperty()
//   @IsString()
//   gender: string;

//   @ApiProperty()
//   @IsNumber()
//   duration_days: number;

//   @ApiProperty({ type: [Object] })
//   @IsArray()
//   @ValidateNested({ each: true })
//   @Type(() => SymptomDto)
//   symptoms: SymptomDto[];

//   @ApiProperty({ type: [Object] })
//   @IsArray()
//   @ValidateNested({ each: true })
//   @Type(() => MedicationDto)
//   medications: MedicationDto[];

//   @ApiProperty({ type: [Object], required: false })
//   @IsArray()
//   @ValidateNested({ each: true })
//   @Type(() => TestDto)
//   @IsOptional()
//   recommended_tests?: TestDto[];

//   @ApiProperty({ type: [Object], required: false })
//   @IsArray()
//   @IsOptional()
//   therapies?: any[];

//   @ApiProperty({ required: false, type: () => InstructionsDto })
//   @IsOptional()
//   @ValidateNested()
//   @Type(() => InstructionsDto)
//   instructions?: InstructionsDto;

//   @ApiProperty({ required: false, type: () => MonitoringDto })
//   @IsOptional()
//   @ValidateNested()
//   @Type(() => MonitoringDto)
//   monitoring?: MonitoringDto;

//  @ApiProperty({ type: [VitalDto], required: false })
// @IsArray()
// @ValidateNested({ each: true })
// @Type(() => VitalDto)
// @IsOptional()
// vitals?: VitalDto[];

// @ApiProperty({ type: MedicalHistoryDto, required: false })
// @ValidateNested()
// @Type(() => MedicalHistoryDto)
// @IsOptional()
// medical_history?: MedicalHistoryDto;

// @ApiProperty({ type: LifestyleDto, required: false })
// @ValidateNested()
// @Type(() => LifestyleDto)
// @IsOptional()
// lifestyle?: LifestyleDto;

//   @ApiProperty()
//   @IsString()
//   status: string;
// }



export class BySymptomsDto {
  @ApiProperty({ type: [String], description: 'List of symptom names to match' })
  @IsArray()
  @IsString({ each: true })
  symptoms: string[];
}



export class MedicationTemplateHistoryDto {
  @ApiProperty()
  @IsString()
  consultation_id: string;

  @ApiProperty()
  @IsString()
  template_id: string;

  @ApiProperty({enum:RECOMMENDED})
  @IsEnum(RECOMMENDED)
  recommended: RECOMMENDED;

  @ApiProperty()
  @IsOptional()
  rating:number
}