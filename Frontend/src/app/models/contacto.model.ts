export interface Contacto {
    id?:               number;
    nombre:            string;
    telefono:          string;
    telefono2?:        string;
    email?:            string;
    direccion?:        string;
    fecha_nacimiento?: string;
    categoria_id?:     number;
    categoria_nombre?: string;
    favorito?:         number;
    imagen_url?:       string;
    notas?:            string;
    creado_en?:        string;
    editado_en?:       string;
  }
  
  export interface Categoria {
    id:     number;
    nombre: string;
  }