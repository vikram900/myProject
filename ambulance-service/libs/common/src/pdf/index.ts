import puppeteer, { Browser } from "puppeteer";

let browser: Browser | null = null;

/**
 * Launch Puppeteer once (singleton)
 */
async function getBrowser(): Promise<Browser> {
  if (!browser) {
    browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
  }
  return browser;
}

/**
 * Generate PDF from HTML string
 */
export async function generatePdfFromHtml(html: string): Promise<any> {
  const browser = await getBrowser();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle0" });
  const buffer = await page.pdf({ format: "A4", printBackground: true });
  await page.close();
  return buffer;
}

/**
 * Generate PDF from a URL
 */
export async function generatePdfFromUrl(url: string): Promise<any> {
  const browser = await getBrowser();
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: "networkidle0" });
  const buffer = await page.pdf({ format: "A4", printBackground: true });
  await page.close();
  return buffer;
}

/**
 * Generate PDF with dynamic data replacement
 */
export async function generatePdfWithData(
  templateHtml: string, 
  data: Record<string, any>
): Promise<Buffer> {
  let html = templateHtml;
  
  // Replace all placeholders in the HTML
  Object.keys(data).forEach((key) => {
    const placeholder = `{{${key}}}`;
    const value = data[key] || 'N/A';
    html = html.replace(new RegExp(placeholder, 'g'), value);
  });
  
  return await generatePdfFromHtml(html);
}

/**
 * Calculate distance between two coordinates using Haversine formula
 */
export function calculateDistance(
  lat1: number, 
  lon1: number, 
  lat2: number, 
  lon2: number
): number {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c; // Distance in kilometers
  return Math.round(distance * 10) / 10; // Round to 1 decimal place
}

/**
 * Format date for Indian locale
 */
export function formatIndianDate(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toLocaleDateString('en-IN');
}

/**
 * Format time for Indian locale
 */
export function formatIndianTime(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toLocaleTimeString('en-IN');
}

/**
 * Format currency for Indian locale
 */
export function formatIndianCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
  }).format(amount);
}

/**
 * Generate QR code URL for payment
 */
export function generatePaymentQRCode(amount: number, description: string = 'Payment'): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=upi://pay?pn=${encodeURIComponent(description)}&am=${amount}`;
}

/**
 * Generate QR code URL for booking tracking
 */
export function generateBookingQRCode(bookingId: string): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(bookingId)}`;
}

/**
 * Close Puppeteer (call when app exits)
 */
export async function closeBrowser() {
  if (browser) {
    await browser.close();
    browser = null;
  }
}
