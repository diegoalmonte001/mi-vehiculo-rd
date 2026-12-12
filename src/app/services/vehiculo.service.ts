import { Injectable, signal } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

export interface Vehiculo {
  foto?: string;
  id: string;
  marca: string;
  modelo: string;
  anio: number;
  placa: string;
  km: number;
}

@Injectable({ providedIn: 'root' })
export class VehiculoService {
  vehiculos = signal<Vehiculo[]>([]);
  private storage!: Storage;
  private lista: Promise<void>;

  constructor(private s: Storage) {
    this.lista = this.init();
  }

  private async init() {
    this.storage = await this.s.create();
    this.vehiculos.set((await this.storage.get('vehiculos')) || []);
  }

  async cargar() {
    await this.lista;
    this.vehiculos.set((await this.storage.get('vehiculos')) || []);
  }

  // Devuelve false si ya existe un vehículo con esa placa
  async agregar(v: Omit<Vehiculo, 'id'>): Promise<boolean> {
    await this.lista;
    const existe = this.vehiculos().some(x => x.placa.toLowerCase() === v.placa.toLowerCase());
    if (existe) return false;
    const nueva = [{ ...v, id: Date.now().toString() }, ...this.vehiculos()];
    await this.storage.set('vehiculos', nueva);
    this.vehiculos.set(nueva);
    return true;
  }

  async eliminar(id: string) {
    await this.lista;
    const nueva = this.vehiculos().filter(x => x.id !== id);
    await this.storage.set('vehiculos', nueva);
    this.vehiculos.set(nueva);
  }
}

