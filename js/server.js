const express = require('express');
const cors = require('cors');
const path = require('path');

const loginRoutes = require('../routes/login');
const perfumeRoutes = require('../routes/perfumes');
const reporteRoutes = require('../routes/reportes');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, '../public')));
app.use('/css', express.static(path.join(__dirname, '../css')));
app.use('/js', express.static(path.join(__dirname, '../js')));

app.use('/api', loginRoutes);
app.use('/api', perfumeRoutes);
app.use('/api', reporteRoutes);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/login.html'));
});

app.listen(3000, () => {
  console.log("Servidor corriendo en http://localhost:3000");
});