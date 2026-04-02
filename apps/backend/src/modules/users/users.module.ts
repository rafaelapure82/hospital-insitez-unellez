import { Module } from '@nestjs/common';
import { UsersService } from './application/services/users.service';
import { UsersController } from './interfaces/http/users.controller';
import { EncryptionModule } from '../../common/encryption';

@Module({
  imports: [EncryptionModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
