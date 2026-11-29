
import {
  Controller,
  Post,
  Body,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}

  @Post('login')
  @ApiOperation({
    summary: 'Login pemilik kost',
    description: 'Login menggunakan email dan password untuk mendapatkan JWT.',
  })
  @ApiResponse({
    status: 200,
    description: 'Login berhasil dan access token diberikan.',
  })
  @ApiResponse({
    status: 401,
    description: 'Email atau password salah.',
  })
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
}
