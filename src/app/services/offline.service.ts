import { Injectable, signal } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { NetworkService } from './network.service';

@Injectable({ providedIn: 'root' })
export class OfflineService {
  private ready = false;
  private storage!: Storage;
  syncMessage = signal('');

  constructor(private s: Storage, private net: NetworkService) {
    this.init();
  }

  private async init() {
    this.storage = await this.s.create();
    this.ready = true;
    // Sincronizar automaticamente al recuperar conexion
    this.net.isOnline$.subscribe(online => { if (online) this.sync(); });
  }

  private async waitReady() {
    while (!this.ready) await new Promise(r => setTimeout(r, 50));
  }

  // Guarda un dato: si hay internet va al servidor, si no, a la cola local
  async guardar(dato: any): Promise<'enviado' | 'local'> {
    await this.waitReady();
    if (this.net.isOnline) {
      await this.enviarAlServidor(dato);
      return 'enviado';
    }
    const cola = (await this.storage.get('pendientes')) || [];
    cola.push({ ...dato, _fecha: new Date().toISOString() });
    await this.storage.set('pendientes', cola);
    return 'local';
  }

  async cantidadPendientes() {
    await this.waitReady();
    return ((await this.storage.get('pendientes')) || []).length;
  }

  // Sincroniza los pendientes
  async sync() {
    await this.waitReady();
    const cola = (await this.storage.get('pendientes')) || [];
    if (!cola.length) return;
    for (const item of cola) await this.enviarAlServidor(item);
    await this.storage.set('pendientes', []);
    this.syncMessage.set(`Sincronizados ${cola.length} registro(s)`);
    setTimeout(() => this.syncMessage.set(''), 5000);
  }

  // Simulacion de API (cambialo por tu HTTP real si tienes uno)
  private async enviarAlServidor(dato: any) {
    await new Promise(r => setTimeout(r, 500));
    const hist = (await this.storage.get('sincronizados')) || [];
    hist.push(dato);
    await this.storage.set('sincronizados', hist);
    console.log('Sincronizado:', dato);
  }
}
