import { Injectable } from '@nestjs/common';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import { v4 as uuid } from 'uuid';

@Injectable()
export class LocalFileUploadService {
  async uploadFile(file: Express.Multer.File): Promise<string> {
    try {
      // Create uploads directory if it doesn't exist
      const uploadsDir = join(process.cwd(), 'uploads', 'social-apps');
      if (!existsSync(uploadsDir)) {
        mkdirSync(uploadsDir, { recursive: true });
      }

      // Generate unique filename
      const fileExtension = file.originalname.split('.').pop();
      const uniqueFileName = `${uuid()}.${fileExtension}`;
      const filePath = join(uploadsDir, uniqueFileName);

      // Write file to disk
      writeFileSync(filePath, file.buffer);

      // Return URL that matches the static file serving configuration
      return `http://localhost:3000/uploads/social-apps/${uniqueFileName}`;
    } catch (error) {
      throw new Error(`File upload failed: ${error.message}`);
    }
  }
}
