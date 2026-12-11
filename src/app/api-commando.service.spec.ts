import { TestBed } from '@angular/core/testing';
import { Storage } from '@ionic/storage-angular';

import { ApiCommandoService } from './api-commando.service';

describe('ApiCommandoService', () => {
  let service: ApiCommandoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: Storage,
          useValue: {
            create: jasmine.createSpy('create').and.resolveTo({
              set: jasmine.createSpy('set'),
              get: jasmine.createSpy('get'),
              remove: jasmine.createSpy('remove'),
              clear: jasmine.createSpy('clear')
            })
          }
        }
      ]
    });
    service = TestBed.inject(ApiCommandoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
