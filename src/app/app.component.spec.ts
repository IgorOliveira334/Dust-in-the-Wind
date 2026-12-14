import { TestBed } from "@angular/core/testing";
import { provideIonicAngular } from '@ionic/angular';
import { provideRouter } from "@angular/router";
import { AppComponent } from "./app.component";

describe("AppComponent", () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideIonicAngular(), provideRouter([])]
    }).compileComponents();
  });

  it("should create the app", () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it("should expose the current menu labels", () => {
    const fixture = TestBed.createComponent(AppComponent);
    const labels = fixture.componentInstance.appPages.map(page => page.title);

    expect(labels).toEqual([
      "Home",
      "Placares ao Vivo",
      "Chatbot",
      "Perfil",
      "Login"
    ]);
  });

  it("should expose a route for every menu item", () => {
    const fixture = TestBed.createComponent(AppComponent);
    const pages = fixture.componentInstance.appPages;

    expect(pages.length).toBe(5);
    expect(pages.map(page => page.url)).toEqual([
      "/folder/inbox",
      "/placares",
      "/chatbot",
      "/perfil",
      "/login"
    ]);
  });
});
