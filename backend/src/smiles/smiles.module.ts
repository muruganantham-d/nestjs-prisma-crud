import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { SmilesController } from './smiles.controller';
import { SmilesService } from './smiles.service';

@Module({
  imports: [PrismaModule],
  controllers: [SmilesController],
  providers: [SmilesService],
})
export class SmilesModule {}
