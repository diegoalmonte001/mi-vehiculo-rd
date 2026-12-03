import { Injectable } from '@angular/core';
import { Network } from '@capacitor/network';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class NetworkService {
  // true = En linea, false = Sin conexion
  private online$ = new BehaviorSubject<boolean>(true);
  isOnline$ = this.online$.asObservable();

  constructor() { this.init(); }

  private async init() {
    // Estado actual
    const status = await Network.getStatus();
    this.online$.next(status.connected);
    // Cambios en tiempo real
    Network.addListener('networkStatusChange', (s) => {
      this.online$.next(s.connected);
    });
  }

  get isOnline() { return this.online$.value; }
}
