import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  MemberVerification,
  MemberVerificationSchema,
} from './schemas/member-verification.schema';
import {
  PaymentOrder,
  PaymentOrderSchema,
} from './schemas/payment-order.schema';
import { User, UserSchema } from '../auth/schemas/user.schema';
import { VerificationService } from './verification.service';
import {
  VerificationController,
  PaymentWebhookController,
  SuperAdminUtrPaymentsController,
} from './verification.controller';
import { CitizensModule } from '../citizens/citizens.module';
import { PAYMENT_GATEWAY_PORT } from '../../infrastructure/integrations/ports/payment-gateway.port';
import { RazorpayPaymentGatewayAdapter } from '../../infrastructure/integrations/payment/dev-payment-gateway.adapter';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: MemberVerification.name, schema: MemberVerificationSchema },
      { name: PaymentOrder.name, schema: PaymentOrderSchema },
      { name: User.name, schema: UserSchema },
    ]),
    CitizensModule,
  ],
  controllers: [
    VerificationController,
    PaymentWebhookController,
    SuperAdminUtrPaymentsController,
  ],
  providers: [
    VerificationService,
    RazorpayPaymentGatewayAdapter,
    {
      provide: PAYMENT_GATEWAY_PORT,
      useClass: RazorpayPaymentGatewayAdapter,
    },
  ],
  exports: [VerificationService, PAYMENT_GATEWAY_PORT],
})
export class VerificationModule {}
