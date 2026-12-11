import { ComponentFixture, TestBed } from "@angular/core/testing";
import { IonicModule } from "@ionic/angular";
import { provideRouter } from "@angular/router";
import { ApiCommandoService } from "../api-commando.service";
import { PerfilPage } from "./perfil.page";

describe("PerfilPage", () => {
  let component: PerfilPage;
  let fixture: ComponentFixture<PerfilPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IonicModule.forRoot(), PerfilPage],
      providers: [
        provideRouter([]),
        {
          provide: ApiCommandoService,
          useValue: {
            get: jasmine.createSpy("get").and.resolveTo(null),
            set: jasmine.createSpy("set").and.resolveTo(undefined),
            remove: jasmine.createSpy("remove").and.resolveTo(undefined)
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PerfilPage);
    component = fixture.componentInstance;
  });

  afterEach(() => fixture.destroy());

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
