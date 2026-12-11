import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomeComponent } from './home.component';
import { AuthUserService } from '../../shared/auth/services/auth-user.service';
import { TweetNaclHelper } from '../../shared/helper/encryptor-helper';
import { of } from 'rxjs';
import { APAP_HEADER_CONFIG } from '../../shared/configs/apap-header.config';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let mockAuthUserService: any;
  let mockTweetNaclHelper: any;

  beforeEach(async () => {
    mockAuthUserService = {
      getUserInfo: jest.fn(),
    };
    mockTweetNaclHelper = {
      decrypt: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [HomeComponent],
      providers: [
        { provide: AuthUserService, useValue: mockAuthUserService },
        { provide: TweetNaclHelper, useValue: mockTweetNaclHelper },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize date with current year', () => {
    expect(component.date).toBe(new Date().getFullYear().toString());
  });

  it('should call onGetUser and decrypt user info on ngOnInit', async () => {
    const userInfo = 'encryptedUser';
    window.sessionStorage.setItem('_user', userInfo);
    mockTweetNaclHelper.decrypt.mockReturnValue({ fullName: 'Test User' });
    jest.spyOn(component, 'onGetUser').mockImplementation();
    await component.ngOnInit();
    expect(component.onGetUser).toHaveBeenCalled();
    expect(mockTweetNaclHelper.decrypt).toHaveBeenCalledWith(userInfo);
    expect(component.user).toEqual({ fullName: 'Test User' });
  });

  it('should set user object correctly in onGetUser', () => {
    const mockUser = {
      fullName: 'John Doe',
      jobTitle: 'Developer',
      username: 'johndoe',
    };
    mockAuthUserService.getUserInfo.mockReturnValue(of(mockUser));
    component.onGetUser();
    expect(component.user).toEqual({
      fullName: 'John Doe',
      imageSrc: APAP_HEADER_CONFIG.userFallback,
      role: 'Developer',
      username: 'johndoe',
    });
  });

  it('should have initial values', () => {
    expect(component.value).toBe('');
    expect(component.userName).toBe('');
    expect(component.user).toEqual([]);
  });
});
