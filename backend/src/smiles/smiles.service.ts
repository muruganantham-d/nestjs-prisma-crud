import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSmileDto } from './dto/create-smile.dto';
import { UpdateSmileDto } from './dto/update-smile.dto';

@Injectable()
export class SmilesService {
  constructor(private readonly prisma: PrismaService) {}

  create(createSmileDto: CreateSmileDto) {
    return this.prisma.smile.create({
      data: {
        text: createSmileDto.text,
      },
    });
  }

  findAll() {
    return this.prisma.smile.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: number) {
    const smile = await this.prisma.smile.findUnique({
      where: { id },
    });

    if (!smile) {
      throw new NotFoundException(`Smile with ID ${id} was not found.`);
    }

    return smile;
  }

  async update(id: number, updateSmileDto: UpdateSmileDto) {
    await this.findOne(id);

    return this.prisma.smile.update({
      where: { id },
      data: {
        text: updateSmileDto.text,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.smile.delete({
      where: { id },
    });
  }
}

