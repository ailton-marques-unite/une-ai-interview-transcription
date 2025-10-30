import { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from '@supabase/supabase-js';

export const SUPABASE_CLIENT = 'SUPABASE_CLIENT';
export const SUPABASE_ADMIN_CLIENT = 'SUPABASE_ADMIN_CLIENT';

export const supabaseProviders: Provider[] = [
  {
    provide: SUPABASE_CLIENT,
    useFactory: (configService: ConfigService) => {
      const url = configService.get<string>('SUPABASE_URL');
      const anonKey = configService.get<string>('SUPABASE_ANON_KEY');
      if (!url || !anonKey) {
        throw new Error('SUPABASE_URL e SUPABASE_ANON_KEY devem estar definidos');
      }
      return createClient(url, anonKey);
    },
    inject: [ConfigService],
  },
  {
    provide: SUPABASE_ADMIN_CLIENT,
    useFactory: (configService: ConfigService) => {
      const url = configService.get<string>('SUPABASE_URL');
      const serviceRoleKey = configService.get<string>('SUPABASE_SERVICE_ROLE_KEY');
      if (!url || !serviceRoleKey) {
        throw new Error('SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY devem estar definidos');
      }
      return createClient(url, serviceRoleKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      });
    },
    inject: [ConfigService],
  },
];
