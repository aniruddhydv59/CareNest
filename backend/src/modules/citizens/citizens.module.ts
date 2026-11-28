import { Module } from '@nestjs/common';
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
import { CitizensService } from './citizens.service';
import { CitizensController } from './citizens.controller';
import { DOCUMENT_STORAGE_PORT } from '@/infrastructure/integrations/ports/document-storage.port';
import { LocalDocumentStorageAdapter } from '@/infrastructure/storage/local-document-storage.adapter';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CitizenProfile.name, schema: CitizenProfileSchema },
      { name: FamilyMember.name, schema: FamilyMemberSchema },
      { name: CitizenDocument.name, schema: CitizenDocumentSchema },
      { name: Hospital.name, schema: HospitalSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [CitizensController],
  providers: [
    CitizensService,
    LocalDocumentStorageAdapter,
    {
      provide: DOCUMENT_STORAGE_PORT,
      useClass: LocalDocumentStorageAdapter,
    },
  ],
  exports: [CitizensService, DOCUMENT_STORAGE_PORT],
})
export class CitizensModule {}
