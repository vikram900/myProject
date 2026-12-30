import { Injectable } from '@nestjs/common';
import { S3Client, PutObjectCommand ,DeleteObjectCommand, GetObjectCommand} from '@aws-sdk/client-s3';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class FileUploadService {
    private s3: S3Client;
    private bucketUrl: string;
    private bucketName: string;
    private region: string;

    
    constructor(private readonly configService: ConfigService) {
        const awsRegion = this.configService.get<string>('AWS_REGION');
        const awsAccessKeyId = this.configService.get<string>('AWS_ACCESS_KEY_ID');
        const awsSecretAccessKey = this.configService.get<string>('AWS_SECRET_ACCESS_KEY');
        // Backward compatible:
        // - AWS_S3_BUCKET: uploads bucket name (new)
        // - AWS_BUCKET_NAME: legacy/static bucket name (fallback)
        const awsUploadsBucketName = this.configService.get<string>('AWS_S3_BUCKET');
        const awsBucketName = this.configService.get<string>('AWS_BUCKET_NAME');
        // Public base URL for serving assets (optional)
        const awsS3BucketUrl = this.configService.get<string>('AWS_S3_BUCKET_URL');
        const awsStaticUrl = this.configService.get<string>('AWS_STATIC_URL');

        const resolvedBucketName = awsUploadsBucketName || awsBucketName;
        const resolvedBucketUrl = (awsS3BucketUrl || awsStaticUrl || '').replace(/\/+$/, '');

        // Debug: print loaded AWS config (masked). Helps verify .env values at runtime.
        // Do NOT log full secrets.
        const maskedAccessKeyId = awsAccessKeyId
            ? `${awsAccessKeyId.slice(0, 4)}...${awsAccessKeyId.slice(-4)}`
            : '(missing)';
        const hasSecret = Boolean(awsSecretAccessKey && awsSecretAccessKey.trim().length > 0);
        // eslint-disable-next-line no-console
        console.log('[FileUploadService] AWS config', {
            AWS_REGION: awsRegion ?? '(missing)',
            AWS_S3_BUCKET: awsUploadsBucketName ?? '(missing)',
            AWS_BUCKET_NAME: awsBucketName ?? '(missing)',
            AWS_S3_BUCKET_URL: awsS3BucketUrl ?? '(missing)',
            AWS_STATIC_URL: awsStaticUrl ?? '(missing)',
            resolvedBucketName: resolvedBucketName ?? '(missing)',
            resolvedBucketUrl: resolvedBucketUrl || '(empty)',
            AWS_ACCESS_KEY_ID: maskedAccessKeyId,
            AWS_SECRET_ACCESS_KEY: hasSecret ? '(set)' : '(missing)',
        });

        // Validate required AWS environment variables
        if (!awsRegion || !resolvedBucketName) {
            throw new Error(
                'Missing required AWS environment variables. Please check: AWS_REGION and (AWS_S3_BUCKET or AWS_BUCKET_NAME)'
            );
        }

        this.region = awsRegion;
        this.s3 = new S3Client({
            region: awsRegion,
            credentials: awsAccessKeyId && awsSecretAccessKey ? {
                accessKeyId: awsAccessKeyId,
                secretAccessKey: awsSecretAccessKey,
            } : undefined,
        });

        this.bucketName = resolvedBucketName;
        this.bucketUrl = resolvedBucketUrl;
    }

    async uploadFile(file: Express.Multer.File): Promise<string> {
        if (!file || !file.buffer) { 
            throw new Error('No file buffer provided for upload.');
        }

        const fileExtension = extname(file.originalname);
        const uniqueFileName = `${uuidv4()}${fileExtension}`;

        const params:any = {
            Bucket: this.bucketName,
            Key: `uploads/${uniqueFileName}`,
            Body: file.buffer,
            ContentType: file.mimetype,
            // ACL: 'public-read',
        };

        try {
            await this.s3.send(new PutObjectCommand(params)); 
            return `${params.Key}`;
        } catch (error) {
            throw new Error(`File upload failed: ${error.message}`);
        }
    }

    async uploadWithFixedKey(file: Express.Multer.File, slug: string): Promise<string> {
        if (!file || !file.buffer) {
          throw new Error('No file buffer provided for upload.');
        }
      
        const fileExtension = extname(file.originalname) || '.png';
        const key = `images/roles/${slug}${fileExtension}`;
      
        const params: any = {
          Bucket: this.bucketName,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
          ACL: 'public-read',
        };
      
        try {
          await this.s3.send(new PutObjectCommand(params));
      
          // 👇 Return the public URL to store in DB
          if (this.bucketUrl) {
            return `${this.bucketUrl}/${key}`;
          }
          return `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${key}`;
        } catch (error) {
          throw new Error(`Fixed path upload failed: ${error.message}`);
        }
      }
      

async deleteFile(fileUrl: string): Promise<void> {
    try {
        let fileKey: string | undefined;

        if (fileUrl.includes('.amazonaws.com/')) {
          // Standard S3 URL
          fileKey = fileUrl.split('.amazonaws.com/')[1];
        } else if (this.bucketUrl && fileUrl.startsWith(this.bucketUrl)) {
          // Custom / local bucket URL
          fileKey = fileUrl.substring(this.bucketUrl.length).replace(/^\/+/, '');
        } else if (fileUrl && !fileUrl.startsWith('http')) {
          // Already a key like "uploads/xxx.jpg"
          fileKey = fileUrl.replace(/^\/+/, '');
        }

        if (!fileKey) {
            throw new Error('Invalid file URL');
        }

        const params = {
            Bucket: this.bucketName,
            Key: fileKey,
        };

        await this.s3.send(new DeleteObjectCommand(params));
    } catch (error) {
        throw new Error(`File deletion failed: ${error.message}`);
    }
}

async generatePreSignedUrl(fileName: string, fileType: string) {
    const fileExtension = extname(fileName) || '.jpg';
    const uniqueFileName = `${uuidv4()}${fileExtension}`;
    const key = `uploads/${uniqueFileName}`;

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      ContentType: fileType,
    });

    const uploadUrl = await getSignedUrl(this.s3, command, { expiresIn: 60 * 5 }); // 5min valid
    const fileUrl = this.bucketUrl
      ? `${this.bucketUrl}/${key}`
      : `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${key}`;

    return { uploadUrl, fileUrl };
  }

  async generateGetPreSignedUrl(fileUrl: string): Promise<string> {
    try {
      let fileKey: string | undefined;

      if (fileUrl.includes('.amazonaws.com/')) {
        fileKey = fileUrl.split('.amazonaws.com/')[1];
      } else if (this.bucketUrl && fileUrl.startsWith(this.bucketUrl)) {
        fileKey = fileUrl.substring(this.bucketUrl.length).replace(/^\/+/, '');
      } else if (fileUrl && !fileUrl.startsWith('http')) {
        // Already a key like "uploads/xxx.jpg"
        fileKey = fileUrl.replace(/^\/+/, '');
      }

      if (!fileKey) throw new Error('Invalid S3 file URL');

      // Option 1: Use CloudFront URL if available (shorter URLs)
      const cloudfrontDomain = this.configService.get<string>('CLOUDFRONT_DOMAIN');
      if (cloudfrontDomain) {
        return `https://${cloudfrontDomain}/${fileKey}`;
      }

      // Option 2: Generate shorter pre-signed URL with reduced expiration
      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: fileKey,
      });

      // Reduce expiration time to 5 minutes for shorter URLs
      const preSignedUrl = await getSignedUrl(this.s3, command, { expiresIn: 300 }); // 5 minutes

      return preSignedUrl;
    } catch (error) {
      throw new Error(`Failed to generate pre-signed GET URL: ${error.message}`);
    }
  }

  // Alternative method: Return original URL if bucket is public
  async generatePublicUrl(fileUrl: string): Promise<string> {
    try {
      // If your S3 bucket is configured for public read access,
      // you can return the original URL without pre-signing
      const isPublicBucket = this.configService.get<string>('S3_PUBLIC_BUCKET') === 'true';
      
      if (isPublicBucket) {
        return fileUrl; // Return original URL as-is
      }
      
      // Fallback to pre-signed URL for private buckets
      return await this.generateGetPreSignedUrl(fileUrl);
    } catch (error) {
      throw new Error(`Failed to generate public URL: ${error.message}`);
    }
  }
  

}
