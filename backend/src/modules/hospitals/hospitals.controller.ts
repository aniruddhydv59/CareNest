import {
  Controller,
  Get,
  Header,
  Param,
  Query,
  HttpStatus,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags, ApiParam } from '@nestjs/swagger';
import { HospitalsService } from './hospitals.service';
import { QueryHospitalsDto } from './dto/query-hospitals.dto';

@ApiTags('Hospitals')
@Controller('hospitals')
export class HospitalsController {
  constructor(private readonly hospitalsService: HospitalsService) {}

  @Get('locations')
  @Header('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
  @ApiOperation({
    summary: 'Get hospital location hierarchy',
    description: 'Returns available State -> District -> PIN Code relationships derived strictly from verified hospitals.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Location hierarchy retrieved' })
  async getLocations() {
    const locations = await this.hospitalsService.getLocations();
    return {
      success: true,
      data: locations,
    };
  }

  @Get()
  @Header('Cache-Control', 'public, max-age=180, stale-while-revalidate=300')
  @ApiOperation({
    summary: 'Search verified hospitals',
    description: 'Returns verified real hospitals filtered by State, District, 6-digit PIN code, or partial hospital name.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Hospitals search results' })
  async searchHospitals(@Query() query: QueryHospitalsDto) {
    const result = await this.hospitalsService.findPublicHospitals(query);
    return {
      success: true,
      data: result.records,
      meta: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
        nextCursor: result.nextCursor,
        hasMore: result.hasMore,
      },
      disclaimer: 'Hospital listings represent verified facilities only. Swasth Bharat Yojna does not claim cashless availability or insurer network endorsement.',
    };
  }

  @Get(':id')
  @Header('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
  @ApiOperation({
    summary: 'Get hospital details',
    description: 'Returns verified facility information, address, and verification evidence for a single hospital.',
  })
  @ApiParam({ name: 'id', description: 'Hospital unique slug (e.g. aiims-new-delhi)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Hospital details retrieved' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Hospital not found or unverified' })
  async getHospitalById(@Param('id') id: string) {
    const hospital = await this.hospitalsService.findPublicHospitalById(id);
    return {
      success: true,
      data: hospital,
      disclaimer: 'Verification confirms facility registry only. Listing does not guarantee treatment coverage or cashless settlement.',
    };
  }
}
