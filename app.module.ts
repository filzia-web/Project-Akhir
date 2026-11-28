import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Property } from './entities/property.entity';
import { RoomType } from './entities/room-type.entity';
import { Room } from './entities/room.entity';
import { Tenant } from './entities/tenant.entity';
import { Rental } from './entities/rental.entity';
import { Booking } from './entities/booking.entity';
import { Payment } from './entities/payment.entity';
import { PropertiesModule } from './properties/properties.module';
import { RoomsModule } from './rooms/rooms.module';
import { RoomTypesModule } from './room-types/room-types.module';
import { TenantsModule } from './tenants/tenants.module';
import { RentalsModule } from './rentals/rentals.module';
import { BookingsModule } from './bookings/bookings.module';
import { PaymentsModule } from './payments/payments.module';
import { ReportsModule } from './reports/reports.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,

      entities: [
        User,
        Property,
        RoomType,
        Room,
        Tenant,
        Rental,
        Booking,
        Payment,
      ],

      synchronize: false,
      ssl: {
        rejectUnauthorized: false,
      },
    }),

    PropertiesModule,

    RoomsModule,

    RoomTypesModule,

    TenantsModule,

    RentalsModule,

    BookingsModule,

    PaymentsModule,

    ReportsModule,

    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { 
  
}
