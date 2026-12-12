import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideIonicAngular } from '@ionic/angular';
import { provideRouter } from '@angular/router';
import { LoginPage } from './login.page';
import { ApiCommandoService } from '../api-commando.service';

describe('LoginPage', () => {
  let component: LoginPage;
  let fixture: ComponentFixture<LoginPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        LoginPage
      ],
      providers: [
        provideIonicAngular(),
        provideRouter([]),
        {
          provide: ApiCommandoService,
          useValue: {
            set: jasmine.createSpy('set').and.resolveTo(undefined),
            get: jasmine.createSpy('get').and.resolveTo(null)
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have empty email and password initially', () => {
    expect(component.email).toBe('');
    expect(component.password).toBe('');
  });

  it('should render the login form controls', () => {
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('.logo-container')).toBeTruthy();
    expect(compiled.querySelector('.logo ion-img')).toBeTruthy();
    expect(compiled.querySelector('ion-label[position="stacked"]')).toBeTruthy();
    expect(compiled.querySelectorAll('ion-button').length).toBe(2);
    expect(compiled.querySelector('.forgot-password button')).toBeTruthy();
  });
});
