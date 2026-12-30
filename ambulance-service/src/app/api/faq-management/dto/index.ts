import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNotEmpty, IsNumber, IsOptional } from "class-validator";
import { Type } from "class-transformer";

// FAQ Category DTOs
export class CreateFaqCategory {
    @ApiProperty({ description: "Name of the FAQ category" })
    @IsString()
    @IsNotEmpty()
    category_name: string;

}

export class UpdateFaqCategory {
    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    category_name?: string;

}

export class FaqCategoryGetList {
    @ApiProperty({ description: "Number of items per page", example: 10, required: false })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    pageSize?: number;

    @ApiProperty({ description: "Page number (1-based)", example: 1, required: false })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    pageNumber?: number;

    // @ApiProperty({ required: false })
    // @IsOptional()
    // @IsString()
    // reference_id?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    category_name?: string;
}

// FAQ DTOs
export class CreateFaq {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    categoryId: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    question: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    answer: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    reference_id?: string;
}

export class UpdateFaq {
    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    categoryId?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    question?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    answer?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    reference_id?: string;
}

export class FaqGetList {
    @ApiProperty({ description: "Number of items per page", example: 10, required: false })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    pageSize?: number;

    @ApiProperty({ description: "Page number (1-based)", example: 1, required: false })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    pageNumber?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    categoryId?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    question?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    reference_id?: string;
}

export class FaqByCategoryAndReference {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    reference_id: string;

    @ApiProperty({ required: false, description: "Number of items per page", example: 10 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    pageSize?: number;

    @ApiProperty({ required: false, description: "Page number (1-based)", example: 1 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    pageNumber?: number;
}
