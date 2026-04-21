import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Contacto } from '../models/contacto.model';

@Injectable({ providedIn: 'root' })
export class ContactoService {
  private apiUrl = 'http://localhost:3000/api/contactos';
  constructor(private http: HttpClient) {}

  getContactos(filtros?: { buscar?: string; categoria_id?: number; favorito?: number }): Observable<Contacto[]> {
    let params = new HttpParams();
    if (filtros?.buscar)       params = params.set('buscar',       filtros.buscar);
    if (filtros?.categoria_id) params = params.set('categoria_id', filtros.categoria_id);
    if (filtros?.favorito)     params = params.set('favorito',     filtros.favorito);
    return this.http.get<Contacto[]>(this.apiUrl, { params });
  }

  getContacto(id: number): Observable<Contacto> {
    return this.http.get<Contacto>(`${this.apiUrl}/${id}`);
  }

  getCumpleanos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/cumpleanos`);
  }

  crearContacto(datos: FormData): Observable<any> {
    return this.http.post(this.apiUrl, datos);
  }

  editarContacto(id: number, datos: FormData): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, datos);
  }

  toggleFavorito(id: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}/favorito`, {});
  }

  eliminarContacto(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}