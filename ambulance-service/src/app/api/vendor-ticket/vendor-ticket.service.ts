import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { VendorTicket, VendorTicketSchema } from 'src/app/schema/vendor-ticket.schema';
import { Counter, CounterSchema } from 'src/app/schema/counter.schema';
import { CreateTicketDto, AddChatDto } from './dto';

@Injectable()
export class VendorTicketService {
  constructor(
    @InjectModel(VendorTicket.name)
    private readonly ticketModel: Model<VendorTicket>,
    @InjectModel(Counter.name)
    private readonly counterModel: Model<Counter>,
  ) {}

  private async getNextTicketId(): Promise<string> {
    const counter = await this.counterModel.findOneAndUpdate(
      { name: 'vendorTicket' },
      { $inc: { sequence_value: 1 } },
      { new: true, upsert: true }
    );
    const sequence = counter.sequence_value.toString().padStart(4, '0');
    return `TKT${sequence}`;
  }

  async createTicket(createTicketDto: CreateTicketDto) {
    const ticket_id = await this.getNextTicketId();

    const ticket = new this.ticketModel({
      ticket_id,
      ...createTicketDto,
      attachments: createTicketDto.attachments || [],
      status: 'open',
    });

    await ticket.save();
    return { success: true, ticket_id };
  }

  async addChat(ticket_id: string, chatDto: AddChatDto) {
    const ticket = await this.ticketModel.findOne({ 
      ticket_id, 
      isDeleted: false 
    });

    if (!ticket) {
      throw new NotFoundException({ 
        success: false, 
        message: 'Ticket not found', 
        error_code: 'TICKET_404' 
      });
    }

    ticket.chat.push({
      sender: chatDto.sender,
      message: chatDto.message,
      attachments: chatDto.attachments || [],
      timestamp: new Date(),
    });

    await ticket.save();
    return { success: true, message: 'Chat added' };
  }

  async updateTicketStatus(ticket_id: string, status: string) {
    const ticket = await this.ticketModel.findOne({ 
      ticket_id, 
      isDeleted: false 
    });

    if (!ticket) {
      throw new NotFoundException({ 
        success: false, 
        message: 'Ticket not found', 
        error_code: 'TICKET_404' 
      });
    }

    ticket.status = status;
    await ticket.save();

    return { success: true, message: 'Ticket updated' };
  }
}

