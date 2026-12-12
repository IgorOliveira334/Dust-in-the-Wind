import { ComponentFixture, TestBed } from "@angular/core/testing";
import { IonicModule } from ""@ionic/angular/lazy"";
import { provideRouter } from "@angular/router";
import { ApiCommandoService } from "../api-commando.service";
import { RegisterPage } from "./register.page";

describe("RegisterPage", () => {
  let component: RegisterPage;
  let fixture: ComponentFixture<RegisterPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IonicModule.forRoot(), RegisterPage],
      providers: [
        provideRouter([]),
        {
          provide: ApiCommandoService,
          useValue: {
            set: jasmine.createSpy("set").and.resolveTo(undefined),
            get: jasmine.createSpy("get").and.resolveTo(null),
            remove: jasmine.createSpy("remove").and.resolveTo(undefined)
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
