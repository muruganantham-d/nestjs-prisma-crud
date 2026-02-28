import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateSmileDto } from './dto/create-smile.dto';
import { UpdateSmileDto } from './dto/update-smile.dto';
import { SmilesService } from './smiles.service';

@Controller('smiles')
export class SmilesController {
  constructor(private readonly smilesService: SmilesService) {}

  @Post()
  create(@Body() createSmileDto: CreateSmileDto) {
    return this.smilesService.create(createSmileDto);
  }

  @Get()
  findAll() {
    return this.smilesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.smilesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSmileDto: UpdateSmileDto,
  ) {
    return this.smilesService.update(id, updateSmileDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.smilesService.remove(id);
  }
}

