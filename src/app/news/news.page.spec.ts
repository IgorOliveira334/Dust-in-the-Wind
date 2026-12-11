import { ComponentFixture, TestBed } from "@angular/core/testing";
import { NewsPage } from "./news.page";

describe("NewsPage", () => {
  let component: NewsPage;
  let fixture: ComponentFixture<NewsPage>;

  beforeEach(() => {
    spyOn(window, "fetch").and.resolveTo(
      new Response(JSON.stringify({ status: "success", results: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      })
    );

    fixture = TestBed.createComponent(NewsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
