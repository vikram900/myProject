import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AgoraModule } from './app/api/agora/agora.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AgoraChatModule } from './app/api/agora-chat/agora-chat.module';
import { OperatorModule } from './app/api/operator/operator.module';
import { DriverModule } from './app/api/driver/driver.module';
import { FileUploadService } from '@app/common';
import { AmbulanceModule } from './app/api/ambulance/ambulance.module';
import { LiveLocationModule } from './app/api/live-location/live-location.module';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { BookingModule } from './app/api/booking/booking.module';
import { AuthModule } from './app/api/auth/auth.module';
import { JwtAuthGuard } from './app/helpers/graurds/auth.gaurd';
import { OrganizationGuard } from './app/helpers/graurds/organization.guard';
import { AmbulancePriceModule } from './app/api/ambulance-price/ambulance-price.module';
import { AmbulanceFeatureModule } from './app/api/ambulance-feature/ambulance-feature.module';
import { AddambulanceFeatureModule } from './app/api/addambulance-feature/addambulance-feature.module';
import { AmbulanceTypeModule } from './app/api/ambulance-type/ambulance-type.module';
import { PriceTypeModule } from './app/api/price-type/price-type.module';
import { BillingUnitModule } from './app/api/billing-unit/billing-unit.module';
import { DocumentTypeModule } from './app/api/document-type/document-type.module';
import { CityModule } from './app/api/city/city.module';
import { StateModule } from './app/api/state/state.module';
import { CountryModule } from './app/api/country/country.module';
import { UserDocumentModule } from './app/api/user-document/user-document.module';
import { UploadedDocumentModule } from './app/api/uploaded-document/uploaded-document.module';
import { RequiredDocumentModule } from './app/api/required-document/required-document.module';
import { AppKeyModule } from './app/api/app-key/app-key.module';
import { MasterkeyProvider } from './app/provider/masterkey/masterkey.service';
import { MasterKeyGuard } from './app/helpers/graurds/masterkey.guard';
import { AppKeyGuard } from './app/helpers/graurds/appkey.guard';
import { AppKeyService } from './app/api/app-key/app-key.service';
import { WhatsappMessagesModule } from './app/api/whatsapp-messages/whatsapp-messages.module';
import { Msg91Service } from './app/services/msg91/msg91.service';
import { NotifyService } from './app/services/notifications/notification.service';
import { NotificationModule } from './app/api/notification/notification.module';
import { EmergencyCallService } from './app/api/emergency-call/emergency-call.service';
import { EmergencyCallController } from './app/api/emergency-call/emergency-call.controller';
import { RequestsModule } from './app/api/requests/requests.module';
import { FirebaseService } from './app/services/firebase/firebase.service';
import { AgoraGroupModule } from './app/api/agora-group/agora-group.module';
import { GatewayService } from './socket/gateway/gateway.service';
import { FamilymemberService } from './app/services/familymember/familymember.service';
import { FeedbackModule } from './app/api/feedback/feedback.module';
import { LabBookingLeadModule } from './app/api/lab-booking-lead/lab-booking-lead.module';
import { LaboratoryModule } from './app/api/laboratory/laboratory.module';
import { ConsultationLeadsModule } from './app/api/consultation-leads/consultation-leads.module';
import { TherapyBookingModule } from './app/api/therapy-booking/therapy-booking.module';
import { DentalBookingModule } from './app/api/dental-booking/dental-booking.module';
import { EmotionModule } from './app/api/emotion/emotion.module';
import { ConsultationEmotionModule } from './app/api/consultation-emotion/consultation-emotion.module';
import { TwilioModule } from './app/services/twilio/twilio.module';
import { VehicleModule } from './app/api/vehicle/vehicle.module';
import { DeliveryOrdersModule } from './app/api/delivery-orders/delivery-orders.module';
import { MedicationTemplatesModule } from './app/api/medication-templates/medication-templates.module';
import { MedicalProviderModule } from './app/api/medical-provider/medical-provider.module';
import { ProviderServiceModule } from './app/api/provider-service/provider-service.module';
import { ProviderServiceGalleryModule } from './app/api/provider-service-gallery/provider-service-gallery.module';
import { ServiceBookingModule } from './app/api/service-booking/service-booking.module';
import { RazorpayGatewayService } from './app/services/razorpay/razorpay.service';
import { RazorpayModule } from './app/api/razorpay/razorpay.module';
import { TestSuggestionModule } from './app/api/test-suggestion/test-suggestion.module';
import { InvoiceTemplateModule } from './app/api/invoice-template/invoice-template.module';
import {SocialMediaModule}  from './app/api/social-media/social-media.module'
import { PostLikeModule } from './app/api/post-like/post-like.module';
import { PostCommentModule } from './app/api/post-comment/post-comment.module';
import { MembershipPlansModule } from './app/api/membership-plans/membership-plans.module';
import { MembershipSubscriptionsModule } from './app/api/membership-subscriptions/membership-subscriptions.module';
import { FaqManagementModule } from './app/api/faq-management/faq-management.module';
import { join } from 'path';
import { CommunityModule } from './app/api/community/community.module';
import { NotificationSoundModule } from './app/api/notification-sound/notification-sound.module';
import { ScratchCardModule } from './app/api/scratch-card/scratch-card.module';
import { LeadsAnalyticsModule } from './app/api/leads-analytics/leads-analytics.module';
import { VendorManagementModule } from './app/api/vendor-management/vendor-management.module';
import { PurchaseOrderModule } from './app/api/purchase-order/purchase-order.module';
import { VendorInvoiceModule } from './app/api/vendor-invoice/vendor-invoice.module';
import { RenewalModule } from './app/api/renewal/renewal.module';
import { VendorTicketModule } from './app/api/vendor-ticket/vendor-ticket.module';
import { VendorSettingsModule } from './app/api/vendor-settings/vendor-settings.module';
import { VendorCategoryModule } from './app/api/vendor-category/vendor-category.module';
import { SurveyModule } from './app/api/survey/survey.module';
import { BankModule } from './app/api/bank/bank.module';
import { WalletModule } from './app/api/wallet/wallet.module';
import { WalletHistoryModule } from './app/api/wallet-history/wallet-history.module';
import { WalletWithdrawalsModule } from './app/api/wallet-withdrawals/wallet-withdrawals.module';
import { PharmacyOrderModule } from './app/api/pharmacy-order/pharmacy-order.module';
import { DepartmentModule } from './app/api/department/department.module';
import { EmployeeRoleModule } from './app/api/employee-role/employee-role.module';
import { EmployeeModule } from './app/api/employee/employee.module';
import { PerformanceModule } from './app/api/performance/performance.module';
import { AttendanceModule } from './app/api/attendance/attendance.module';
import { LeaveModule } from './app/api/leave/leave.module';
import { HolidayModule } from './app/api/holiday/holiday.module';
import { JobPostingModule } from './app/api/job-posting/job-posting.module';
import { CandidateModule } from './app/api/candidate/candidate.module';
import { OrganizationModule } from './app/api/organization/organization.module';
import { EmployeeExitModule } from './app/api/employee-exit/employee-exit.module';
import { TranscriptionModule } from './app/api/transcription/transcription.module';
import { CronModule } from './app/cron/cron.module';
import { SosModule } from './app/api/sos/sos.module';
@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: join(process.cwd(), '.env'),
      isGlobal: true,
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: `mongodb+srv://${configService.get<string>('MONGO_USER')}:${configService.get<string>('MONGO_PASSWORD')}@${configService.get<string>('MONGO_HOST_NAME')}/${configService.get<string>('MONGO_DATABASE_NAME')}`,
      }),
      inject: [ConfigService],
    }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const jwtSecret = configService.get<string>('JWT_SECRET');
        return {
          secretKey: jwtSecret || '12345CC',
          signOptions: { expiresIn: '24h' },
          global: true,
        };
      },
    }),
    AgoraModule,
    TranscriptionModule,
    // GatewayModule,
    AgoraChatModule,
    OperatorModule,
    DriverModule,
    AmbulanceModule,
    LiveLocationModule,
    BookingModule,
    AuthModule,
    AmbulancePriceModule,
    AmbulanceFeatureModule,
    AddambulanceFeatureModule,
    AmbulanceTypeModule,
    PriceTypeModule,
    BillingUnitModule,
    DocumentTypeModule,
    CityModule,
    StateModule,
    CountryModule,
    UserDocumentModule,
    UploadedDocumentModule,
    CronModule,
    RequiredDocumentModule,
    AppKeyModule,
    WhatsappMessagesModule,
    NotificationModule,
    RequestsModule,
    AgoraGroupModule,
    FeedbackModule,
    LabBookingLeadModule,
    LaboratoryModule,
    ConsultationLeadsModule,
    TherapyBookingModule,
    DentalBookingModule,
    // EmotionModule,
    ConsultationEmotionModule,
    TwilioModule,
    VehicleModule,
    DeliveryOrdersModule,
    SocialMediaModule,
    PostLikeModule,
    PostCommentModule,
    MedicationTemplatesModule,
    MedicalProviderModule,
    ProviderServiceModule,
    ProviderServiceGalleryModule,
    ServiceBookingModule,
    RazorpayModule,
    TestSuggestionModule,
    InvoiceTemplateModule,
    MembershipPlansModule,
    MembershipSubscriptionsModule,
    FaqManagementModule,
    CommunityModule,
    NotificationSoundModule,
    ScratchCardModule,
    LeadsAnalyticsModule,
    VendorManagementModule,
    PurchaseOrderModule,
    VendorInvoiceModule,
    RenewalModule,
    VendorTicketModule,
    VendorSettingsModule,
    VendorCategoryModule,
    SurveyModule,
    BankModule,
    WalletModule,
    WalletHistoryModule,
    WalletWithdrawalsModule,
    PharmacyOrderModule,
    DepartmentModule,
    EmployeeRoleModule,
    EmployeeModule,
    PerformanceModule,
    AttendanceModule,
    LeaveModule,
    HolidayModule,
    JobPostingModule,
    CandidateModule,
    OrganizationModule,
    EmployeeExitModule,
    SosModule,
  ],
  controllers: [EmergencyCallController],
  providers: [
    FileUploadService,
    Msg91Service,
    JwtService,
    JwtAuthGuard,
    OrganizationGuard,
    MasterKeyGuard,
    AppKeyGuard,
    AppKeyService,
    MasterkeyProvider,
    NotifyService,
    EmergencyCallService,
    FirebaseService,
    GatewayService,
    FamilymemberService,
    RazorpayGatewayService
  ],
  exports: [
    GatewayService,
    AuthModule,
    Msg91Service,
    FileUploadService,
    JwtService,
    JwtAuthGuard,
    OrganizationGuard,
    MasterKeyGuard,
    AppKeyGuard,
    AppKeyService,
    MasterkeyProvider,
    NotifyService,
    FirebaseService,
    TwilioModule,
    RazorpayGatewayService
  ],
})
export class AppModule {}
