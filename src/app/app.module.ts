import { LocationStrategy, PathLocationStrategy } from '@angular/common';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { APP_INITIALIZER, NgModule } from '@angular/core';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BaseLayoutComponent } from './layouts/base-layout/base-layout.component';
import { FullLayoutComponent } from './layouts/full-layout/full-layout.component';
import { AppConfigService } from './shared/auth/services/config/config.service';
import { SharedModule } from './shared/shared.module';

//Antd Componentes de internalizacion
import { registerLocaleData } from '@angular/common';
import es from '@angular/common/locales/es';
import { NZ_I18N, es_ES } from 'ng-zorro-antd/i18n';
import { ComponentsModule } from './shared/components/components.module';
registerLocaleData(es);


@NgModule({
  declarations: [AppComponent, BaseLayoutComponent, FullLayoutComponent],
  imports: [AppRoutingModule, ComponentsModule, SharedModule, BrowserAnimationsModule],
  exports: [ComponentsModule],
  providers: [
    // TODO: validar mas adelante si es necesario, si no borrar
    // { provide: NZ_ICONS, useValue: [FilterOutline] },
    { provide: LocationStrategy, useClass: PathLocationStrategy },
    { provide: NZ_I18N, useValue: es_ES },
    {
      provide: APP_INITIALIZER,
      useFactory: (appConfig: AppConfigService<any>) => {
        return async () => await appConfig.loadConfig();
      },
      deps: [AppConfigService],
      multi: true,
    },
    provideHttpClient(withInterceptorsFromDi()),
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
