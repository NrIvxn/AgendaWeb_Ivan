const express = require('express');
const cors    = require('cors');
const path    = require('path');
const fs      = require('fs');
require('dotenv').config();

const app = express();

// Crear carpeta uploads si no existe
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

// Middlewares
app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rutas
app.use('/api/contactos',  require('./routes/contactos'));
app.use('/api/categorias', require('./routes/categorias'));

// Ruta raíz para comprobar que el server funciona
app.get('/', (req, res) => {
  res.json({ mensaje: '✅ API Agenda de Contactos funcionando' });
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});