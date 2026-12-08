import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import {
  CitizenProfile,
  CitizenProfileSchema,
} from './schemas/citizen-profile.schema';
import {
  FamilyMember,
  FamilyMemberSchema,
} from './schemas/family-member.schema';
import {
  CitizenDocument,
  CitizenDocumentSchema,
} from './schemas/citizen-document.schema';
import { Hospital, HospitalSchema } from '@/modules/hospitals/schemas/hospital.schema';
import { User, UserSchema } from '@/modules/auth/schemas/user.schema';
import { ConsentLog, ConsentLogSchema } from '@/modules/auth/schemas/consent-log.schema';
import { CitizensService } from './citizens.service';
import { CitizensController } from './citizens.controller';
import { DOCUMENT_STORAGE_PORT } from '@/infrastructure/integrations/ports/document-storage.port';
import { LocalDocumentStorageAdapter } from '@/infrastructure/storage/local-document-storage.adapter';
import { GridFsDocumentStorageAdapter } from '@/infrastructure/storage/gridfs-document-storage.adapter';
import { S3DocumentStorageAdapter } from '@/infrastructure/storage/s3-document-storage.adapter';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CitizenProfile.name, schema: CitizenProfileSchema },
      { name: FamilyMember.name, schema: FamilyMemberSchema },
      { name: CitizenDocument.name, schema: CitizenDocumentSchema },
      { name: Hospital.name, schema: HospitalSchema },
      { name: User.name, schema: UserSchema },
      { name: ConsentLog.name, schema: ConsentLogSchema },
    ]),
  ],
  controllers: [CitizensController],
  providers: [
    CitizensService,
    LocalDocumentStorageAdapter,
    GridFsDocumentStorageAdapter,
    S3DocumentStorageAdapter,
    {
      provide: DOCUMENT_STORAGE_PORT,
      inject: [
        ConfigService,
        LocalDocumentStorageAdapter,
        GridFsDocumentStorageAdapter,
        S3DocumentStorageAdapter,
      ],
      useFactory: (
        configService: ConfigService,
        localAdapter: LocalDocumentStorageAdapter,
        gridFsAdapter: GridFsDocumentStorageAdapter,
        s3Adapter: S3DocumentStorageAdapter,
      ) => {
        const provider = configService.get<string>('STORAGE_PROVIDER', 'local');
        if (provider === 's3') {
          return s3Adapter;
        }
        return provider === 'gridfs' ? gridFsAdapter : localAdapter;
      },
    },
  ],
  exports: [CitizensService, DOCUMENT_STORAGE_PORT],
})
export class CitizensModule {}
