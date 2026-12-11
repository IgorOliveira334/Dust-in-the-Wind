import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {
  /**
   * This service is intentionally a placeholder until a real persistence
   * layer is connected. It must not report a successful save when no save
   * actually takes place.
   */
  async setUserData(
    _token: string,
    _name: string,
    _email: string,
    _master: number
  ): Promise<void> {
    throw new Error('DatabaseService ainda não possui uma implementação de persistência.');
  }
}
