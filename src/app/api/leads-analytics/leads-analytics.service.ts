import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { TestBooking, TestBookingSchema } from 'src/app/schema/labBookingLead.schema';
import { DentalBooking, DentalBookingSchema } from 'src/app/schema/dental.booking.schema';
import { TherapyBooking, TherapyBookingSchema } from 'src/app/api/therapy-booking/schemas/therapy-booking.schema';
import { ConsultationLead, ConsultationLeadSchema } from 'src/app/api/consultation-leads/schemas/consultation-lead.schema';

@Injectable()
export class LeadsAnalyticsService {
  private readonly logger = new Logger(LeadsAnalyticsService.name);

  constructor(
    @InjectModel(TestBooking.name)
    private readonly testBookingModel: Model<TestBooking>,
    @InjectModel(DentalBooking.name)
    private readonly dentalBookingModel: Model<DentalBooking>,
    @InjectModel(TherapyBooking.name)
    private readonly therapyBookingModel: Model<TherapyBooking>,
    @InjectModel(ConsultationLead.name)
    private readonly consultationLeadModel: Model<ConsultationLead>,
  ) {}

  async getLeadsAnalytics() {
    try {
      // Get Labs Analytics
      const labsAnalytics = await this.getLabsAnalytics();
      
      // Get Dental Analytics
      const dentalAnalytics = await this.getDentalAnalytics();
      
      // Get Therapy Analytics
      const therapyAnalytics = await this.getTherapyAnalytics();
      
      // Get Consultation Analytics
      const consultationAnalytics = await this.getConsultationAnalytics();

      return {
        Leads_analytics: {
          labs: labsAnalytics,
          dental: dentalAnalytics,
          therapy: therapyAnalytics,
          consultation: consultationAnalytics,
        },
      };
    } catch (error) {
      this.logger.error('Error fetching leads analytics', error);
      throw error;
    }
  }

  private async getLabsAnalytics() {
    const totalBookings = await this.testBookingModel.countDocuments();
    const cancelled = await this.testBookingModel.countDocuments({ status: 'Cancelled' });
    const paid = await this.testBookingModel.countDocuments({ status: 'Paid' });
    const noShow = await this.testBookingModel.countDocuments({ status: 'no-show' });
    
    // Scheduled = Paid only
    const scheduled = paid;

    return {
      bookings: totalBookings,
      cancelled,
      scheduled,
      no_show: noShow,
    };
  }

  private async getDentalAnalytics() {
    const totalBookings = await this.dentalBookingModel.countDocuments();
    const cancelled = await this.dentalBookingModel.countDocuments({ status: 'Cancelled' });
    const paid = await this.dentalBookingModel.countDocuments({ status: 'Paid' });
    const noShow = await this.dentalBookingModel.countDocuments({ status: 'no-show' });
    
    // Scheduled = Paid only
    const scheduled = paid;

    return {
      bookings: totalBookings,
      cancelled,
      scheduled,
      no_show: noShow,
    };
  }

  private async getTherapyAnalytics() {
    const totalBookings = await this.therapyBookingModel.countDocuments();
    const cancelled = await this.therapyBookingModel.countDocuments({ status: 'Cancelled' });
    const paid = await this.therapyBookingModel.countDocuments({ status: 'Paid' });
    const noShow = await this.therapyBookingModel.countDocuments({ status: 'no-show' });
    
    // Scheduled = Paid only
    const scheduled = paid;

    return {
      bookings: totalBookings,
      cancelled,
      scheduled,
      no_show: noShow,
    };
  }

  private async getConsultationAnalytics() {
    const totalBookings = await this.consultationLeadModel.countDocuments();
    const cancelled = await this.consultationLeadModel.countDocuments({ status: 'Cancelled' });
    const paid = await this.consultationLeadModel.countDocuments({ status: 'Paid' });
    const noShow = await this.consultationLeadModel.countDocuments({ status: 'no-show' });
    
    // Scheduled = Paid only
    const scheduled = paid;

    return {
      bookings: totalBookings,
      cancelled,
      scheduled,
      no_show: noShow,
    };
  }
}

