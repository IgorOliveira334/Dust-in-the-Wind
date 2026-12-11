import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ApiCommandoService } from '../api-commando.service';
import { FolderPage } from './folder.page';

describe('FolderPage', () => {
  let component: FolderPage;
  let fixture: ComponentFixture<FolderPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FolderPage],
      providers: [
        provideRouter([]),
        {
          provide: ApiCommandoService,
          useValue: {
            set: jasmine.createSpy('set').and.resolveTo(undefined),
            get: jasmine.createSpy('get').and.resolveTo(null)
          }
        }
      ]
    })
      .overrideComponent(FolderPage, { set: { template: '' } })
      .compileComponents();

    fixture = TestBed.createComponent(FolderPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
