import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate user and generate access credentials' })
  @ApiResponse({ status: 200, description: 'Credentials generated successfully' })
  @ApiResponse({ status: 401, description: 'Invalid login email or password' })
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }
}
