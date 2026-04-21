import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ContactoService } from '../../services/contacto.service';
import { CategoriaService } from '../../services/categoria.service';

@Component({
  selector: 'app-formulario-contacto',
  templateUrl: './formulario-contacto.component.html',
  styleUrl: './formulario-contacto.component.css',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule]
})
export class FormularioContactoComponent implements OnInit {
  formulario!: FormGroup;
  esEdicion = false;
  contactoId: number | null = null;
  categorias: any[] = [];
  imagenPreview: string | null = null;
  imagenFile: File | null = null;

  constructor(
    private fb: FormBuilder,
    private contactoService: ContactoService,
    private categoriaService: CategoriaService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.formulario = this.fb.group({
      nombre: ['', Validators.required],
      telefono: ['', Validators.required],
      telefono2: [''],
      email: ['', Validators.email],
      direccion: [''],
      fecha_nacimiento: [''],
      categoria_id: [''],
      favorito: [false],
      notas: ['']
    });
  }

  ngOnInit() {
    this.cargarCategorias();
    
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.esEdicion = true;
      this.contactoId = Number(id);
      this.contactoService.getContacto(this.contactoId).subscribe((data: any) => {
        this.formulario.patchValue(data);
        if (data.imagen_url) {
          this.imagenPreview = data.imagen_url;
        }
      });
    }
  }

  cargarCategorias() {
    this.categoriaService.getCategorias().subscribe((data: any) => {
      this.categorias = data;
    });
  }

  onImagenSeleccionada(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.imagenFile = file;
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imagenPreview = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  eliminarImagen() {
    this.imagenPreview = null;
    this.imagenFile = null;
  }

  guardar() {
    if (this.formulario.invalid) return;

    const formData = new FormData();
    formData.append('nombre', this.formulario.get('nombre')?.value);
    formData.append('telefono', this.formulario.get('telefono')?.value);
    formData.append('telefono2', this.formulario.get('telefono2')?.value || '');
    formData.append('email', this.formulario.get('email')?.value || '');
    formData.append('direccion', this.formulario.get('direccion')?.value || '');
    formData.append('fecha_nacimiento', this.formulario.get('fecha_nacimiento')?.value || '');
    formData.append('categoria_id', this.formulario.get('categoria_id')?.value || '');
    formData.append('favorito', this.formulario.get('favorito')?.value ? '1' : '0');
    formData.append('notas', this.formulario.get('notas')?.value || '');

    if (this.imagenFile) {
      formData.append('imagen', this.imagenFile);
    } else if (this.imagenPreview && this.imagenPreview.startsWith('http')) {
      formData.append('imagen_url_actual', this.imagenPreview);
    }

    if (this.esEdicion && this.contactoId) {
      this.contactoService.editarContacto(this.contactoId, formData).subscribe(() => {
        alert('Contacto actualizado');
        this.router.navigate(['/detalle', this.contactoId]);
      });
    } else {
      this.contactoService.crearContacto(formData).subscribe(() => {
        alert('Contacto creado');
        this.router.navigate(['/']);
      });
    }
  }

  volver() {
    if (this.esEdicion && this.contactoId) {
      this.router.navigate(['/detalle', this.contactoId]);
    } else {
      this.router.navigate(['/']);
    }
  }
}