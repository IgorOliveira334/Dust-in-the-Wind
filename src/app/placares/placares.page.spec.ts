import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlacaresPage } from './placares.page';

describe('PlacaresPage', () => {
  let component: PlacaresPage;
  let fixture: ComponentFixture<PlacaresPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlacaresPage],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(PlacaresPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
