import { NgModule } from '@angular/core';
import { GuardsModule } from './guards/guards.module';
import { LibraryModule } from './library/library.module';
import { ngZorroModule } from './ng-zorro/ng-zorro.module';
import { PipesModule } from './pipes/pipes.module';
import { ResolversModule } from './resolvers/resolvers.module';
import { StatesModule } from './states/states.module';
import { ValidatorsModule } from './validators/validators.module';

@NgModule({
  declarations: [],
  imports: [],
  exports: [GuardsModule, LibraryModule, PipesModule, ResolversModule, StatesModule, ValidatorsModule, ngZorroModule],
})
export class CoreModule {}
