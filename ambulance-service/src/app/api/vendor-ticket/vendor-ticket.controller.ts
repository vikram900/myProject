import { Controller, Get, Post, Patch, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { VendorTicketService } from './vendor-ticket.service';
import { CreateTicketDto, AddChatDto } from './dto';

@ApiTags('vendor-ticket')
@Controller('vendor-tickets')
export class VendorTicketController {
  constructor(private readonly vendorTicketService: VendorTicketService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createTicket(@Body() createTicketDto: CreateTicketDto) {
    return await this.vendorTicketService.createTicket(createTicketDto);
  }

  @Post(':ticket_id/chat')
  @HttpCode(HttpStatus.OK)
  async addChat(
    @Param('ticket_id') ticket_id: string,
    @Body() chatDto: AddChatDto,
  ) {
    return await this.vendorTicketService.addChat(ticket_id, chatDto);
  }

  @Patch(':ticket_id/status')
  @HttpCode(HttpStatus.OK)
  async updateTicketStatus(
    @Param('ticket_id') ticket_id: string,
    @Body() body: { status: string },
  ) {
    return await this.vendorTicketService.updateTicketStatus(ticket_id, body.status);
  }
}

