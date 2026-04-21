import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ContactoService } from '../../services/contacto.service';
import { CategoriaService } from '../../services/categoria.service';

@Component({
  selector: 'app-lista-contactos',
  templateUrl: './lista-contactos.component.html',
  styleUrl: './lista-contactos.component.css',
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class ListaContactosComponent implements OnInit {
  contactos: any[] = [];
  contactosFiltrados: any[] = [];
  categorias: any[] = [];
  proximosCumpleanos: any[] = [];
  
  buscar = '';
  categoriaFiltro: any = '';
  soloFavoritos = false;

  constructor(
    private contactoService: ContactoService,
    private categoriaService: CategoriaService,
    private router: Router
  ) {}

  ngOnInit() {
    this.cargarContactos();
    this.cargarCategorias();
    this.cargarProximosCumpleanos();
  }

  cargarContactos() {
    this.contactoService.getContactos().subscribe((data: any) => {
      this.contactos = data;
      this.aplicarFiltros();
    });
  }

  cargarCategorias() {
    this.categoriaService.getCategorias().subscribe((data: any) => {
      this.categorias = data;
    });
  }

  cargarProximosCumpleanos() {
    this.contactoService.getCumpleanos().subscribe((data: any) => {
      this.proximosCumpleanos = data;
    });
  }

  aplicarFiltros() {
    this.contactosFiltrados = this.contactos.filter((contacto) => {
      const cumpleBusqueda =
        !this.buscar ||
        contacto.nombre.toLowerCase().includes(this.buscar.toLowerCase()) ||
        contacto.telefono.includes(this.buscar) ||
        (contacto.email && contacto.email.toLowerCase().includes(this.buscar.toLowerCase()));

      const cumpleCategoria = !this.categoriaFiltro || contacto.categoria_id == this.categoriaFiltro;
      const cumpleFavorito = !this.soloFavoritos || contacto.favorito;

      return cumpleBusqueda && cumpleCategoria && cumpleFavorito;
    });
  }

  nuevoContacto() {
    this.router.navigate(['/crear']);
  }

  verDetalle(id: number) {
    this.router.navigate(['/detalle', id]);
  }

  editar(id: number, event: Event) {
    event.stopPropagation();
    this.router.navigate(['/editar', id]);
  }

  eliminar(id: number, event: Event) {
    event.stopPropagation();
    if (confirm('¿Estás seguro de que deseas eliminar este contacto?')) {
      this.contactoService.eliminarContacto(id).subscribe(() => {
        this.cargarContactos();
      });
    }
  }

  toggleFavorito(id: number, event: Event) {
    event.stopPropagation();
    this.contactoService.toggleFavorito(id).subscribe(() => {
      this.cargarContactos();
    });
  }

  toggleFavoritos() {
    this.soloFavoritos = !this.soloFavoritos;
    this.aplicarFiltros();
  }
}