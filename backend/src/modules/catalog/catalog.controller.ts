import {
  Controller,
  Get,
  Header,
  Post,
  Body,
  Param,
  Query,
  Req,
  Res,
  HttpStatus,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags, ApiParam } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { CatalogService } from './catalog.service';
import { QueryPlansDto } from './dto/query-plans.dto';
import { QuerySchemesDto } from './dto/query-schemes.dto';
import { CreateContactInquiryDto } from './dto/create-contact-inquiry.dto';

@ApiTags('Public Catalog')
@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get('public-fragment')
  @ApiOperation({
    summary: 'Get cached locale-aware public catalog HTML fragment',
    description:
      'Serves a cached server-rendered HTML fragment for public plans and schemes keyed by locale (en/hi), with a dynamic client-side hydration hole for personalized session UI.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Cached public HTML fragment' })
  @ApiResponse({ status: HttpStatus.NOT_MODIFIED, description: 'Client ETag matched' })
  async getPublicFragment(
    @Query('lang') lang: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const requestedLocale =
      lang ||
      (typeof req.headers['accept-language'] === 'string'
        ? req.headers['accept-language']
        : undefined);
    const fragment = await this.catalogService.getPublicCatalogFragment(requestedLocale);

    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    res.setHeader('Vary', 'Accept-Language, Accept-Encoding');
    res.setHeader('ETag', fragment.eTag);
    res.setHeader('X-Cache', fragment.cacheStatus);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');

    if (req.headers['if-none-match'] === fragment.eTag) {
      return res.status(HttpStatus.NOT_MODIFIED).end();
    }

    return res.status(HttpStatus.OK).send(fragment.value);
  }

  @Get('plans')
  @Header('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
  @ApiOperation({
    summary: 'Browse informational insurance plans',
    description: 'Returns active informational insurance plans with optional category and sum-insured filters.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Plans list retrieved' })
  async getPlans(@Query() query: QueryPlansDto) {
    const plans = await this.catalogService.findPlans(query);
    return {
      success: true,
      count: plans.length,
      data: plans,
      disclaimer: 'Swasth Bharat Yojna provides informational plan details only and does not issue policies or guarantee underwriting approval.',
    };
  }

  @Get('plans/:id')
  @Header('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
  @ApiOperation({
    summary: 'Get insurance plan details',
    description: 'Returns comprehensive coverage, exclusions, and underwriting disclosures for a single plan.',
  })
  @ApiParam({ name: 'id', description: 'Plan slug or code (e.g. family-shield-5l)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Plan details retrieved' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Plan not found' })
  async getPlanById(@Param('id') id: string) {
    const plan = await this.catalogService.findPlanById(id);
    return {
      success: true,
      data: plan,
      disclaimer: 'Insurance card and policy issuance are strictly conditional on insurer medical underwriting and active policy activation.',
    };
  }

  @Get('schemes')
  @Header('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
  @ApiOperation({
    summary: 'Browse verified & owner-approved health schemes',
    description: 'Returns only verified and owner-approved schemes. Draft/pending schemes are strictly excluded.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Schemes list retrieved' })
  async getSchemes(@Query() query: QuerySchemesDto) {
    const schemes = await this.catalogService.findSchemes(query);
    return {
      success: true,
      count: schemes.length,
      data: schemes,
      disclaimer: 'Swasth Bharat Yojna is an independent assistance platform. Submitting an application does not guarantee scheme benefit approval.',
    };
  }

  @Get('schemes/:id')
  @Header('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
  @ApiOperation({
    summary: 'Get health scheme details',
    description: 'Returns criteria, required documents, and assistance scope for an owner-approved scheme.',
  })
  @ApiParam({ name: 'id', description: 'Scheme slug or code (e.g. care-preventive-family)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Scheme details retrieved' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Scheme not found or unapproved' })
  async getSchemeById(@Param('id') id: string) {
    const scheme = await this.catalogService.findSchemeById(id);
    return {
      success: true,
      data: scheme,
      disclaimer: 'Scheme assistance is facilitated independently and is not an official government agency decision.',
    };
  }
}

@ApiTags('Public Catalog')
@Controller('contact')
export class ContactController {
  constructor(private readonly catalogService: CatalogService) {}

  @Post()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({
    summary: 'Submit contact or support inquiry',
    description: 'Submits a citizen inquiry with client-side validated topic and message.',
  })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Inquiry received successfully' })
  async submitContact(
    @Body() dto: CreateContactInquiryDto,
    @Req() req: Request,
  ) {
    const result = await this.catalogService.createContactInquiry(dto, {
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    return {
      success: true,
      message: 'Thank you for reaching out to Swasth Bharat Yojna. Your inquiry has been received.',
      data: result,
    };
  }
}
