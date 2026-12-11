import { Component, OnInit } from '@angular/core';
import { TweetNaclHelper } from '../../shared/helper/encryptor-helper';
import { AuthUserService } from '../../shared/auth/services/auth-user.service';
import { APAP_HEADER_CONFIG } from '../../shared/configs/apap-header.config';

const { userFallback, ...images } = APAP_HEADER_CONFIG;

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  standalone: false,
})
export class HomeComponent implements OnInit {
  value: string = '';
  readonly date: string = new Date().getFullYear().toString();
  userName: any = '';
  user: any = [];
  constructor(private authUserService: AuthUserService, private readonly tweetNaclHelper: TweetNaclHelper) {}
  async ngOnInit() {
    this.onGetUser();
    const userInfo = window.sessionStorage.getItem('_user') as string;
    this.user = this.tweetNaclHelper.decrypt(userInfo);
  }

  onGetUser() {
    this.authUserService.getUserInfo().subscribe((_user) => {
      this.user = {
        fullName: _user.fullName as string,
        imageSrc: userFallback,
        role: _user.jobTitle as string,
        username: _user.username as string,
      };
    });
  }
}
