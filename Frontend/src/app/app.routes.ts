import { Routes } from '@angular/router';
import { ListaContactosComponent } from './components/lista-contactos/lista-contactos.component';
import { FormularioContactoComponent } from './components/formulario-contacto/formulario-contacto.component';
import { DetalleContactoComponent } from './components/detalle-contacto/detalle-contacto.component';

export const routes: Routes = [
  { path: '', component: ListaContactosComponent },
  { path: 'nuevo', component: FormularioContactoComponent },
  { path: 'editar/:id', component: FormularioContactoComponent },
  { path: 'contacto/:id', component: DetalleContactoComponent },
  { path: '**', redirectTo: '' }
];