
import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

@Injectable({
  providedIn: 'root'
})
export class ApiCommandoService {
  private storageReady: Promise<Storage> | null = null;

  constructor(private readonly storage: Storage) {}

  private getStorage(): Promise<Storage> {
    if (!this.storageReady) {
      this.storageReady = this.storage.create().catch((error: unknown) => {
        this.storageReady = null;
        throw error;
      });
    }

    return this.storageReady;
  }

  async set(key: string, value: string): Promise<void> {
    const storage = await this.getStorage();
    await storage.set(key, value);
  }

  async get(key: string): Promise<string | null> {
    const storage = await this.getStorage();
    return storage.get(key);
  }

  async remove(key: string): Promise<void> {
    const storage = await this.getStorage();
    await storage.remove(key);
  }

  async clear(): Promise<void> {
    const storage = await this.getStorage();
    await storage.clear();
  }
}
