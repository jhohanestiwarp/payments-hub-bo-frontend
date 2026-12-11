import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let component = new AppComponent();

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
  it('should set title', () => {
    expect(component.title).toBe('angular-template');
  });
});
