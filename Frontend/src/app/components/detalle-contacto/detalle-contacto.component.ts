import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ContactoService } from '../../services/contacto.service';

@Component({
  selector: 'app-detalle-contacto',
  templateUrl: './detalle-contacto.component.html',
  styleUrl: './detalle-contacto.component.css',
  standalone: true,
  imports: [CommonModule]
})
export class DetalleContactoComponent implements OnInit {
  contacto: any = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private contactoService: ContactoService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.contactoService.getContacto(Number(id)).subscribe((data: any) => {
        this.contacto = data;
      });
    }
  }

  volver() {
    this.router.navigate(['/']);
  }

  editar() {
    this.router.navigate(['/editar', this.contacto.id]);
  }

  eliminar() {
    if (confirm('¿Estás seguro de que deseas eliminar este contacto?')) {
      this.contactoService.eliminarContacto(this.contacto.id).subscribe(() => {
        alert('Contacto eliminado');
        this.router.navigate(['/']);
      });
    }
  }

  toggleFavorito() {
    this.contactoService.toggleFavorito(this.contacto.id).subscribe(() => {
      this.contacto.favorito = !this.contacto.favorito;
    });
  }
}