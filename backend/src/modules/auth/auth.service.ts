import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { UsuariosService } from '../usuarios/usuarios.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../database/prisma.service';
import * as bcrypt from 'bcryptjs';
import { Rol, EstadoGeneral } from '@prisma/client';
import { EmailService } from '../../common/email.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
  ) {}

  private async verifyRecaptcha(token?: string) {
    const secret = process.env.RECAPTCHA_SECRET;
    if (!secret) return true; // si no hay secreto, no bloquear en dev
    if (!token) throw new BadRequestException('Token de CAPTCHA faltante');

    const params = new URLSearchParams();
    params.append('secret', secret);
    params.append('response', token);
    const res = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });
    const data = (await res.json()) as { success: boolean };
    if (!data.success) throw new BadRequestException('CAPTCHA inválido');
    return true;
  }

  async register(dto: {
    nombre: string;
    email: string;
    password: string;
    telefono: string;
    aceptaTerminos: boolean;
    newsletter?: boolean;
    rol?: Rol;
    recaptchaToken?: string;
  }) {
    await this.verifyRecaptcha(dto.recaptchaToken);

    if (!dto.aceptaTerminos) {
      throw new BadRequestException('Debe aceptar términos y condiciones');
    }

    // Validación de contraseña fuerte
    const strong = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!strong.test(dto.password)) {
      throw new BadRequestException('Contraseña no cumple requisitos de seguridad');
    }

    // Crear usuario en estado INACTIVO hasta verificar email
    const user = await this.usuariosService.create({
      nombre: dto.nombre,
      email: dto.email,
      password: dto.password,
      rol: dto.rol,
      estado: EstadoGeneral.INACTIVO,
    } as any);

    // Generar token de verificación (JWT firmado, expira en 24h)
    const token = await this.jwtService.signAsync({ email: dto.email }, { expiresIn: '24h' });
    const baseUrl = process.env.APP_PUBLIC_URL ?? 'http://localhost:3001';
    const verifyUrl = `${baseUrl}/auth/verify?token=${encodeURIComponent(token)}`;

    // Enviar correo de verificación
    await this.emailService.sendEmailVerification(dto.email, verifyUrl);

    return { message: 'Registro exitoso. Revisa tu correo para verificar tu cuenta.', user };
  }

  async verifyEmail(token: string) {
    try {
      const payload = await this.jwtService.verifyAsync<{ email: string }>(token);
      const user = await this.prisma.usuario.findUnique({ where: { email: payload.email } });
      if (!user) throw new BadRequestException('Usuario no encontrado');

      if (user.estado === EstadoGeneral.ACTIVO) {
        return { message: 'Tu email ya estaba verificado. Puedes iniciar sesión.' };
      }

      await this.prisma.usuario.update({
        where: { email: payload.email },
        data: { estado: EstadoGeneral.ACTIVO },
      });

      const redirectUrl = process.env.AFTER_VERIFY_URL ?? null;
      return {
        message: 'Email verificado. Cuenta activada. Puedes continuar con tu compra.',
        redirect: redirectUrl,
      };
    } catch (err) {
      throw new BadRequestException('Token de verificación inválido o expirado');
    }
  }

  async login(dto: { email: string; password: string }) {
    const user = await this.prisma.usuario.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Credenciales inválidas');

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Credenciales inválidas');

    if (user.estado !== EstadoGeneral.ACTIVO) {
      throw new UnauthorizedException('Cuenta no verificada. Revisa tu correo.');
    }

    const payload = { sub: user.id, email: user.email, rol: user.rol };
    const access_token = await this.jwtService.signAsync(payload);

    return {
      access_token,
      user: { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol },
    };
  }
}