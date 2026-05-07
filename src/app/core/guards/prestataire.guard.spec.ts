import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { prestataireGuard } from './prestataire.guard';

describe('prestataireGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => prestataireGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
