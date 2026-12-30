import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TestSuggestionService } from './test-suggestion.service';
import { TestSuggestionController } from './test-suggestion.controller';
import { TestSuggestion,TestSuggestionSchema } from 'src/app/schema';

@Module({
  imports:[
    MongooseModule.forFeature([{name:TestSuggestion.name,schema:TestSuggestionSchema}])
],
  providers: [TestSuggestionService],
  controllers: [TestSuggestionController]
})
export class TestSuggestionModule {}
