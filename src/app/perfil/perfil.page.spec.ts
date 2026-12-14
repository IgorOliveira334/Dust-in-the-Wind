import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideIonicAngular } from '@ionic/angular';
import { Router, provideRouter } from "@angular/router";
import { ApiCommandoService } from "../api-commando.service";
import { PerfilPage } from "./perfil.page";

describe("PerfilPage", () => {
  let component: PerfilPage;
  let fixture: ComponentFixture<PerfilPage>;
  let storage: jasmine.SpyObj<Pick<ApiCommandoService, "get" | "set" | "remove">>;

  beforeEach(async () => {
    storage = jasmine.createSpyObj("ApiCommandoService", ["get", "set", "remove"]);
    storage.get.and.resolveTo(null);
    storage.set.and.resolveTo(undefined);
    storage.remove.and.resolveTo(undefined);

    await TestBed.configureTestingModule({
      imports: [PerfilPage],
      providers: [
        provideIonicAngular(),
        provideRouter([]),
        { provide: ApiCommandoService, useValue: storage }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PerfilPage);
    component = fixture.componentInstance;
  });

  afterEach(() => fixture.destroy());

  it("should create", () => {
    expect(component).toBeTruthy();
  });

  it("sair() apaga a sessão e volta para o login", async () => {
    const navigate = spyOn(TestBed.inject(Router), "navigate").and.resolveTo(true);

    await component.sair();

    expect(storage.remove).toHaveBeenCalledWith("token");
    expect(storage.remove).toHaveBeenCalledWith("user");
    expect(navigate).toHaveBeenCalledWith(["/login"]);
  });
});
