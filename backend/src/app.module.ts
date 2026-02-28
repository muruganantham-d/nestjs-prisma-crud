import { Module } from '@nestjs/common';
import { SmilesModule } from './smiles/smiles.module';

@Module({
  imports: [SmilesModule],
})
export class AppModule {}

