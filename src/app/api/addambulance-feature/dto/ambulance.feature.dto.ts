import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsMongoId } from "class-validator";

export class AddAmbulanceFeatureDto{

    @ApiProperty()
    ambulanceId:string
    @ApiProperty({
        required: true,
        type: [String],
        example: ["66b1f4f644f26f5f04df3ea1", "66b1f4f644f26f5f04df3ea2"],
        description: "Multiple feature IDs. One mapping document is created per feature ID."
    })
    @IsArray()
    @IsMongoId({ each: true })
    featureIds: string[]


}