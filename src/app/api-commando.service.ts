import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

@Injectable({
  providedIn: 'root'
})
export class ApiCommandoService {
  private _storage: Storage | null = null;

  constructor(private storage: Storage) {}

  private async ensureStorageReady(): Promise<void> {
    if (!this._storage) {
      this._storage = await this.storage.create();
    }
  }

  public async set(key: string, value: string): Promise<void> {
    await this.ensureStorageReady();
    await this._storage!.set(key, value);
  }

  public async get(key: string): Promise<string | null> {
    await this.ensureStorageReady();
    return this._storage!.get(key);
  }

  public async remove(key: string): Promise<void> {
    await this.ensureStorageReady();
    await this._storage!.remove(key);
  }

  public async clear(): Promise<void> {
    await this.ensureStorageReady();
    await this._storage!.clear();
  }
}
