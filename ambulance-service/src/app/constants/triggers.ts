export const AMBULANCE_BOOKING_OTP = 'ambulance-booking-otp';
export const AMBULANCE_BOOKING_CONFIRMED = 'ambulance-booking-confirmed';
export const AMBULANCE_BOOKING_INTIMATION = 'ambulance-booking-intimation';
export const AMBULANCE_DRIVER_ASSIGNED = 'ambulance-driver-assigned';
export const AMBULANCE_REQUEST_NOTIFICATION = 'ambulance-request-notification';
export const AMBULANCE_DISPATCH_ALERT = 'ambulance-dispatch-alert';
export const AMBULANCE_FAMILY_NOTIFICATION = 'ambulance-family-notification';
export const AMBULANCE_PICKUP_CONFIRMED = 'ambulance-pickup-confirmed';
export const AMBULANCE_DROP_CONFIRMED = 'ambulance-drop-confirmed';
export const AMBULANCE_INVOICE_LINK = 'ambulance-invoice-link';
export const AMBULANCE_FEEDBACK_REQUEST = 'ambulance-feedback-request';
export const AMBULANCE_PATIENT_INTIMATION = 'ambulance-patient-intimation';
export const MEDICAL_EMERGENCY_CALL = 'medical_emergency_call';
export const   LAB_BOOKING_CONFIRMED = 'Lab_booking_confirmed';
export const LAB_NEW_ORDER  = 'Lab_new_order'
export const NEW_LEAD_CONSULTATION = 'new_lead_consultation'
export const NEW_LAB_LEAD  = 'New_Labs_Lead'
export const NEW_THERAPY_LEADS  = 'New Therapy Leads'
export const NEW_DENTAL_LEAD ='New Dental Lead'

 

export const AMBULANCE_MESSAGE_PLACEHOLDERS: Record<
  string,
  Record<string, string>
> = {
  'ambulance-booking-otp': {
    otp: '',
  },
  'ambulance-booking-confirmed': {
    BookingId: '',
  },
  'ambulance-booking-intimation': {
    booking_id: '',
  },
  'ambulance-driver-assigned': {
    driver_name: '',
    phone_number: '',
    ambulance_number: '',
    time: '',
  },
  'ambulance-request-notification': {
    driver_name: '',
    ambulance_number: '',
  },
  'ambulance-dispatch-alert': {
    url: '',
  },
  'ambulance-family-notification': {
    patient_name: '',
    url: '',
  },
  'ambulance-pickup-confirmed': {
    hospital_name: '',
  },
  'ambulance-drop-confirmed': {
    hospital_name: '',
  },
  'ambulance-invoice-link': {
    url: '',
  },
  'ambulance-feedback-request': {
    url: '',
  },
  'ambulance-patient-intimation': {
    doctor_name: '',
    patient_name: '',
    Reason: '',
  },
  
  'medical_emergency_call' :{
    family_person_name : '',
    patient_name  : '',
    LINK  : ''
  },

  'Lab_booking_confirmed':{
   patient_name : '',
   ID: '',
   Date : '',
   time : '',
   lab_name :''
  },
  'Lab_new_order':{
    lab_manager_name : '',
    patient_name: '',
    date : '',
    test_type : ''
  },
  'new_lead_consultation':{},
  'New_Labs_Lead':{},
  'NEW_THERAPY_LEADS':{},
  'NEW_DENTAL_LEAD':{}




};


